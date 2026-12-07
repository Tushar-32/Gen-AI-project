from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List, Optional
from app.database.connection import get_db
from app.models.entities import Transaction, User
from app.schemas.api_models import TransactionItem, TransactionAnalyzeRequest
from app.core.security import get_current_user
from ml.anomaly_detection import evaluate_transaction_anomaly
from app.blockchain.blockchain_service import blockchain_service

router = APIRouter(prefix="/transactions", tags=["Transactions & Anomaly Detection"])


@router.get("", response_model=List[TransactionItem])
async def list_transactions(
    risk_category: Optional[str] = Query(None),
    min_amount: Optional[float] = Query(None),
    search: Optional[str] = Query(None),
    limit: int = Query(50, le=100),
    db: AsyncSession = Depends(get_db)
):
    """Public read-only telemetry feed used by the live dashboard demonstration."""
    query = select(Transaction).order_by(desc(Transaction.created_at))

    if risk_category and risk_category.upper() != "ALL":
        query = query.where(Transaction.risk_category == risk_category.upper())
    if min_amount is not None:
        query = query.where(Transaction.amount >= min_amount)
    if search:
        query = query.where(
            (Transaction.transaction_hash.ilike(f"%{search}%")) |
            (Transaction.wallet_address.ilike(f"%{search}%")) |
            (Transaction.protocol.ilike(f"%{search}%"))
        )

    result = await db.execute(query.limit(limit))
    transactions = result.scalars().all()
    return [TransactionItem.model_validate(t) for t in transactions]


@router.get("/{tx_id}", response_model=TransactionItem)
async def get_transaction(
    tx_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Transaction).where(Transaction.id == tx_id))
    tx = result.scalars().first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found.")
    return TransactionItem.model_validate(tx)


@router.post("/analyze")
async def analyze_transaction(
    payload: TransactionAnalyzeRequest,
    current_user: User = Depends(get_current_user)
):
    addr_check = blockchain_service.validate_address(payload.wallet_address)
    live_meta = None
    if payload.transaction_hash:
        live_meta = blockchain_service.get_transaction_details(payload.transaction_hash)

    calldata_info = blockchain_service.decode_calldata_selector(payload.calldata)

    eval_res = evaluate_transaction_anomaly(
        wallet_address=payload.wallet_address,
        amount=payload.amount,
        protocol=payload.protocol,
        frequency_24h=payload.frequency_24h,
        calldata_info=calldata_info,
    )

    attestation_hash = blockchain_service.compute_attestation_hash({
        "wallet": addr_check["checksum_address"] or payload.wallet_address,
        "tx_hash": payload.transaction_hash or "simulated",
        "protocol": payload.protocol,
        "amount": payload.amount,
        "anomaly_score": eval_res["anomaly_score"],
    })

    return {
        "wallet_address": addr_check["checksum_address"] or payload.wallet_address,
        "checksum_valid": addr_check["is_valid"],
        "transaction_hash": payload.transaction_hash or "Simulated Tx Hash",
        "protocol": payload.protocol,
        "amount": payload.amount,
        "anomaly_score": eval_res["anomaly_score"],
        "is_anomaly": eval_res["is_anomaly"],
        "detection_reasons": eval_res["reasons"],
        "calldata_analysis": calldata_info,
        "live_rpc_lookup": live_meta,
        "attestation_hash": attestation_hash,
        "disclaimer": "Anomalous score flags behavioral outliers; does not constitute definite fraud evidence."
    }

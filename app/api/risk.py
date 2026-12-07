from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
import uuid
import re
from typing import List, Optional

from app.database.connection import get_db
from app.models.entities import Transaction, RiskAnalysis, User
from app.schemas.api_models import RiskAnalysisRequest, RiskAnalysisResponse, RiskFactor
from app.core.security import get_current_user
from ml.predict import predictor
from ml.explainability import compute_explainability_report
from app.services.ai_service import generate_risk_explanation, sanitize_ai_text
from app.blockchain.blockchain_service import blockchain_service

router = APIRouter(prefix="/risk", tags=["Risk Analysis Engine"])


def _extract_health_factor(explanation: str, fallback: Optional[float] = None) -> Optional[float]:
    if explanation:
        match = re.search(r"Health Factor (?:of|is)\s+([0-9]+(?:\.[0-9]+)?)", explanation)
        if match:
            try:
                return float(match.group(1))
            except ValueError:
                pass
    return fallback


def _fallback_score_for_category(prediction: str) -> float:
    return {"CRITICAL": 88.0, "HIGH": 68.0, "MEDIUM": 42.0, "LOW": 18.0}.get(prediction.upper(), 25.0)


@router.post("/analyze", response_model=RiskAnalysisResponse)
async def analyze_risk(
    payload: RiskAnalysisRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    data_dict = {
        "amount": payload.amount,
        "collateral_value": payload.collateral_value,
        "borrowed_amount": payload.borrowed_amount,
        "asset_price": payload.asset_price,
        "market_volatility": payload.market_volatility
    }

    # 1. Blockchain Address & Oracle Sanity Checks
    addr_check = blockchain_service.validate_address(payload.wallet_address)
    oracle_check = blockchain_service.check_oracle_deviation("ETH", payload.asset_price)

    # 2. Run Machine Learning Risk Prediction
    risk_score, risk_category, confidence, feat_importances = predictor.predict_risk(data_dict)

    # 3. Compute Health Factor
    hf = None
    if payload.borrowed_amount > 0:
        hf = round((payload.collateral_value * 0.8) / payload.borrowed_amount, 2)

    # 4. Compute SHAP Feature Importance & Risk Factors
    explain_data = compute_explainability_report(data_dict, risk_score, risk_category)
    risk_factors_list = [RiskFactor(**rf) for rf in explain_data["risk_factors"]]

    # 5. Generate Generative AI Risk Verdict
    ai_verdict = await generate_risk_explanation(
        protocol=payload.protocol,
        amount=payload.amount,
        risk_score=risk_score,
        risk_category=risk_category,
        confidence=confidence,
        health_factor=hf,
        risk_factors=[rf.model_dump() for rf in risk_factors_list],
        shap_importance=explain_data["shap_feature_importance"]
    )

    # 6. Compute Keccak-256 Cryptographic Attestation Hash
    tx_hash = payload.transaction_hash or f"0x{uuid.uuid4().hex}"
    normalized_wallet = addr_check["checksum_address"] or payload.wallet_address
    attestation_hash = blockchain_service.compute_attestation_hash({
        "wallet": normalized_wallet,
        "tx_hash": tx_hash,
        "protocol": payload.protocol,
        "risk_score": risk_score,
        "risk_category": risk_category,
        "shap": explain_data["shap_feature_importance"],
    })

    # 7. Persist Transaction & Analysis in Database
    existing_tx = await db.execute(select(Transaction).where(Transaction.transaction_hash == tx_hash))
    tx = existing_tx.scalars().first()
    if tx:
        tx.wallet_address = normalized_wallet
        tx.amount = payload.amount
        tx.protocol = payload.protocol
        tx.risk_score = risk_score
        tx.risk_category = risk_category
        tx.anomaly_score = round(risk_score / 100.0, 3)
    else:
        tx = Transaction(
            transaction_hash=tx_hash,
            wallet_address=normalized_wallet,
            amount=payload.amount,
            protocol=payload.protocol,
            risk_score=risk_score,
            risk_category=risk_category,
            anomaly_score=round(risk_score / 100.0, 3),
            is_simulated=True
        )
        db.add(tx)
    await db.flush()

    analysis = RiskAnalysis(
        transaction_id=tx.id,
        model_version="v1.0.0-xgb-isoforest",
        prediction=risk_category,
        confidence=confidence,
        explanation=ai_verdict,
        shap_values=explain_data["shap_feature_importance"],
        risk_factors=[rf.model_dump() for rf in risk_factors_list],
        recommended_actions=explain_data["recommended_actions"]
    )
    db.add(analysis)
    await db.commit()
    await db.refresh(analysis)

    return RiskAnalysisResponse(
        id=analysis.id,
        risk_score=risk_score,
        risk_category=risk_category,
        confidence=confidence,
        model_version="v1.0.0-xgb-isoforest",
        health_factor=hf,
        shap_feature_importance=explain_data["shap_feature_importance"],
        risk_factors=risk_factors_list,
        recommended_actions=explain_data["recommended_actions"],
        ai_explanation=ai_verdict,
        attestation_hash=attestation_hash,
        checksum_valid=addr_check["is_valid"],
        oracle_check=oracle_check,
        is_demo=False,
        created_at=analysis.created_at
    )


@router.get("/history", response_model=List[RiskAnalysisResponse])
async def get_history(
    limit: int = Query(15, le=50),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(
        select(RiskAnalysis, Transaction)
        .outerjoin(Transaction, RiskAnalysis.transaction_id == Transaction.id)
        .order_by(desc(RiskAnalysis.created_at))
        .limit(limit)
    )
    rows = res.all()
    results = []
    for a, tx in rows:
        score_val = tx.risk_score if tx else _fallback_score_for_category(a.prediction)
        wallet = tx.wallet_address if tx else ""
        addr_check = blockchain_service.validate_address(wallet) if wallet else {"is_valid": False}
        clean_explanation = sanitize_ai_text(a.explanation)
        hf_val = _extract_health_factor(clean_explanation, fallback=None)

        rf_objs = [RiskFactor(**item) for item in (a.risk_factors or [])]
        att_hash = blockchain_service.compute_attestation_hash({
            "id": a.id,
            "wallet": wallet,
            "risk_score": score_val,
            "prediction": a.prediction,
            "confidence": a.confidence,
        })

        results.append(RiskAnalysisResponse(
            id=a.id,
            risk_score=score_val,
            risk_category=a.prediction,
            confidence=a.confidence,
            model_version=a.model_version,
            health_factor=hf_val,
            shap_feature_importance=a.shap_values or {},
            risk_factors=rf_objs,
            recommended_actions=a.recommended_actions or [],
            ai_explanation=clean_explanation,
            attestation_hash=att_hash,
            checksum_valid=addr_check["is_valid"],
            is_demo=False,
            created_at=a.created_at
        ))
    return results


@router.get("/{analysis_id}", response_model=RiskAnalysisResponse)
async def get_analysis_by_id(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(
        select(RiskAnalysis, Transaction)
        .outerjoin(Transaction, RiskAnalysis.transaction_id == Transaction.id)
        .where(RiskAnalysis.id == analysis_id)
    )
    row = res.first()
    if not row:
        raise HTTPException(status_code=404, detail="Risk analysis not found.")

    a, tx = row
    score_val = tx.risk_score if tx else _fallback_score_for_category(a.prediction)
    wallet = tx.wallet_address if tx else ""
    addr_check = blockchain_service.validate_address(wallet) if wallet else {"is_valid": False}
    clean_explanation = sanitize_ai_text(a.explanation)
    hf_val = _extract_health_factor(clean_explanation, fallback=None)
    rf_objs = [RiskFactor(**item) for item in (a.risk_factors or [])]
    att_hash = blockchain_service.compute_attestation_hash({
        "id": a.id,
        "wallet": wallet,
        "risk_score": score_val,
        "prediction": a.prediction,
        "confidence": a.confidence,
    })

    return RiskAnalysisResponse(
        id=a.id,
        risk_score=score_val,
        risk_category=a.prediction,
        confidence=a.confidence,
        model_version=a.model_version,
        health_factor=hf_val,
        shap_feature_importance=a.shap_values or {},
        risk_factors=rf_objs,
        recommended_actions=a.recommended_actions or [],
        ai_explanation=clean_explanation,
        attestation_hash=att_hash,
        checksum_valid=addr_check["is_valid"],
        is_demo=False,
        created_at=a.created_at
    )

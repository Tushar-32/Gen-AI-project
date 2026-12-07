from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.entities import RiskAnalysis, Transaction, User
from app.core.security import get_current_user
from app.services.report_service import generate_pdf_report
from app.blockchain.blockchain_service import blockchain_service
from app.api.risk import _extract_health_factor, _fallback_score_for_category

router = APIRouter(prefix="/reports", tags=["Reports & Analytics"])


@router.api_route("/generate/{analysis_id}", methods=["GET", "POST"])
async def generate_report_pdf(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    res = await db.execute(select(RiskAnalysis).where(RiskAnalysis.id == analysis_id))
    analysis = res.scalars().first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis record not found.")

    tx_hash = "N/A"
    protocol = "Aave V3"
    wallet = "N/A"
    amount = 0.0
    risk_score = _fallback_score_for_category(analysis.prediction)

    if analysis.transaction_id:
        tx_res = await db.execute(select(Transaction).where(Transaction.id == analysis.transaction_id))
        tx = tx_res.scalars().first()
        if tx:
            tx_hash = tx.transaction_hash
            protocol = tx.protocol
            wallet = tx.wallet_address
            amount = tx.amount
            risk_score = tx.risk_score

    health_factor = _extract_health_factor(analysis.explanation, fallback=None)

    attestation_hash = blockchain_service.compute_attestation_hash({
        "id": analysis.id,
        "wallet": wallet if wallet != "N/A" else "",
        "risk_score": risk_score,
        "prediction": analysis.prediction,
        "confidence": analysis.confidence,
    })

    data = {
        "analysis_id": analysis.id,
        "prediction": analysis.prediction,
        "confidence": analysis.confidence,
        "risk_score": risk_score,
        "protocol": protocol,
        "wallet_address": wallet,
        "transaction_hash": tx_hash,
        "amount": amount,
        "health_factor": health_factor,
        "explanation": analysis.explanation,
        "shap_values": analysis.shap_values,
        "risk_factors": analysis.risk_factors,
        "recommended_actions": analysis.recommended_actions or [],
        "model_version": analysis.model_version,
        "attestation_hash": attestation_hash,
        "created_at": analysis.created_at.strftime('%Y-%m-%d %H:%M:%S UTC') if analysis.created_at else None
    }

    pdf_bytes = generate_pdf_report(data)
    filename = f"defishield_report_{analysis_id[:8]}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Access-Control-Expose-Headers": "Content-Disposition"
        }
    )

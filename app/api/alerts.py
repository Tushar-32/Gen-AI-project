from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List, Optional
from pydantic import BaseModel
from app.database.connection import get_db
from app.models.entities import Alert, User
from app.schemas.api_models import AlertItem
from app.core.security import get_current_user

router = APIRouter(prefix="/alerts", tags=["Security Alerts"])


class AlertUpdate(BaseModel):
    status: str  # active, acknowledged, resolved, dismissed


@router.get("", response_model=List[AlertItem])
async def list_alerts(
    severity: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    query = select(Alert).order_by(desc(Alert.created_at))
    if severity and severity.upper() != "ALL":
        query = query.where(Alert.severity == severity.upper())
    if status and status.lower() != "all":
        query = query.where(Alert.status == status.lower())

    result = await db.execute(query)
    alerts = result.scalars().all()
    return [AlertItem.model_validate(a) for a in alerts]


@router.patch("/{alert_id}", response_model=AlertItem)
async def update_alert_status(
    alert_id: str,
    payload: AlertUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Alert).where(Alert.id == alert_id))
    alert = result.scalars().first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")
    alert.status = payload.status
    await db.commit()
    await db.refresh(alert)
    return AlertItem.model_validate(alert)

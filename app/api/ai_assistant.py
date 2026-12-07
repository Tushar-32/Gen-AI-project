from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime
from app.database.connection import get_db
from app.models.entities import ChatHistory, User
from app.schemas.api_models import ChatMessageRequest, ChatMessageResponse
from app.core.security import get_current_user
from app.services.ai_service import chat_with_shield_ai

router = APIRouter(prefix="/ai", tags=["Generative AI Assistant"])


@router.post("/chat", response_model=ChatMessageResponse)
async def chat(
    payload: ChatMessageRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    ai_reply = await chat_with_shield_ai(
        message=payload.message,
        context=payload.context
    )

    history = ChatHistory(
        user_id=current_user.id,
        question=payload.message,
        response=ai_reply,
        context_data=payload.context
    )
    db.add(history)
    await db.commit()

    return ChatMessageResponse(
        reply=ai_reply,
        source_attribution="DeFiShield Risk Intelligence LLM Engine & Statistical Telemetry",
        suggested_questions=[
            "Why is this transaction classified under this risk score?",
            "What mathematical formula is used for the Health Factor?",
            "How do flash loans exploit oracle price deviations?"
        ],
        created_at=datetime.utcnow()
    )

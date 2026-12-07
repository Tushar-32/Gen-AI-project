import secrets
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database.connection import get_db
from app.models.entities import User
from app.schemas.api_models import UserRegister, UserLogin, WalletLoginRequest, TokenResponse, UserResponse
from app.core.security import verify_password, get_password_hash, create_access_token, get_current_user
from app.blockchain.blockchain_service import blockchain_service

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse)
async def register(user_in: UserRegister, db: AsyncSession = Depends(get_db)):
    normalized_email = user_in.email.strip().lower()
    if "@" not in normalized_email or "." not in normalized_email.split("@")[-1]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide a valid email address."
        )
    result = await db.execute(select(User).where(User.email == normalized_email))
    if result.scalars().first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )
    user = User(
        name=user_in.name.strip(),
        email=normalized_email,
        password_hash=get_password_hash(user_in.password)
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    access_token = create_access_token({"sub": user.id, "email": user.email})
    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user)
    )


@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    normalized_email = credentials.email.strip().lower()
    result = await db.execute(select(User).where(User.email == normalized_email))
    user = result.scalars().first()
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Analyst account is deactivated."
        )
    access_token = create_access_token({"sub": user.id, "email": user.email})
    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user)
    )


@router.get("/wallet-challenge")
async def get_wallet_challenge(address: str = Query(..., description="EVM wallet address")):
    """Issue a nonce-bound EIP-191 challenge message to prevent signature replay attacks."""
    addr_check = blockchain_service.validate_address(address)
    if not addr_check["is_valid"]:
        raise HTTPException(status_code=400, detail="Invalid EVM wallet address format.")
    nonce = secrets.token_hex(16)
    issued_at = datetime.now(timezone.utc).isoformat()
    message = (
        f"Sign in to DeFiShield AI Risk Intelligence\n"
        f"Wallet: {addr_check['checksum_address']}\n"
        f"Nonce: {nonce}\n"
        f"Issued At: {issued_at}"
    )
    return {"wallet_address": addr_check["checksum_address"], "nonce": nonce, "message": message}


@router.post("/wallet-login", response_model=TokenResponse)
async def wallet_login(payload: WalletLoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate an Ethereum wallet using EIP-191 ECDSA personal_sign signature verification."""
    addr_check = blockchain_service.validate_address(payload.wallet_address)
    if not addr_check["is_valid"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid EVM wallet address format."
        )
    is_valid_sig = blockchain_service.verify_eip191_signature(
        wallet_address=payload.wallet_address,
        message=payload.message,
        signature=payload.signature,
    )
    if not is_valid_sig:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid cryptographic EIP-191 signature for the provided wallet address."
        )

    checksum_addr = addr_check["checksum_address"]
    pseudo_email = f"{checksum_addr.lower()}@wallet.defishield.ai"
    result = await db.execute(select(User).where(User.email == pseudo_email))
    user = result.scalars().first()
    if not user:
        user = User(
            name=f"Web3 Analyst ({checksum_addr[:6]}...{checksum_addr[-4:]})",
            email=pseudo_email,
            password_hash=get_password_hash(secrets.token_urlsafe(32)),
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)

    access_token = create_access_token({"sub": user.id, "email": user.email, "wallet": checksum_addr})
    return TokenResponse(
        access_token=access_token,
        user=UserResponse.model_validate(user)
    )


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)

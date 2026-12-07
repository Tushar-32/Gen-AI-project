from datetime import datetime
import uuid
from sqlalchemy import Column, String, Integer, Float, DateTime, Text, Boolean, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.database.connection import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    chat_history = relationship("ChatHistory", back_populates="user")


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    transaction_hash = Column(String(66), unique=True, index=True, nullable=False)
    wallet_address = Column(String(42), index=True, nullable=False)
    amount = Column(Float, nullable=False)
    protocol = Column(String(50), index=True, nullable=False)
    risk_score = Column(Float, nullable=False)
    risk_category = Column(String(20), index=True, nullable=False) # LOW, MEDIUM, HIGH, CRITICAL
    anomaly_score = Column(Float, nullable=False, default=0.0)
    network = Column(String(30), default="Ethereum")
    token_symbol = Column(String(10), default="ETH")
    is_simulated = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    risk_analyses = relationship("RiskAnalysis", back_populates="transaction")


class RiskAnalysis(Base):
    __tablename__ = "risk_analyses"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    transaction_id = Column(String(36), ForeignKey("transactions.id"), nullable=True)
    model_version = Column(String(50), default="v1.0.0-xgb-isoforest")
    prediction = Column(String(20), nullable=False) # LOW, MEDIUM, HIGH, CRITICAL
    confidence = Column(Float, nullable=False)
    explanation = Column(Text, nullable=False)
    shap_values = Column(JSON, nullable=True) # Dict of feature importance
    risk_factors = Column(JSON, nullable=True) # List of key drivers
    recommended_actions = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    transaction = relationship("Transaction", back_populates="risk_analyses")


class Protocol(Base):
    __tablename__ = "protocols"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(100), unique=True, nullable=False)
    network = Column(String(50), default="Ethereum")
    contract_address = Column(String(42), nullable=True)
    risk_status = Column(String(20), default="SECURE") # SECURE, CAUTION, HIGH_RISK
    tvl = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    alert_type = Column(String(50), nullable=False) # LIQUIDATION_SPIKE, FLASH_LOAN, ABNORMAL_TRANSFER, CONTRACT_EXPLOIT
    severity = Column(String(20), nullable=False) # LOW, MEDIUM, HIGH, CRITICAL
    description = Column(Text, nullable=False)
    status = Column(String(20), default="active") # active, acknowledged, resolved, dismissed
    meta_data = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class ChatHistory(Base):
    __tablename__ = "chat_history"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    question = Column(Text, nullable=False)
    response = Column(Text, nullable=False)
    context_data = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="chat_history")


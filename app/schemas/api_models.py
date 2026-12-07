from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime


# Auth schemas
class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=6)


class UserLogin(BaseModel):
    email: str
    password: str


class WalletLoginRequest(BaseModel):
    wallet_address: str
    message: str
    signature: str


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# Risk Analysis schemas
class RiskAnalysisRequest(BaseModel):
    wallet_address: str = Field(..., description="Target Ethereum/EVM wallet address")
    transaction_hash: Optional[str] = Field(None, description="Optional transaction hash")
    protocol: str = Field("Aave V3", description="DeFi Protocol name")
    amount: float = Field(..., gt=0, description="Transaction volume in USD or ETH")
    collateral_value: float = Field(..., ge=0, description="Total collateral supplied in USD")
    borrowed_amount: float = Field(..., ge=0, description="Total debt borrowed in USD")
    asset_price: float = Field(..., gt=0, description="Current price of underlying asset in USD")
    market_volatility: float = Field(0.25, ge=0, le=2.0, description="30-day annualized volatility (e.g. 0.35)")


class RiskFactor(BaseModel):
    factor: str
    impact: str  # POSITIVE, NEGATIVE, CRITICAL
    weight: float
    description: str


class RiskAnalysisResponse(BaseModel):
    id: str
    risk_score: float  # 0 - 100
    risk_category: str  # LOW, MEDIUM, HIGH, CRITICAL
    confidence: float  # 0.0 - 1.0
    model_version: str
    health_factor: Optional[float] = None
    shap_feature_importance: Dict[str, float]
    risk_factors: List[RiskFactor]
    recommended_actions: List[str]
    ai_explanation: str
    attestation_hash: Optional[str] = None
    checksum_valid: Optional[bool] = None
    oracle_check: Optional[Dict[str, Any]] = None
    is_demo: bool = False
    created_at: datetime


# Liquidation prediction schemas
class LiquidationRequest(BaseModel):
    collateral_value: float = Field(..., gt=0, description="Collateral value in USD")
    borrowed_value: float = Field(..., gt=0, description="Borrowed value in USD")
    collateral_asset: str = Field("ETH", description="Asset symbol e.g. ETH, WBTC, DAI")
    liquidation_threshold: float = Field(0.80, gt=0, le=1.0, description="e.g. 0.80 for 80%")
    asset_price: float = Field(3200.0, gt=0, description="Current token price in USD")
    price_volatility: float = Field(0.30, ge=0, le=2.0, description="Market price volatility")


class PriceDropScenario(BaseModel):
    price_drop_percent: float
    simulated_price: float
    simulated_health_factor: float
    is_liquidated: bool
    estimated_shortfall_usd: float


class LiquidationResponse(BaseModel):
    current_health_factor: float
    collateralization_ratio_pct: float
    liquidation_threshold_pct: float
    liquidation_price: float
    estimated_risk_level: str  # LOW, MODERATE, HIGH, CRITICAL
    scenarios: List[PriceDropScenario]
    ai_risk_assessment: str
    recommended_hedges: List[str]
    oracle_check: Optional[Dict[str, Any]] = None
    disclaimer: str = "Analytical simulation only. Not financial or investment advice."


# Transaction Anomaly schemas
class TransactionAnalyzeRequest(BaseModel):
    wallet_address: str
    transaction_hash: Optional[str] = None
    calldata: Optional[str] = None
    amount: float
    protocol: str
    frequency_24h: int = 1
    repeated_interactions: int = 0
    token_symbol: str = "ETH"


class TransactionItem(BaseModel):
    id: str
    transaction_hash: str
    wallet_address: str
    amount: float
    protocol: str
    risk_score: float
    risk_category: str
    anomaly_score: float
    network: str
    token_symbol: str
    is_simulated: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Smart Contract Risk schemas
class ContractAnalyzeRequest(BaseModel):
    contract_address: str
    network: str = "Ethereum"
    source_code: Optional[str] = None
    bytecode_hex: Optional[str] = None


class VulnerabilityItem(BaseModel):
    name: str
    severity: str  # LOW, MEDIUM, HIGH, CRITICAL
    affected_location: str
    description: str
    explanation: str
    remediation: str


class ContractAnalyzeResponse(BaseModel):
    contract_address: str
    network: str
    overall_risk_score: float
    risk_status: str
    vulnerabilities: List[VulnerabilityItem]
    static_analysis_tool: str
    compiler_version: Optional[str]
    attestation_hash: Optional[str] = None
    checksum_valid: Optional[bool] = None
    opcode_findings: Optional[List[Dict[str, str]]] = None
    disclaimer: str = "Static analysis does not guarantee complete security. No tool can discover 100% of smart contract vulnerabilities."


# AI Assistant Chat
class ChatMessageRequest(BaseModel):
    message: str
    context: Optional[Dict[str, Any]] = None


class ChatMessageResponse(BaseModel):
    reply: str
    source_attribution: str
    suggested_questions: List[str]
    created_at: datetime


# Dashboard Overview
class DashboardKPI(BaseModel):
    total_transactions_analyzed: int
    high_risk_transactions: int
    average_risk_score: float
    liquidation_risk_alerts: int
    protocols_monitored: int


class RiskDistributionItem(BaseModel):
    category: str
    count: int
    percentage: float
    color: str


class RiskTrendPoint(BaseModel):
    date: str
    avg_risk_score: float
    high_risk_count: int
    total_volume_usd: float


class ProtocolRiskItem(BaseModel):
    name: str
    network: str
    tvl: float
    risk_status: str
    average_risk_score: float


class AlertItem(BaseModel):
    id: str
    alert_type: str
    severity: str
    description: str
    status: str
    meta_data: Optional[Dict[str, Any]]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

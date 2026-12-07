export interface User {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface BlockchainTelemetry {
  network: string;
  chain_id: number;
  block_number: number;
  gas_price_gwei: number;
  rpc_connected: boolean;
  mode: string;
  security_modules: string[];
  timestamp: string;
}

export interface OracleCheck {
  checked: boolean;
  asset?: string;
  reference_anchor_usd?: number;
  reported_price_usd?: number;
  deviation_pct: number;
  oracle_warning: boolean;
}

export interface DashboardKPI {
  total_transactions_analyzed: number;
  high_risk_transactions: number;
  average_risk_score: number;
  liquidation_risk_alerts: number;
  protocols_monitored: number;
}

export interface RiskDistributionItem {
  category: string;
  count: number;
  percentage: number;
  color: string;
}

export interface RiskTrendPoint {
  date: string;
  avg_risk_score: number;
  high_risk_count: intOrNumber;
  total_volume_usd: number;
}

type intOrNumber = number;

export interface ProtocolRiskItem {
  name: string;
  network: string;
  tvl: number;
  risk_status: string;
  average_risk_score: number;
}

export interface AlertItem {
  id: string;
  alert_type: string;
  severity: string;
  description: string;
  status: string;
  meta_data?: any;
  created_at: string;
}

export interface TransactionItem {
  id: string;
  transaction_hash: string;
  wallet_address: string;
  amount: number;
  protocol: string;
  risk_score: number;
  risk_category: string;
  anomaly_score: number;
  network: string;
  token_symbol: string;
  is_simulated: boolean;
  created_at: string;
}

export interface RiskFactor {
  factor: string;
  impact: string;
  weight: number;
  description: string;
}

export interface RiskAnalysisResponse {
  id: string;
  risk_score: number;
  risk_category: string;
  confidence: number;
  model_version: string;
  health_factor?: number;
  shap_feature_importance: Record<string, number>;
  risk_factors: RiskFactor[];
  recommended_actions: string[];
  ai_explanation: string;
  attestation_hash?: string;
  checksum_valid?: boolean;
  oracle_check?: OracleCheck;
  is_demo: boolean;
  created_at: string;
}

export interface PriceDropScenario {
  price_drop_percent: number;
  simulated_price: number;
  simulated_health_factor: number;
  is_liquidated: boolean;
  estimated_shortfall_usd: number;
}

export interface LiquidationResponse {
  current_health_factor: number;
  collateralization_ratio_pct: number;
  liquidation_threshold_pct: number;
  liquidation_price: number;
  estimated_risk_level: string;
  scenarios: PriceDropScenario[];
  ai_risk_assessment: string;
  recommended_hedges: string[];
  oracle_check?: OracleCheck;
  disclaimer: string;
}

export interface VulnerabilityItem {
  name: string;
  severity: string;
  affected_location: string;
  description: string;
  explanation: string;
  remediation: string;
}

export interface ContractAnalyzeResponse {
  contract_address: string;
  network: string;
  overall_risk_score: number;
  risk_status: string;
  vulnerabilities: VulnerabilityItem[];
  static_analysis_tool: string;
  compiler_version?: string;
  attestation_hash?: string;
  checksum_valid?: boolean;
  opcode_findings?: Array<{
    opcode: string;
    mnemonic: string;
    severity: string;
    offset: string;
    description: string;
  }>;
  disclaimer: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  suggestedQuestions?: string[];
}

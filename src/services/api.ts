import axios from 'axios';
import {
  AuthResponse,
  User,
  BlockchainTelemetry,
  DashboardKPI,
  RiskDistributionItem,
  RiskTrendPoint,
  ProtocolRiskItem,
  AlertItem,
  TransactionItem,
  RiskAnalysisResponse,
  LiquidationResponse,
  ContractAnalyzeResponse
} from '../types';

export const TOKEN_STORAGE_KEY = 'defishield_token';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT Bearer token if authenticated
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle expired/invalid tokens cleanly
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/register')) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem('defishield_user');
        window.dispatchEvent(new Event('defishield:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const defishieldApi = {
  // Authentication
  login: async (email: string, password: string) => {
    const res = await api.post<AuthResponse>('/auth/login', { email, password });
    return res.data;
  },
  register: async (name: string, email: string, password: string) => {
    const res = await api.post<AuthResponse>('/auth/register', { name, email, password });
    return res.data;
  },
  walletChallenge: async (address: string) => {
    const res = await api.get<{ wallet_address: string; nonce: string; message: string }>(
      `/auth/wallet-challenge?address=${encodeURIComponent(address)}`
    );
    return res.data;
  },
  walletLogin: async (wallet_address: string, message: string, signature: string) => {
    const res = await api.post<AuthResponse>('/auth/wallet-login', {
      wallet_address,
      message,
      signature,
    });
    return res.data;
  },
  getMe: async () => {
    const res = await api.get<User>('/auth/me');
    return res.data;
  },

  // Blockchain Telemetry & Cryptography
  getBlockchainTelemetry: async (network: string = 'Ethereum') => {
    const res = await api.get<BlockchainTelemetry>(`/blockchain/telemetry?network=${encodeURIComponent(network)}`);
    return res.data;
  },
  verifyAddress: async (address: string) => {
    const res = await api.get(`/blockchain/verify-address/${address}`);
    return res.data;
  },
  decodeCalldata: async (calldata: string) => {
    const res = await api.post('/blockchain/decode-calldata', { calldata });
    return res.data;
  },
  verifyAttestation: async (payload: Record<string, any>, expected_hash: string) => {
    const res = await api.post('/blockchain/verify-attestation', { payload, expected_hash });
    return res.data;
  },

  // Dashboard (Public Live Demonstration)
  getOverview: async () => {
    const res = await api.get<DashboardKPI>('/dashboard/overview');
    return res.data;
  },
  getRiskDistribution: async () => {
    const res = await api.get<RiskDistributionItem[]>('/dashboard/risk-distribution');
    return res.data;
  },
  getRiskTrends: async (days: number = 14) => {
    const res = await api.get<RiskTrendPoint[]>(`/dashboard/risk-trends?days=${days}`);
    return res.data;
  },
  getProtocols: async () => {
    const res = await api.get<ProtocolRiskItem[]>('/dashboard/protocols');
    return res.data;
  },

  // Alerts
  getAlerts: async (severity?: string, status?: string) => {
    const params = new URLSearchParams();
    if (severity) params.append('severity', severity);
    if (status) params.append('status', status);
    const res = await api.get<AlertItem[]>(`/alerts?${params.toString()}`);
    return res.data;
  },
  updateAlertStatus: async (alertId: string, status: string) => {
    const res = await api.patch<AlertItem>(`/alerts/${alertId}`, { status });
    return res.data;
  },

  // Transactions
  getTransactions: async (params?: { risk_category?: string; min_amount?: number; search?: string }) => {
    const p = new URLSearchParams();
    if (params?.risk_category && params.risk_category !== 'ALL') p.append('risk_category', params.risk_category);
    if (params?.min_amount) p.append('min_amount', params.min_amount.toString());
    if (params?.search) p.append('search', params.search);
    const res = await api.get<TransactionItem[]>(`/transactions?${p.toString()}`);
    return res.data;
  },
  analyzeTransactionAnomaly: async (data: {
    wallet_address: string;
    transaction_hash?: string;
    calldata?: string;
    amount: number;
    protocol: string;
    frequency_24h?: number;
  }) => {
    const res = await api.post('/transactions/analyze', data);
    return res.data;
  },

  // ML Risk Analysis Engine (Authenticated)
  analyzeRisk: async (data: {
    wallet_address: string;
    transaction_hash?: string;
    protocol: string;
    amount: number;
    collateral_value: number;
    borrowed_amount: number;
    asset_price: number;
    market_volatility: number;
  }) => {
    const res = await api.post<RiskAnalysisResponse>('/risk/analyze', data);
    return res.data;
  },
  getRiskHistory: async () => {
    const res = await api.get<RiskAnalysisResponse[]>('/risk/history');
    return res.data;
  },

  // Liquidation (Authenticated)
  predictLiquidation: async (data: {
    collateral_value: number;
    borrowed_value: number;
    collateral_asset: string;
    liquidation_threshold: number;
    asset_price: number;
    price_volatility: number;
  }) => {
    const res = await api.post<LiquidationResponse>('/liquidation/predict', data);
    return res.data;
  },

  // Smart Contract Analysis (Authenticated)
  analyzeContract: async (data: {
    contract_address: string;
    network: string;
    source_code?: string;
    bytecode_hex?: string;
  }) => {
    const res = await api.post<ContractAnalyzeResponse>('/contracts/analyze', data);
    return res.data;
  },

  // GenAI Assistant (Authenticated)
  sendChatMessage: async (message: string, context?: any) => {
    const res = await api.post('/ai/chat', { message, context });
    return res.data;
  },

  // Report Download (Authenticated)
  downloadReportPdfUrl: (analysisId: string) => `/api/reports/generate/${analysisId}`,

  downloadPdfBlob: async (analysisId: string, filename?: string) => {
    const res = await api.get(`/reports/generate/${analysisId}`, {
      responseType: 'blob'
    });
    const blob = new Blob([res.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename || `defishield_report_${analysisId.slice(0, 8)}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
};

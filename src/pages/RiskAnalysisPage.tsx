import React, { useState } from 'react';
import { 
  Cpu, 
  Sparkles, 
  CheckCircle2, 
  BarChart2, 
  FileDown, 
  RefreshCw,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { defishieldApi } from '../services/api';
import { RiskAnalysisResponse } from '../types';
import { FormattedMessage } from '../components/FormattedMessage';

export const RiskAnalysisPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [analysis, setAnalysis] = useState<RiskAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    wallet_address: '0x71C946927B2B28b8FEA8c3741639c086B6fD1849',
    transaction_hash: '0x9a8f4c21e64901f4c71830219bb481d3920af58321481f09230182410291ba42',
    protocol: 'Aave V3',
    amount: 85000,
    collateral_value: 140000,
    borrowed_amount: 125000,
    asset_price: 3250,
    market_volatility: 0.38
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        transaction_hash: formData.transaction_hash?.trim() || undefined
      };
      const res = await defishieldApi.analyzeRisk(payload);
      setAnalysis(res);
    } catch (err: any) {
      console.error('Risk prediction error:', err);
      const detail = err.response?.data?.detail;
      setError(detail || 'Failed to complete AI risk prediction. Verify inputs.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async (analysisId: string) => {
    try {
      setDownloadingPdf(true);
      setError(null);
      await defishieldApi.downloadPdfBlob(analysisId);
    } catch (err: any) {
      console.error('PDF download failed:', err);
      setError(err?.message || 'Could not download PDF report. Ensure your session is active.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePreloadScenario = (type: 'safe' | 'critical' | 'whale') => {
    if (type === 'safe') {
      setFormData({
        wallet_address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
        transaction_hash: '0x4f81c9a123910293840192830192381029381092830192830192830192830192',
        protocol: 'Aave V3',
        amount: 25000,
        collateral_value: 200000,
        borrowed_amount: 50000,
        asset_price: 3300,
        market_volatility: 0.18
      });
    } else if (type === 'critical') {
      setFormData({
        wallet_address: '0x71C946927B2B28b8FEA8c3741639c086B6fD1849',
        transaction_hash: '0x9a8f4c21e64901f4c71830219bb481d3920af58321481f09230182410291ba42',
        protocol: 'Aave V3',
        amount: 95000,
        collateral_value: 120000,
        borrowed_amount: 115000,
        asset_price: 3100,
        market_volatility: 0.48
      });
    } else {
      setFormData({
        wallet_address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
        transaction_hash: '0x5b38da6bf26964af9d7eed9e03e53415d37aa960452391029481029481029481',
        protocol: 'MakerDAO / Sky',
        amount: 2500000,
        collateral_value: 8500000,
        borrowed_amount: 5200000,
        asset_price: 3250,
        market_volatility: 0.32
      });
    }
  };

  return (
    <div className="space-y-6 text-[#EFE5CF]">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#EFE5CF] tracking-tight">AI Risk Analysis Engine</h1>
        <p className="text-xs sm:text-sm text-[#CFC4AE] mt-1">
          Submit on-chain parameters for machine learning scoring, SHAP explainability attribution, and Keccak-256 cryptographic attestation.
        </p>
      </div>

      {/* Preset scenario shortcuts */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[#CFC4AE] font-medium">Quick Scenarios:</span>
        <button
          onClick={() => handlePreloadScenario('safe')}
          className="px-3 py-1 rounded-lg bg-[#15284E] border border-[#F7EFE0]/40 text-[#F7EFE0] hover:bg-[#1E3769] transition-colors"
        >
          Solvent Lending Position (Low Risk)
        </button>
        <button
          onClick={() => handlePreloadScenario('critical')}
          className="px-3 py-1 rounded-lg bg-[#15284E] border border-[#DE6B10]/60 text-[#DE6B10] hover:bg-[#2B1B24] transition-colors"
        >
          Over-Leveraged Position (Critical Liquidation)
        </button>
        <button
          onClick={() => handlePreloadScenario('whale')}
          className="px-3 py-1 rounded-lg bg-[#15284E] border border-[#F68C1E]/40 text-[#EFE5CF] hover:bg-[#1E3769] transition-colors"
        >
          Institutional Whale Transfer ($2.5M)
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Input Column */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl">
          <h2 className="text-base font-bold text-[#EFE5CF] mb-4 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#F68C1E]" /> Target Parameters
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
            <div>
              <label className="text-[#CFC4AE] block mb-1">Target Wallet Address</label>
              <input
                type="text"
                value={formData.wallet_address}
                onChange={(e) => setFormData({ ...formData, wallet_address: e.target.value })}
                required
                className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
              />
            </div>

            <div>
              <label className="text-[#CFC4AE] block mb-1">Transaction Hash (Optional)</label>
              <input
                type="text"
                value={formData.transaction_hash}
                onChange={(e) => setFormData({ ...formData, transaction_hash: e.target.value })}
                className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[#CFC4AE] block mb-1">DeFi Protocol</label>
                <select
                  value={formData.protocol}
                  onChange={(e) => setFormData({ ...formData, protocol: e.target.value })}
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#EFE5CF] text-xs focus:outline-none focus:border-[#F68C1E]"
                >
                  <option value="Aave V3">Aave V3</option>
                  <option value="Compound V3">Compound V3</option>
                  <option value="MakerDAO / Sky">MakerDAO / Sky</option>
                  <option value="Uniswap V3">Uniswap V3</option>
                  <option value="Morpho Blue">Morpho Blue</option>
                </select>
              </div>

              <div>
                <label className="text-[#CFC4AE] block mb-1">Tx Volume ($)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  required
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[#CFC4AE] block mb-1">Collateral Value ($)</label>
                <input
                  type="number"
                  value={formData.collateral_value}
                  onChange={(e) => setFormData({ ...formData, collateral_value: Number(e.target.value) })}
                  required
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
                />
              </div>

              <div>
                <label className="text-[#CFC4AE] block mb-1">Total Borrowed ($)</label>
                <input
                  type="number"
                  value={formData.borrowed_amount}
                  onChange={(e) => setFormData({ ...formData, borrowed_amount: Number(e.target.value) })}
                  required
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[#CFC4AE] block mb-1">Asset Spot Price ($)</label>
                <input
                  type="number"
                  value={formData.asset_price}
                  onChange={(e) => setFormData({ ...formData, asset_price: Number(e.target.value) })}
                  required
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
                />
              </div>

              <div>
                <label className="text-[#CFC4AE] block mb-1">30D Volatility (0.1 - 1.5)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.market_volatility}
                  onChange={(e) => setFormData({ ...formData, market_volatility: Number(e.target.value) })}
                  required
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-[#F68C1E] via-[#F68C1E] to-[#DE6B10] hover:from-[#F7EFE0] hover:to-[#F68C1E] text-[#15284E] font-extrabold text-sm shadow-lg shadow-[#DE6B10]/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-[#15284E]" />
                  Running ML Inference...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#15284E]" />
                  Run AI Risk Inference
                </>
              )}
            </button>
          </form>
        </div>

        {/* Prediction Results Column */}
        <div className="lg:col-span-7 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-[#2B1B24] border border-[#DE6B10]/60 text-[#EFE5CF] text-xs">
              {error}
            </div>
          )}

          {!analysis && !loading && (
            <div className="p-12 rounded-2xl bg-[#15284E]/70 border border-[#F68C1E]/20 text-center flex flex-col items-center justify-center h-full min-h-[420px] shadow-lg">
              <Cpu className="w-12 h-12 text-[#F68C1E]/40 mb-3" />
              <h3 className="text-base font-bold text-[#EFE5CF]">No Assessment Executed Yet</h3>
              <p className="text-xs text-[#CFC4AE] max-w-sm mt-1">
                Configure on-chain wallet metrics and click "Run AI Risk Inference" to evaluate financial risk.
              </p>
            </div>
          )}

          {analysis && (
            <div className="space-y-6">
              {/* Score Gauge & Category Header Card */}
              <div className="p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono uppercase text-[#EFE5CF]">ML Assessment Verdict</span>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-4xl font-extrabold text-[#EFE5CF]">
                        {analysis.risk_score}
                        <span className="text-[#9E9480] text-xl font-normal"> / 100</span>
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        analysis.risk_category === 'CRITICAL'
                          ? 'bg-[#0F1E3D] text-[#DE6B10] border-[#DE6B10]/60'
                          : (analysis.risk_category === 'HIGH'
                              ? 'bg-[#0F1E3D] text-[#DE6B10] border-[#DE6B10]/40'
                              : (analysis.risk_category === 'MEDIUM'
                                  ? 'bg-[#0F1E3D] text-[#EFE5CF] border-[#F68C1E]/40'
                                  : 'bg-[#0F1E3D] text-[#F7EFE0] border-[#F7EFE0]/40'))
                      }`}>
                        {analysis.risk_category} RISK
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono text-right">
                    <div>
                      <span className="text-[#CFC4AE] block">Confidence</span>
                      <span className="text-[#EFE5CF] font-bold">{(analysis.confidence * 100).toFixed(1)}%</span>
                    </div>
                    {analysis.health_factor && (
                      <div>
                        <span className="text-[#CFC4AE] block">Health Factor</span>
                        <span className={`font-bold ${analysis.health_factor < 1.0 ? 'text-[#DE6B10]' : 'text-[#EFE5CF]'}`}>
                          {analysis.health_factor.toFixed(2)} HF
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Score Progress Bar */}
                <div className="w-full h-2.5 bg-[#0F1E3D] rounded-full mt-4 overflow-hidden border border-[#F68C1E]/20">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      analysis.risk_score > 75 
                        ? 'bg-[#DE6B10]' 
                        : (analysis.risk_score > 50 ? 'bg-[#DE6B10]' : (analysis.risk_score > 25 ? 'bg-[#F68C1E]' : 'bg-[#F7EFE0]'))
                    }`}
                    style={{ width: `${analysis.risk_score}%` }}
                  />
                </div>

                {/* Cryptographic & Oracle Integrity Badges */}
                <div className="mt-4 pt-3 border-t border-[#F68C1E]/15 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                  <div className="flex items-center gap-1.5 text-[#E3D7BD]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#F68C1E]" />
                    <span>EIP-55 Checksum: {analysis.checksum_valid ? 'Valid' : 'Non-Standard'}</span>
                  </div>
                  {analysis.oracle_check?.checked && (
                    <div className={`flex items-center gap-1.5 ${analysis.oracle_check.oracle_warning ? 'text-[#DE6B10]' : 'text-[#F7EFE0]'}`}>
                      {analysis.oracle_check.oracle_warning && <AlertTriangle className="w-3.5 h-3.5" />}
                      <span>Oracle Deviation: {analysis.oracle_check.deviation_pct}%</span>
                    </div>
                  )}
                  {analysis.attestation_hash && (
                    <div className="text-[#9E9480] truncate max-w-xs" title={analysis.attestation_hash}>
                      Keccak Proof: {analysis.attestation_hash.slice(0, 14)}...{analysis.attestation_hash.slice(-6)}
                    </div>
                  )}
                </div>
              </div>

              {/* Explainable SHAP Attribution Card */}
              <div className="p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl">
                <h3 className="text-sm font-bold text-[#EFE5CF] mb-1 flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-[#F68C1E]" /> SHAP Feature Attribution Weights
                </h3>
                <p className="text-xs text-[#CFC4AE] mb-4">
                  Mathematical feature contributions driving the tree-based classifier outcome.
                </p>

                <div className="space-y-3">
                  {Object.entries(analysis.shap_feature_importance).slice(0, 5).map(([feat, val]) => {
                    const formattedVal = val >= 0 ? `+${val.toFixed(3)}` : val.toFixed(3);
                    const widthPct = Math.min(Math.max(Math.abs(val) * 200, 6), 100);
                    return (
                      <div key={feat}>
                        <div className="flex justify-between text-xs font-mono mb-1">
                          <span className="text-[#EFE5CF]">{feat}</span>
                          <span className={val > 0.15 ? 'text-[#DE6B10] font-bold' : val < 0 ? 'text-[#F7EFE0]' : 'text-[#CFC4AE]'}>
                            {formattedVal} {val < 0 ? '(Mitigating)' : ''}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-[#0F1E3D] rounded-full overflow-hidden border border-[#F68C1E]/20">
                          <div
                            className={`h-full rounded-full ${val < 0 ? 'bg-[#F7EFE0]/80' : val > 0.25 ? 'bg-[#DE6B10]' : 'bg-[#F68C1E]'}`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Natural Language AI Report */}
              <div className="p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#EFE5CF] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#F68C1E]" /> Generative AI Risk Intelligence Briefing
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleDownloadPdf(analysis.id)}
                    disabled={downloadingPdf}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F68C1E]/15 hover:bg-[#F68C1E]/25 text-[#EFE5CF] border border-[#F68C1E]/40 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                  >
                    {downloadingPdf ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#F68C1E]" />
                        <span>Generating PDF...</span>
                      </>
                    ) : (
                      <>
                        <FileDown className="w-3.5 h-3.5 text-[#F68C1E]" />
                        <span>Export PDF</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-[#0F1E3D] border border-[#F68C1E]/20 text-xs leading-relaxed font-sans">
                  <FormattedMessage text={analysis.ai_explanation} />
                </div>

                {/* Recommendations */}
                <div>
                  <h4 className="text-xs font-bold text-[#F68C1E] uppercase tracking-wider mb-2">Recommended Mitigations:</h4>
                  <ul className="space-y-1.5">
                    {analysis.recommended_actions.map((act, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-[#CFC4AE]">
                        <CheckCircle2 className="w-4 h-4 text-[#F68C1E] shrink-0 mt-0.5" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

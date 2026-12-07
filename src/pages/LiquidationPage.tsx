import React, { useState } from 'react';
import { 
  Droplet, 
  ShieldAlert, 
  TrendingDown, 
  CheckCircle2, 
  RefreshCw,
  Info,
  AlertTriangle
} from 'lucide-react';
import { defishieldApi } from '../services/api';
import { LiquidationResponse } from '../types';

export const LiquidationPage: React.FC = () => {
  const [formData, setFormData] = useState({
    collateral_value: 120000,
    borrowed_value: 95000,
    collateral_asset: 'ETH',
    liquidation_threshold: 0.80,
    asset_price: 3200,
    price_volatility: 0.35
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LiquidationResponse | null>(null);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const res = await defishieldApi.predictLiquidation({
        collateral_value: Number(formData.collateral_value),
        borrowed_value: Number(formData.borrowed_value),
        collateral_asset: formData.collateral_asset,
        liquidation_threshold: Number(formData.liquidation_threshold),
        asset_price: Number(formData.asset_price),
        price_volatility: Number(formData.price_volatility)
      });
      setResult(res);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to compute liquidation simulation. Verify inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-[#EFE5CF]">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#EFE5CF] tracking-tight">Liquidation Risk Prediction</h1>
        <p className="text-xs sm:text-sm text-[#CFC4AE] mt-1">
          Quantitative solvency health factor simulation, Chainlink oracle deviation guard, and asset drawdown stress-testing.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#2B1B24] border border-[#DE6B10]/60 text-[#EFE5CF] text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Parameters Form */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl">
          <h2 className="text-base font-bold text-[#EFE5CF] mb-4 flex items-center gap-2">
            <Droplet className="w-4 h-4 text-[#F68C1E]" /> Lending Position Inputs
          </h2>

          <form onSubmit={handlePredict} className="space-y-4 text-xs font-medium">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[#CFC4AE] block mb-1">Collateral Asset</label>
                <select
                  value={formData.collateral_asset}
                  onChange={(e) => setFormData({ ...formData, collateral_asset: e.target.value })}
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#EFE5CF] text-xs focus:outline-none focus:border-[#F68C1E]"
                >
                  <option value="ETH">ETH (Ethereum)</option>
                  <option value="WBTC">WBTC (Wrapped BTC)</option>
                  <option value="stETH">stETH (Lido)</option>
                  <option value="SOL">SOL (Solana)</option>
                </select>
              </div>

              <div>
                <label className="text-[#CFC4AE] block mb-1">Liquidation Threshold</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.05"
                  max="1"
                  required
                  value={formData.liquidation_threshold}
                  onChange={(e) => setFormData({ ...formData, liquidation_threshold: Number(e.target.value) })}
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[#CFC4AE] block mb-1">Collateral Value ($)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.collateral_value}
                  onChange={(e) => setFormData({ ...formData, collateral_value: Number(e.target.value) })}
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
                />
              </div>

              <div>
                <label className="text-[#CFC4AE] block mb-1">Borrowed Value ($)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.borrowed_value}
                  onChange={(e) => setFormData({ ...formData, borrowed_value: Number(e.target.value) })}
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[#CFC4AE] block mb-1">Asset Price ($)</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={formData.asset_price}
                  onChange={(e) => setFormData({ ...formData, asset_price: Number(e.target.value) })}
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
                />
              </div>

              <div>
                <label className="text-[#CFC4AE] block mb-1">Price Volatility (0.1 - 1.5)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="2"
                  required
                  value={formData.price_volatility}
                  onChange={(e) => setFormData({ ...formData, price_volatility: Number(e.target.value) })}
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-2 text-[#F68C1E] font-mono text-xs focus:outline-none focus:border-[#F68C1E]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-[#F68C1E] via-[#F68C1E] to-[#DE6B10] hover:from-[#F7EFE0] hover:to-[#F68C1E] text-[#15284E] font-extrabold text-sm shadow-lg shadow-[#DE6B10]/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Droplet className="w-4 h-4" />}
              Calculate Liquidation Risk
            </button>
          </form>

          {/* Health factor formula explainer */}
          <div className="mt-6 p-4 rounded-xl bg-[#0F1E3D] border border-[#F68C1E]/20 text-xs text-[#CFC4AE] leading-relaxed">
            <span className="font-bold text-[#EFE5CF] mb-1 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#F68C1E]" /> Solvency Equation:
            </span>
            <code className="text-[#F68C1E] block font-mono text-[11px] my-1">
              HF = (Collateral × Liq_Threshold) / Borrowed
            </code>
            Health factor &gt; 1.5 denotes safety; 1.0 - 1.5 warns of vulnerability; &lt; 1.0 triggers immediate liquidation.
          </div>
        </div>

        {/* Prediction Results */}
        <div className="lg:col-span-7 space-y-6">
          {!result ? (
            <div className="p-12 rounded-2xl bg-[#15284E]/70 border border-[#F68C1E]/20 text-center flex flex-col items-center justify-center h-full min-h-[420px]">
              <Droplet className="w-12 h-12 text-[#F68C1E]/40 mb-3" />
              <h3 className="text-base font-bold text-[#EFE5CF]">No Simulation Performed</h3>
              <p className="text-xs text-[#CFC4AE] max-w-sm mt-1">
                Enter your lending position values and run simulation to reveal price drop scenarios.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Primary Health Factor Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl">
                  <span className="text-xs text-[#CFC4AE]">Current Health Factor</span>
                  <div className={`text-3xl font-extrabold mt-1 ${
                    result.current_health_factor < 1.0 ? 'text-[#DE6B10]' : (result.current_health_factor < 1.3 ? 'text-[#EFE5CF]' : 'text-[#F7EFE0]')
                  }`}>
                    {result.current_health_factor.toFixed(2)}
                  </div>
                  <span className="text-[11px] text-[#CFC4AE] mt-1 block">Level: {result.estimated_risk_level}</span>
                </div>

                <div className="p-5 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl">
                  <span className="text-xs text-[#CFC4AE]">Liquidation Trigger Price</span>
                  <div className="text-2xl font-extrabold text-[#EFE5CF] mt-1">
                    ${result.liquidation_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  <span className="text-[11px] text-[#CFC4AE] mt-1 block">
                    {result.liquidation_price < formData.asset_price 
                      ? `${(((formData.asset_price - result.liquidation_price) / formData.asset_price) * 100).toFixed(1)}% drop buffer`
                      : 'Trigger Breached'}
                  </span>
                </div>

                <div className="p-5 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl">
                  <span className="text-xs text-[#CFC4AE]">Collateralization Ratio</span>
                  <div className="text-2xl font-extrabold text-[#EFE5CF] mt-1">
                    {result.collateralization_ratio_pct.toFixed(1)}%
                  </div>
                  <span className="text-[11px] text-[#CFC4AE] mt-1 block">Threshold: {result.liquidation_threshold_pct}%</span>
                </div>
              </div>

              {result.oracle_check?.checked && result.oracle_check.oracle_warning && (
                <div className="p-3.5 rounded-xl bg-[#2B1B24] border border-[#DE6B10]/60 text-xs text-[#EFE5CF] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#DE6B10] shrink-0" />
                  <span>
                    Chainlink Oracle Guard Alert: Reported spot price deviates by {result.oracle_check.deviation_pct}% from reference anchor (${result.oracle_check.reference_anchor_usd?.toLocaleString()}).
                  </span>
                </div>
              )}

              {/* Stress-Test Price Drop Scenarios Table */}
              <div className="p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl">
                <h3 className="text-sm font-bold text-[#EFE5CF] mb-1 flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-[#DE6B10]" /> Market Shock Drawdown Scenarios
                </h3>
                <p className="text-xs text-[#CFC4AE] mb-4">
                  Simulated impact of sudden spot price flash crashes on solvency status.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[#F68C1E]/20 text-[#CFC4AE] font-mono">
                        <th className="py-2.5 px-3">SCENARIO</th>
                        <th className="py-2.5 px-3">SIMULATED PRICE</th>
                        <th className="py-2.5 px-3">HEALTH FACTOR</th>
                        <th className="py-2.5 px-3">STATUS</th>
                        <th className="py-2.5 px-3 text-right">SHORTFALL ($)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE5CF]/15 font-sans">
                      {result.scenarios.map((sc, i) => (
                        <tr key={i} className="hover:bg-[#1E3769]/50">
                          <td className="py-3 px-3 font-bold text-[#EFE5CF]">-{sc.price_drop_percent}% Shock</td>
                          <td className="py-3 px-3 font-mono text-[#E3D7BD]">${sc.simulated_price.toFixed(2)}</td>
                          <td className="py-3 px-3 font-mono font-bold">
                            <span className={sc.simulated_health_factor < 1.0 ? 'text-[#DE6B10]' : 'text-[#EFE5CF]'}>
                              {sc.simulated_health_factor.toFixed(2)}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              sc.is_liquidated 
                                ? 'bg-[#0F1E3D] text-[#DE6B10] border-[#DE6B10]/60' 
                                : 'bg-[#0F1E3D] text-[#F7EFE0] border-[#F7EFE0]/40'
                            }`}>
                              {sc.is_liquidated ? 'LIQUIDATED' : 'SOLVENT'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-[#CFC4AE]">
                            {sc.estimated_shortfall_usd > 0 ? `$${sc.estimated_shortfall_usd.toLocaleString()}` : '$0.00'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* AI Risk Assessment */}
              <div className="p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl space-y-4">
                <h3 className="text-sm font-bold text-[#EFE5CF] flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#F68C1E]" /> AI Solvency Assessment &amp; Hedging Strategy
                </h3>
                <p className="text-xs text-[#EFE5CF]/90 leading-relaxed p-4 rounded-xl bg-[#0F1E3D] border border-[#F68C1E]/20">
                  {result.ai_risk_assessment}
                </p>

                <div className="space-y-1.5">
                  <h4 className="text-xs font-bold text-[#F68C1E] uppercase tracking-wider mb-2">Recommended Hedging Protocols:</h4>
                  {result.recommended_hedges.map((hedge, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-[#CFC4AE]">
                      <CheckCircle2 className="w-4 h-4 text-[#F68C1E] shrink-0 mt-0.5" />
                      <span>{hedge}</span>
                    </div>
                  ))}
                </div>

                <span className="text-[11px] text-[#9E9480] italic block mt-3">
                  {result.disclaimer}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

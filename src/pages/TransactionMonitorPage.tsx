import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Sparkles,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import { defishieldApi } from '../services/api';
import { TransactionItem } from '../types';

export const TransactionMonitorPage: React.FC = () => {
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [search, setSearch] = useState('');

  // Anomaly check modal
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testData, setTestData] = useState({
    wallet_address: '0x71C946927B2B28b8FEA8c3741639c086B6fD1849',
    transaction_hash: '',
    calldata: '0xab9c4b5d000000000000000000000000',
    protocol: 'Aave V3',
    amount: 350000,
    frequency_24h: 18
  });
  const [anomalyLoading, setAnomalyLoading] = useState(false);
  const [anomalyError, setAnomalyError] = useState<string | null>(null);
  const [anomalyResult, setAnomalyResult] = useState<any>(null);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await defishieldApi.getTransactions({
        risk_category: filterRisk,
        search: search.trim() ? search : undefined
      });
      setTransactions(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [filterRisk]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTransactions();
  };

  const handleRunAnomalyCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setAnomalyLoading(true);
      setAnomalyError(null);
      const res = await defishieldApi.analyzeTransactionAnomaly({
        wallet_address: testData.wallet_address,
        transaction_hash: testData.transaction_hash?.trim() || undefined,
        calldata: testData.calldata?.trim() || undefined,
        protocol: testData.protocol,
        amount: Number(testData.amount),
        frequency_24h: Number(testData.frequency_24h)
      });
      setAnomalyResult(res);
    } catch (err: any) {
      console.error(err);
      setAnomalyError(err.response?.data?.detail || 'Anomaly check failed. Verify inputs and session.');
    } finally {
      setAnomalyLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-[#EFE5CF]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#EFE5CF] tracking-tight">Suspicious Transaction Monitor</h1>
          <p className="text-xs sm:text-sm text-[#CFC4AE] mt-1">
            Unsupervised Isolation Forest anomaly detection, EVM calldata decoding, and volume outlier tracking.
          </p>
        </div>

        <button
          onClick={() => setTestModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#F68C1E] to-[#DE6B10] text-[#15284E] text-xs font-extrabold hover:from-[#F7EFE0] hover:to-[#F68C1E] flex items-center gap-2 transition-colors self-start sm:self-auto shadow-md cursor-pointer"
        >
          <Sparkles className="w-4 h-4" /> Test Anomaly Engine
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-[#15284E]/95 border border-[#F68C1E]/25 flex flex-col sm:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-[#F68C1E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search wallet, hash, protocol..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#EFE5CF] placeholder-[#9E9480] focus:outline-none focus:border-[#F68C1E]"
          />
        </form>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-[#F68C1E]" />
            <select
              value={filterRisk}
              onChange={(e) => setFilterRisk(e.target.value)}
              className="bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-3 py-1.5 text-[#EFE5CF] font-medium text-xs focus:outline-none focus:border-[#F68C1E]"
            >
              <option value="ALL">All Risk Categories</option>
              <option value="CRITICAL">Critical Anomaly</option>
              <option value="HIGH">High Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="LOW">Low Risk</option>
            </select>
          </div>

          <button
            onClick={fetchTransactions}
            className="p-2 rounded-lg bg-[#0F1E3D] border border-[#F68C1E]/30 text-[#CFC4AE] hover:text-[#EFE5CF] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#EFE5CF]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#F68C1E]/20 text-[#CFC4AE] font-mono bg-[#0F1E3D]/80">
                <th className="py-3 px-4">TX HASH</th>
                <th className="py-3 px-4">WALLET ADDRESS</th>
                <th className="py-3 px-4">PROTOCOL</th>
                <th className="py-3 px-4">AMOUNT (USD)</th>
                <th className="py-3 px-4">ANOMALY INDEX</th>
                <th className="py-3 px-4">RISK STATUS</th>
                <th className="py-3 px-4">TIMESTAMP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE5CF]/15 font-sans text-[#CFC4AE]">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#9E9480]">
                    No transactions match current filters.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#1E3769]/50 transition-colors">
                    <td className="py-3 px-4 font-mono text-[#F68C1E]">
                      {tx.transaction_hash.slice(0, 10)}...{tx.transaction_hash.slice(-8)}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#CFC4AE]">
                      {tx.wallet_address.slice(0, 8)}...{tx.wallet_address.slice(-6)}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#EFE5CF]">{tx.protocol}</td>
                    <td className="py-3 px-4 font-mono font-bold text-[#F68C1E]">
                      ${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <span className={`font-bold ${tx.anomaly_score > 0.65 ? 'text-[#DE6B10]' : 'text-[#CFC4AE]'}`}>
                        {tx.anomaly_score.toFixed(3)}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        tx.risk_category === 'CRITICAL'
                          ? 'bg-[#0F1E3D] text-[#DE6B10] border-[#DE6B10]/70'
                          : (tx.risk_category === 'HIGH'
                              ? 'bg-[#0F1E3D] text-[#DE6B10] border-[#DE6B10]/40'
                              : (tx.risk_category === 'MEDIUM'
                                  ? 'bg-[#0F1E3D] text-[#EFE5CF] border-[#F68C1E]/40'
                                  : 'bg-[#0F1E3D] text-[#F7EFE0] border-[#F7EFE0]/40'))
                      }`}>
                        {tx.risk_category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#9E9480] font-mono text-[11px]">
                      {new Date(tx.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Test Anomaly Modal */}
      {testModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#15284E] border border-[#F68C1E]/35 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#F68C1E]/20 pb-3">
              <h3 className="text-base font-bold text-[#EFE5CF] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F68C1E]" /> Test Isolation Forest &amp; Calldata Decoder
              </h3>
              <button
                onClick={() => setTestModalOpen(false)}
                className="text-[#CFC4AE] hover:text-[#EFE5CF] text-xs font-mono cursor-pointer"
              >
                CLOSE
              </button>
            </div>

            {anomalyError && (
              <div className="p-3 rounded-xl bg-[#2B1B24] border border-[#DE6B10]/60 text-xs text-[#EFE5CF]">
                {anomalyError}
              </div>
            )}

            <form onSubmit={handleRunAnomalyCheck} className="space-y-3 text-xs">
              <div>
                <label className="text-[#CFC4AE] block mb-1">Wallet Address (EIP-55 Checksummed)</label>
                <input
                  type="text"
                  required
                  value={testData.wallet_address}
                  onChange={(e) => setTestData({ ...testData, wallet_address: e.target.value })}
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg p-2 text-[#F68C1E] font-mono focus:outline-none focus:border-[#F68C1E]"
                />
              </div>

              <div>
                <label className="text-[#CFC4AE] block mb-1">EVM Calldata Hex (Optional 4-byte Selector)</label>
                <input
                  type="text"
                  placeholder="e.g. 0xab9c4b5d (Aave flashLoan)"
                  value={testData.calldata}
                  onChange={(e) => setTestData({ ...testData, calldata: e.target.value })}
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg p-2 text-[#F68C1E] font-mono focus:outline-none focus:border-[#F68C1E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[#CFC4AE] block mb-1">Transfer Amount ($)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={testData.amount}
                    onChange={(e) => setTestData({ ...testData, amount: Number(e.target.value) })}
                    className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg p-2 text-[#F68C1E] font-mono focus:outline-none focus:border-[#F68C1E]"
                  />
                </div>
                <div>
                  <label className="text-[#CFC4AE] block mb-1">24h Frequency</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={testData.frequency_24h}
                    onChange={(e) => setTestData({ ...testData, frequency_24h: Number(e.target.value) })}
                    className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg p-2 text-[#F68C1E] font-mono focus:outline-none focus:border-[#F68C1E]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={anomalyLoading}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#F68C1E] to-[#DE6B10] hover:from-[#F7EFE0] hover:to-[#F68C1E] text-[#15284E] font-extrabold text-xs cursor-pointer"
              >
                {anomalyLoading ? 'Evaluating Calldata & Flow...' : 'Execute Anomaly Check'}
              </button>
            </form>

            {anomalyResult && (
              <div className="p-3.5 rounded-xl bg-[#0F1E3D] border border-[#F68C1E]/25 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[#CFC4AE]">Anomaly Index:</span>
                  <span className={`font-mono font-bold ${anomalyResult.is_anomaly ? 'text-[#DE6B10]' : 'text-[#F7EFE0]'}`}>
                    {anomalyResult.anomaly_score.toFixed(3)} ({anomalyResult.is_anomaly ? 'ANOMALOUS' : 'NORMAL'})
                  </span>
                </div>
                {anomalyResult.calldata_analysis?.has_calldata && (
                  <div className="flex justify-between items-center font-mono text-[11px]">
                    <span className="text-[#CFC4AE]">Decoded Selector:</span>
                    <span className="text-[#EFE5CF] truncate max-w-[260px]" title={anomalyResult.calldata_analysis.function_name}>
                      {anomalyResult.calldata_analysis.selector} ({anomalyResult.calldata_analysis.risk_signal})
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-[#CFC4AE] block mb-1">Identified Signals:</span>
                  {anomalyResult.detection_reasons.map((r: string, i: number) => (
                    <div key={i} className="text-[#EFE5CF]/90">• {r}</div>
                  ))}
                </div>
                {anomalyResult.attestation_hash && (
                  <div className="pt-2 border-t border-[#F68C1E]/15 text-[10px] font-mono text-[#9E9480] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#F68C1E] shrink-0" />
                    <span className="truncate">Keccak Proof: {anomalyResult.attestation_hash}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

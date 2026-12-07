import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  RefreshCw,
  FileDown,
  ShieldCheck
} from 'lucide-react';
import { defishieldApi } from '../services/api';
import { RiskAnalysisResponse } from '../types';

export const ReportsPage: React.FC = () => {
  const [history, setHistory] = useState<RiskAnalysisResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await defishieldApi.getRiskHistory();
      setHistory(res);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Could not load historical briefings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDownloadPdf = async (id: string) => {
    try {
      setDownloadingId(id);
      setError(null);
      await defishieldApi.downloadPdfBlob(id, `defishield_report_${id.slice(0, 8)}.pdf`);
    } catch (err: any) {
      console.error('Failed to download PDF:', err);
      setError(err?.message || 'Failed to download PDF report. Ensure your session is active.');
    } finally {
      setDownloadingId(null);
    }
  };

  const downloadCsv = () => {
    if (history.length === 0) return;
    const headers = ['ID', 'Prediction', 'Confidence', 'Risk_Score', 'Attestation_Hash', 'Created_At'];
    const rows = history.map((h) => [
      h.id,
      h.risk_category,
      h.confidence,
      h.risk_score,
      h.attestation_hash || '',
      h.created_at
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'defishield_risk_telemetry.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 text-[#EFE5CF]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#EFE5CF] tracking-tight">Reports &amp; Historical Audits</h1>
          <p className="text-xs sm:text-sm text-[#CFC4AE] mt-1">
            Download institutional PDF risk intelligence briefings with Keccak-256 proofs and export historical evaluations as CSV.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={downloadCsv}
            disabled={history.length === 0}
            className="px-4 py-2 rounded-xl bg-[#15284E] border border-[#F68C1E]/30 hover:border-[#F68C1E] text-[#EFE5CF] text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50 shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#F68C1E]" /> Export Data (CSV)
          </button>
          <button
            onClick={fetchHistory}
            className="p-2 rounded-xl bg-[#15284E] border border-[#F68C1E]/30 text-[#CFC4AE] hover:text-[#EFE5CF] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#EFE5CF]' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-[#2B1B24] border border-[#DE6B10]/60 text-xs text-[#EFE5CF]">
          {error}
        </div>
      )}

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {history.length === 0 ? (
          <div className="col-span-full p-12 rounded-2xl bg-[#15284E]/70 border border-[#F68C1E]/20 text-center shadow-lg">
            <FileText className="w-12 h-12 text-[#F68C1E]/40 mx-auto mb-3" />
            <h3 className="text-base font-bold text-[#EFE5CF]">No Reports Generated Yet</h3>
            <p className="text-xs text-[#CFC4AE] max-w-sm mx-auto mt-1">
              Visit the AI Risk Engine, analyze a transaction position, and full PDF intelligence briefings will be cataloged here.
            </p>
          </div>
        ) : (
          history.map((rep) => (
            <div
              key={rep.id}
              className="p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl flex flex-col justify-between hover:border-[#F68C1E]/60 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] border ${
                    rep.risk_category === 'CRITICAL'
                      ? 'bg-[#0F1E3D] text-[#DE6B10] border-[#DE6B10]/60'
                      : (rep.risk_category === 'HIGH'
                          ? 'bg-[#0F1E3D] text-[#DE6B10] border-[#DE6B10]/40'
                          : 'bg-[#0F1E3D] text-[#EFE5CF] border-[#F68C1E]/40')
                  }`}>
                    {rep.risk_category}
                  </span>
                  <span className="font-mono text-[#CFC4AE] text-[11px]">
                    {new Date(rep.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#EFE5CF] mb-1">
                  DeFi Risk Briefing #{rep.id.slice(0, 8)}
                </h3>
                <p className="text-xs text-[#CFC4AE] line-clamp-3 mb-4 leading-relaxed">
                  {rep.ai_explanation.replace(/[*#]/g, '')}
                </p>

                <div className="flex items-center gap-3 text-xs font-mono text-[#CFC4AE] mb-3">
                  <div>
                    <span className="block text-[10px] text-[#9E9480]">RISK SCORE</span>
                    <span className="text-[#EFE5CF] font-bold">{rep.risk_score}/100</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#9E9480]">CONFIDENCE</span>
                    <span className="text-[#EFE5CF] font-bold">{(rep.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#9E9480]">MODEL</span>
                    <span className="text-[#EFE5CF] font-bold">{rep.model_version.split('-')[0]}</span>
                  </div>
                </div>

                {rep.attestation_hash && (
                  <div className="mb-3 px-2.5 py-1.5 rounded-lg bg-[#0F1E3D] border border-[#F68C1E]/20 text-[10px] font-mono text-[#9E9480] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#F68C1E] shrink-0" />
                    <span className="truncate" title={rep.attestation_hash}>
                      Proof: {rep.attestation_hash.slice(0, 12)}...{rep.attestation_hash.slice(-6)}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#F68C1E]/20 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(rep.id)}
                  disabled={downloadingId === rep.id}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#F68C1E]/15 hover:bg-[#F68C1E]/25 active:bg-[#F68C1E]/35 text-[#EFE5CF] font-bold text-xs flex items-center justify-center gap-2 border border-[#F68C1E]/40 transition-all cursor-pointer disabled:opacity-50 shadow-sm"
                >
                  {downloadingId === rep.id ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#F68C1E]" />
                      <span>Generating PDF...</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-3.5 h-3.5 text-[#F68C1E]" />
                      <span>Download Executive PDF</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

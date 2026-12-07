import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Activity, 
  AlertTriangle, 
  ShieldCheck, 
  Droplet, 
  Layers, 
  ArrowUpRight, 
  RefreshCw,
  Clock,
  Filter,
  Flame
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as RechartsTooltip, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  BarChart, 
  Bar 
} from 'recharts';

import { defishieldApi } from '../services/api';
import { DashboardKPI, RiskDistributionItem, RiskTrendPoint, ProtocolRiskItem, AlertItem, TransactionItem } from '../types';

export const DashboardPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [kpi, setKpi] = useState<DashboardKPI | null>(null);
  const [distribution, setDistribution] = useState<RiskDistributionItem[]>([]);
  const [trends, setTrends] = useState<RiskTrendPoint[]>([]);
  const [protocols, setProtocols] = useState<ProtocolRiskItem[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [recentTx, setRecentTx] = useState<TransactionItem[]>([]);

  // Filters
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [daysFilter, setDaysFilter] = useState(14);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [kpiData, distData, trendsData, protosData, alertsData, txsData] = await Promise.all([
        defishieldApi.getOverview(),
        defishieldApi.getRiskDistribution(),
        defishieldApi.getRiskTrends(daysFilter),
        defishieldApi.getProtocols(),
        defishieldApi.getAlerts('ALL', 'active'),
        defishieldApi.getTransactions({ risk_category: riskFilter })
      ]);
      setKpi(kpiData);
      setDistribution(distData);
      setTrends(trendsData);
      setProtocols(protosData);
      setAlerts(alertsData);
      setRecentTx(txsData.slice(0, 7));
    } catch (err) {
      console.error('Error fetching dashboard telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [riskFilter, daysFilter]);

  return (
    <div className="space-y-6 text-[#EFE5CF]">
      {/* Top Banner / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#EFE5CF] tracking-tight">Risk Intelligence Dashboard</h1>
          <p className="text-xs sm:text-sm text-[#CFC4AE] mt-1">
            Real-time decentralized lending risk surveillance, liquidation telemetry, and anomaly detection.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-[#15284E] border border-[#F68C1E]/30 rounded-lg p-1 text-xs">
            <span className="text-[#CFC4AE] px-2 py-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#F68C1E]" /> Window:
            </span>
            <button
              onClick={() => setDaysFilter(7)}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${daysFilter === 7 ? 'bg-[#F68C1E]/25 text-[#EFE5CF]' : 'text-[#CFC4AE] hover:text-[#EFE5CF]'}`}
            >
              7D
            </button>
            <button
              onClick={() => setDaysFilter(14)}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${daysFilter === 14 ? 'bg-[#F68C1E]/25 text-[#EFE5CF]' : 'text-[#CFC4AE] hover:text-[#EFE5CF]'}`}
            >
              14D
            </button>
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#15284E] border border-[#F68C1E]/30 text-xs font-semibold text-[#EFE5CF] hover:bg-[#1E3769] hover:border-[#F68C1E]/60 transition-colors shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#EFE5CF] ${loading ? 'animate-spin' : ''}`} />
            <span>Sync Telemetry</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-5 rounded-xl bg-[#15284E]/90 border border-[#F68C1E]/20 backdrop-blur-md shadow-lg">
          <div className="flex items-center justify-between text-[#CFC4AE] text-xs">
            <span>Total Analyzed</span>
            <Activity className="w-4 h-4 text-[#F68C1E]" />
          </div>
          <div className="text-2xl font-extrabold text-[#EFE5CF] mt-2">
            {kpi?.total_transactions_analyzed.toLocaleString() ?? '...'}
          </div>
          <span className="text-[11px] text-[#EFE5CF] mt-1 block">Live &amp; Simulated Feed</span>
        </div>

        <div className="p-5 rounded-xl bg-[#15284E]/90 border border-[#F68C1E]/20 backdrop-blur-md shadow-lg">
          <div className="flex items-center justify-between text-[#CFC4AE] text-xs">
            <span>High Risk Targets</span>
            <AlertTriangle className="w-4 h-4 text-[#DE6B10]" />
          </div>
          <div className="text-2xl font-extrabold text-[#DE6B10] mt-2">
            {kpi?.high_risk_transactions.toLocaleString() ?? '...'}
          </div>
          <span className="text-[11px] text-[#9E9480] mt-1 block">Score &gt; 60/100</span>
        </div>

        <div className="p-5 rounded-xl bg-[#15284E]/90 border border-[#F68C1E]/20 backdrop-blur-md shadow-lg">
          <div className="flex items-center justify-between text-[#CFC4AE] text-xs">
            <span>Average Risk Score</span>
            <ShieldCheck className="w-4 h-4 text-[#F68C1E]" />
          </div>
          <div className="text-2xl font-extrabold text-[#EFE5CF] mt-2">
            {kpi ? `${kpi.average_risk_score}/100` : '...'}
          </div>
          <span className="text-[11px] text-[#EFE5CF] mt-1 block">Optimal Portfolio Health</span>
        </div>

        <div className="p-5 rounded-xl bg-[#15284E]/90 border border-[#F68C1E]/20 backdrop-blur-md shadow-lg">
          <div className="flex items-center justify-between text-[#CFC4AE] text-xs">
            <span>Liquidation Alerts</span>
            <Droplet className="w-4 h-4 text-[#DE6B10]" />
          </div>
          <div className="text-2xl font-extrabold text-[#DE6B10] mt-2">
            {kpi?.liquidation_risk_alerts ?? '...'}
          </div>
          <span className="text-[11px] text-[#DE6B10] mt-1 block">Immediate Attention</span>
        </div>

        <div className="p-5 rounded-xl bg-[#15284E]/90 border border-[#F68C1E]/20 backdrop-blur-md shadow-lg">
          <div className="flex items-center justify-between text-[#CFC4AE] text-xs">
            <span>Protocols Monitored</span>
            <Layers className="w-4 h-4 text-[#F7EFE0]" />
          </div>
          <div className="text-2xl font-extrabold text-[#EFE5CF] mt-2">
            {kpi?.protocols_monitored ?? 6}
          </div>
          <span className="text-[11px] text-[#CFC4AE] mt-1 block">Aave, Compound, Sky...</span>
        </div>
      </div>

      {/* Primary Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Trend Line Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#EFE5CF]">Systemic Risk Trend Analytics</h2>
              <p className="text-xs text-[#CFC4AE]">Historical mean risk scores calibrated over past observation windows.</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F68C1E" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#DE6B10" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#233E73" vertical={false} />
                <XAxis dataKey="date" stroke="#9E9480" fontSize={11} tickLine={false} />
                <YAxis stroke="#9E9480" fontSize={11} domain={[0, 100]} tickLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#15284E', borderColor: '#F68C1E', borderRadius: '8px', fontSize: '12px', color: '#EFE5CF' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="avg_risk_score" 
                  name="Average Risk Score"
                  stroke="#F68C1E" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#riskGrad)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Distribution Pie Chart */}
        <div className="p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[#EFE5CF]">Risk Category Breakdown</h2>
            <p className="text-xs text-[#CFC4AE] mb-4">Distribution across assessed transactions.</p>
            
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distribution}
                    dataKey="count"
                    nameKey="category"
                    innerRadius={48}
                    outerRadius={75}
                    paddingAngle={4}
                  >
                    {distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: '#15284E', borderColor: '#F68C1E', borderRadius: '8px', fontSize: '12px', color: '#EFE5CF' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-[#F68C1E]/20">
            {distribution.map((d) => (
              <div key={d.category} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }}></span>
                <span className="text-[#CFC4AE] font-medium">{d.category}:</span>
                <span className="text-[#F68C1E] font-mono ml-auto">{d.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Protocol Health & Security Alerts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Protocol Risk Comparison */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#EFE5CF]">Monitored Protocol TVL &amp; Risk Health</h2>
              <p className="text-xs text-[#CFC4AE]">Comparative assessment across major lending pools.</p>
            </div>
          </div>

          <div className="space-y-3">
            {protocols.map((proto) => (
              <div key={proto.name} className="flex items-center justify-between p-3.5 rounded-xl bg-[#0F1E3D] border border-[#F68C1E]/20 hover:border-[#F68C1E]/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#15284E] border border-[#F68C1E]/30 flex items-center justify-center font-bold text-xs text-[#EFE5CF]">
                    {proto.name.slice(0, 2)}
                  </div>
                  <div>
                    <span className="font-bold text-sm text-[#EFE5CF]">{proto.name}</span>
                    <span className="block text-[11px] text-[#CFC4AE] font-mono">
                      TVL: ${(proto.tvl / 1e9).toFixed(2)}B &bull; {proto.network}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-[#F68C1E]">
                      Score: {proto.average_risk_score}
                    </span>
                    <div className="w-24 h-1.5 bg-[#15284E] rounded-full mt-1 overflow-hidden border border-[#F68C1E]/20">
                      <div 
                        className={`h-full rounded-full ${
                          proto.average_risk_score > 60 ? 'bg-[#DE6B10]' : (proto.average_risk_score > 35 ? 'bg-[#F68C1E]' : 'bg-[#F7EFE0]')
                        }`}
                        style={{ width: `${proto.average_risk_score}%` }}
                      />
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    proto.risk_status === 'SECURE' 
                      ? 'bg-[#0F1E3D] text-[#EFE5CF] border-[#F68C1E]/40'
                      : 'bg-[#2B1B24] text-[#DE6B10] border-[#DE6B10]/50'
                  }`}>
                    {proto.risk_status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* High Priority Security Alerts */}
        <div className="p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#EFE5CF] flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#DE6B10]" /> High-Priority Alerts
            </h2>
            <span className="text-xs font-mono text-[#DE6B10] bg-[#0F1E3D] px-2 py-0.5 rounded border border-[#DE6B10]/50">
              {alerts.length} Active
            </span>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-96 pr-1">
            {alerts.length === 0 ? (
              <p className="text-xs text-[#CFC4AE] text-center py-8">No critical alerts detected.</p>
            ) : (
              alerts.map((al) => (
                <div key={al.id} className="p-3.5 rounded-xl bg-[#0F1E3D] border border-[#F68C1E]/20">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-mono text-[10px] font-bold text-[#DE6B10] px-1.5 py-0.5 rounded bg-[#15284E] border border-[#DE6B10]/50">
                      {al.severity}
                    </span>
                    <span className="text-[10px] text-[#9E9480]">
                      {new Date(al.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-[#EFE5CF] leading-snug">{al.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Suspicious Transactions Table */}
      <div className="p-6 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/25 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-bold text-[#EFE5CF]">Recent Transactions Surveillance</h2>
            <p className="text-xs text-[#CFC4AE]">Live inspection of scored transactions and anomaly markers.</p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-[#F68C1E]" />
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-lg px-2.5 py-1 text-[#EFE5CF] font-medium focus:outline-none focus:border-[#F68C1E]"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="CRITICAL">Critical Risk</option>
              <option value="HIGH">High Risk</option>
              <option value="MEDIUM">Medium Risk</option>
              <option value="LOW">Low Risk</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#F68C1E]/20 text-[#CFC4AE] font-mono">
                <th className="py-3 px-3">TX HASH</th>
                <th className="py-3 px-3">WALLET</th>
                <th className="py-3 px-3">PROTOCOL</th>
                <th className="py-3 px-3">AMOUNT</th>
                <th className="py-3 px-3">RISK SCORE</th>
                <th className="py-3 px-3">ANOMALY INDEX</th>
                <th className="py-3 px-3 text-right">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE5CF]/15 text-[#CFC4AE] font-sans">
              {recentTx.map((tx) => (
                <tr key={tx.id} className="hover:bg-[#1E3769]/50 transition-colors">
                  <td className="py-3 px-3 font-mono text-[#F68C1E]">
                    {tx.transaction_hash.slice(0, 8)}...{tx.transaction_hash.slice(-6)}
                  </td>
                  <td className="py-3 px-3 font-mono text-[#CFC4AE]">
                    {tx.wallet_address.slice(0, 6)}...{tx.wallet_address.slice(-4)}
                  </td>
                  <td className="py-3 px-3 font-semibold text-[#EFE5CF]">{tx.protocol}</td>
                  <td className="py-3 px-3 font-mono font-bold text-[#F68C1E]">
                    ${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      tx.risk_category === 'CRITICAL' 
                        ? 'bg-[#0F1E3D] text-[#DE6B10] border border-[#DE6B10]/60'
                        : (tx.risk_category === 'HIGH' 
                            ? 'bg-[#0F1E3D] text-[#DE6B10] border border-[#DE6B10]/40'
                            : (tx.risk_category === 'MEDIUM' 
                                ? 'bg-[#0F1E3D] text-[#EFE5CF] border border-[#F68C1E]/40' 
                                : 'bg-[#0F1E3D] text-[#F7EFE0] border border-[#F7EFE0]/40'))
                    }`}>
                      {tx.risk_score} ({tx.risk_category})
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono">
                    <span className={tx.anomaly_score > 0.6 ? 'text-[#DE6B10] font-bold' : 'text-[#CFC4AE]'}>
                      {tx.anomaly_score.toFixed(3)}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <Link
                      to={`/risk-analysis`}
                      className="text-[#F68C1E] hover:text-[#F7EFE0] font-semibold inline-flex items-center gap-1"
                    >
                      Audit <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

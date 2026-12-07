import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  ShieldAlert, 
  Activity, 
  Cpu, 
  Droplet, 
  FileCode2, 
  MessageSquareCode, 
  FileText, 
  Menu, 
  X, 
  ChevronRight,
  ExternalLink,
  Lock,
  LogOut,
  LogIn
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { defishieldApi } from '../services/api';
import { BlockchainTelemetry } from '../types';

interface SidebarProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<SidebarProps> = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [telemetry, setTelemetry] = useState<BlockchainTelemetry | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    defishieldApi.getBlockchainTelemetry('Ethereum').then(setTelemetry).catch(() => {});
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: Activity, requiresAuth: false },
    { name: 'AI Risk Engine', path: '/risk-analysis', icon: Cpu, requiresAuth: true },
    { name: 'Liquidation Risk', path: '/liquidation', icon: Droplet, requiresAuth: true },
    { name: 'Transaction Monitor', path: '/transactions', icon: ShieldAlert, requiresAuth: true },
    { name: 'Smart Contract Audit', path: '/contract-audit', icon: FileCode2, requiresAuth: true },
    { name: 'Shield AI Assistant', path: '/ai-assistant', icon: MessageSquareCode, requiresAuth: true },
    { name: 'Reports & Analytics', path: '/reports', icon: FileText, requiresAuth: true },
  ];

  const isStandalone = location.pathname === '/' || location.pathname === '/login';

  if (isStandalone) {
    return <div className="min-h-screen bg-[#0B152C]">{children}</div>;
  }

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'DS';

  const handleSignOut = () => {
    logout();
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex bg-[#0B152C] text-[#EFE5CF]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-[#F68C1E]/20 bg-[#15284E]/95 backdrop-blur-2xl shrink-0 z-30 shadow-2xl">
        <div className="p-6 border-b border-[#F68C1E]/20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#F68C1E] via-[#F68C1E] to-[#DE6B10] flex items-center justify-center shadow-lg shadow-[#DE6B10]/30 group-hover:scale-105 transition-transform">
              <ShieldAlert className="w-6 h-6 text-[#15284E]" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-wider text-[#EFE5CF]">DeFi<span className="text-[#F68C1E]">Shield</span></span>
              <span className="block text-[10px] uppercase font-bold text-[#E3D7BD] tracking-widest">AI Intelligence</span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <div className="px-3 py-2 text-xs font-semibold text-[#CFC4AE] uppercase tracking-wider flex items-center justify-between">
            <span>Risk Modules</span>
            {!isAuthenticated && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#0F1E3D] border border-[#F68C1E]/30 text-[#EFE5CF]">
                DEMO MODE
              </span>
            )}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            const locked = item.requiresAuth && !isAuthenticated;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-[#F68C1E]/25 to-[#DE6B10]/20 text-[#EFE5CF] border border-[#F68C1E]/40 shadow-lg shadow-[#0B152C]'
                    : 'text-[#CFC4AE] hover:text-[#EFE5CF] hover:bg-[#1E3769]/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#EFE5CF]' : 'text-[#CFC4AE]'}`} />
                <span className="flex-1 truncate">{item.name}</span>
                {locked ? (
                  <Lock className="w-3.5 h-3.5 text-[#DE6B10] shrink-0" />
                ) : (
                  active && <ChevronRight className="w-4 h-4 ml-auto text-[#F68C1E]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Model telemetry pill */}
        <div className="p-4 border-t border-[#F68C1E]/20 bg-[#0F1E3D]/70 m-3 rounded-xl">
          <div className="flex items-center justify-between text-xs text-[#E3D7BD] mb-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#F68C1E] animate-pulse"></span>
              ML + Web3 Live
            </span>
            <span className="font-mono text-[11px] text-[#EFE5CF]">v1.3.0</span>
          </div>
          <p className="text-[11px] text-[#CFC4AE] leading-relaxed">
            Gradient Boosting, Isolation Forest, SHAP &amp; Keccak-256 EVM Attestation active.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 border-b border-[#F68C1E]/20 bg-[#15284E]/85 backdrop-blur-2xl flex items-center justify-between px-6 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-[#CFC4AE] hover:text-[#EFE5CF] hover:bg-[#1E3769]/60"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <div className="hidden sm:flex items-center gap-2.5">
              <span className="text-xs px-2.5 py-1 rounded-full bg-[#0F1E3D] border border-[#F68C1E]/40 text-[#F68C1E] font-mono">
                {telemetry?.rpc_connected ? 'EVM RPC LIVE' : 'EVM TELEMETRY'}
              </span>
              <span className="text-xs text-[#CFC4AE] font-mono">
                Block #{telemetry?.block_number?.toLocaleString() ?? '21,184,920'} &bull; Gas: {telemetry?.gas_price_gwei ?? '14.2'} Gwei
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/risk-analysis"
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#F68C1E]/15 border border-[#F68C1E]/40 text-[#EFE5CF] text-xs font-semibold hover:bg-[#F68C1E]/25 transition-colors"
            >
              Analyze Wallet
              <ExternalLink className="w-3.5 h-3.5 text-[#F68C1E]" />
            </Link>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden md:block text-right">
                  <span className="text-xs font-bold text-[#F68C1E] block leading-tight">{user.name}</span>
                  <span className="text-[10px] font-mono text-[#F68C1E] block leading-tight">Authenticated</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#DE6B10] to-[#F68C1E] flex items-center justify-center font-bold text-xs text-[#15284E] shadow-md">
                  {initials}
                </div>
                <button
                  onClick={handleSignOut}
                  title="Sign Out"
                  className="p-2 rounded-lg bg-[#0F1E3D] border border-[#F68C1E]/25 hover:border-[#DE6B10] text-[#CFC4AE] hover:text-[#EFE5CF] transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#F68C1E] to-[#DE6B10] text-[#15284E] text-xs font-extrabold hover:from-[#F7EFE0] hover:to-[#F68C1E] transition-all shadow-md"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Analyst Sign In</span>
              </Link>
            )}
          </div>
        </header>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#15284E] border-b border-[#F68C1E]/20 p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;
              const locked = item.requiresAuth && !isAuthenticated;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm ${
                    active ? 'bg-[#F68C1E]/20 text-[#EFE5CF] font-semibold' : 'text-[#CFC4AE]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-[#F68C1E]" />
                    <span>{item.name}</span>
                  </span>
                  {locked && <Lock className="w-3.5 h-3.5 text-[#DE6B10]" />}
                </Link>
              );
            })}
          </div>
        )}

        {/* Page Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

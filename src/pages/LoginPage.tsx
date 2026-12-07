import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldAlert,
  Lock,
  Mail,
  User as UserIcon,
  ArrowRight,
  Sparkles,
  Wallet,
  Activity,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { defishieldApi } from '../services/api';

declare global {
  interface Window {
    ethereum?: any;
  }
}

export const LoginPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('analyst@defishield.ai');
  const [password, setPassword] = useState('defishield2026');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { login, register, loginDemo, walletLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as any)?.from?.pathname || '/risk-analysis';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Authentication failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await loginDemo();
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Unable to sign in with demo account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWalletSignIn = async () => {
    setError(null);
    if (!window.ethereum) {
      setError('No Web3 wallet extension (MetaMask / Brave Wallet) detected. Use Analyst Credentials or One-Click Demo Access below.');
      return;
    }
    setSubmitting(true);
    try {
      const accounts: string[] = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const address = accounts[0];
      const challenge = await defishieldApi.walletChallenge(address);
      const signature: string = await window.ethereum.request({
        method: 'personal_sign',
        params: [challenge.message, address],
      });
      await walletLogin(address, challenge.message, signature);
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Web3 wallet signature verification canceled or failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B152C] text-[#EFE5CF] flex flex-col justify-center items-center px-4 py-12 cyber-grid relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[360px] bg-gradient-to-tr from-[#EFE5CF]/15 via-[#DE6B10]/15 to-transparent rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#F68C1E] via-[#F68C1E] to-[#DE6B10] flex items-center justify-center shadow-lg shadow-[#DE6B10]/30 group-hover:scale-105 transition-transform">
              <ShieldAlert className="w-7 h-7 text-[#15284E]" />
            </div>
            <div className="text-left">
              <span className="font-extrabold text-2xl tracking-wider text-[#F68C1E] block">
                DeFi<span className="text-[#F68C1E]">Shield</span>
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#E3D7BD]">
                Authenticated Security Console
              </span>
            </div>
          </Link>
        </div>

        {/* Auth Card */}
        <div className="p-7 rounded-2xl bg-[#15284E]/95 border border-[#F68C1E]/30 shadow-2xl backdrop-blur-xl space-y-5">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0F1E3D] border border-[#F68C1E]/20 text-xs font-bold">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(null); }}
              className={`py-2 rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-[#F68C1E]/20 text-[#EFE5CF] border border-[#F68C1E]/40'
                  : 'text-[#CFC4AE] hover:text-[#EFE5CF]'
              }`}
            >
              Analyst Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(null); }}
              className={`py-2 rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-[#F68C1E]/20 text-[#EFE5CF] border border-[#F68C1E]/40'
                  : 'text-[#CFC4AE] hover:text-[#EFE5CF]'
              }`}
            >
              Register Account
            </button>
          </div>

          <div className="p-3 rounded-xl bg-[#0F1E3D]/90 border border-[#F68C1E]/20 text-[11px] text-[#CFC4AE] flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-[#F68C1E] shrink-0 mt-0.5" />
            <span>
              Sign in to unlock all interactive Risk Modules (AI Risk Engine, Liquidation Predictor, Smart Contract Audit, Shield AI Assistant, and PDF Reports).
            </span>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-[#2B1B24] border border-[#DE6B10]/60 text-[#EFE5CF] text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-[#DE6B10] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {mode === 'register' && (
              <div>
                <label className="text-[#CFC4AE] font-medium block mb-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-[#F68C1E] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    minLength={2}
                    placeholder="Security Researcher"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-xl pl-9 pr-3 py-2.5 text-[#EFE5CF] placeholder-[#9E9480] focus:outline-none focus:border-[#F68C1E]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[#CFC4AE] font-medium block mb-1">Analyst Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#F68C1E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="analyst@defishield.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-xl pl-9 pr-3 py-2.5 text-[#EFE5CF] placeholder-[#9E9480] focus:outline-none focus:border-[#F68C1E]"
                />
              </div>
            </div>

            <div>
              <label className="text-[#CFC4AE] font-medium block mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#F68C1E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0F1E3D] border border-[#F68C1E]/30 rounded-xl pl-9 pr-3 py-2.5 text-[#EFE5CF] placeholder-[#9E9480] focus:outline-none focus:border-[#F68C1E]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#F68C1E] via-[#F68C1E] to-[#DE6B10] hover:from-[#F7EFE0] hover:to-[#F68C1E] text-[#15284E] font-extrabold text-sm shadow-lg shadow-[#DE6B10]/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              <span>{submitting ? 'Verifying Credentials...' : mode === 'login' ? 'Access Risk Modules' : 'Create Analyst Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-[#F68C1E]/20" />
            <span className="shrink mx-3 text-[10px] font-mono uppercase text-[#9E9480]">
              Quick &amp; Web3 Auth
            </span>
            <div className="flex-grow border-t border-[#F68C1E]/20" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={submitting}
              className="py-2.5 px-3 rounded-xl bg-[#0F1E3D] hover:bg-[#1E3769] border border-[#F68C1E]/40 text-[#EFE5CF] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F68C1E]" />
              <span>Demo Analyst Login</span>
            </button>

            <button
              type="button"
              onClick={handleWalletSignIn}
              disabled={submitting}
              className="py-2.5 px-3 rounded-xl bg-[#0F1E3D] hover:bg-[#1E3769] border border-[#DE6B10]/40 text-[#EFE5CF] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Wallet className="w-3.5 h-3.5 text-[#DE6B10]" />
              <span>Sign-In (EIP-191)</span>
            </button>
          </div>
        </div>

        {/* Public Live Dashboard Bypass Link */}
        <div className="text-center space-y-2">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#15284E]/80 border border-[#F68C1E]/25 hover:border-[#F68C1E]/60 text-xs font-semibold text-[#E3D7BD] hover:text-[#EFE5CF] transition-colors"
          >
            <Activity className="w-4 h-4 text-[#F68C1E]" />
            <span>View Public Live Dashboard (No Login Required)</span>
          </Link>
          <p className="text-[11px] text-[#9E9480] flex items-center justify-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#F68C1E]" />
            <span>JWT + BCrypt + EIP-191 Cryptographic Session Security</span>
          </p>
        </div>
      </div>
    </div>
  );
};

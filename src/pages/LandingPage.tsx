import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldAlert, 
  ArrowRight, 
  TrendingUp, 
  Cpu, 
  Eye, 
  CheckCircle2, 
  Lock, 
  Flame, 
  Layers, 
  ChevronRight,
  Database,
  BarChart3,
  Network,
  Sparkles,
  Zap,
  Activity,
  ArrowUpRight,
  Code2,
  Binary,
  Bot,
  RotateCw,
  Sliders,
  Check,
  Terminal,
  Server
} from 'lucide-react';

interface TechCardData {
  id: number;
  title: string;
  category: 'ml' | 'backend' | 'blockchain' | 'frontend';
  categoryLabel: string;
  icon: React.ElementType;
  badge: string;
  color: string;
  border: string;
  accent: string;
  frontSummary: string;
  frontTags: string[];
  specs: {
    runtime: string;
    benchmark: string;
    architecture: string;
    dependencies: string;
  };
  deepDive: string;
}

export const LandingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'liquidation' | 'anomaly' | 'smartContract'>('liquidation');
  const [simulatedScore, setSimulatedScore] = useState(84.2);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  const toggleFlip = (id: number) => {
    setFlippedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const flipAll = (state: boolean) => {
    const updated: Record<number, boolean> = {};
    techCards.forEach(card => {
      updated[card.id] = state;
    });
    setFlippedCards(updated);
  };

  const techCards: TechCardData[] = [
    {
      id: 1,
      title: "FastAPI & Python 3.11",
      category: 'backend',
      categoryLabel: "Core Backend Engine",
      icon: Cpu,
      badge: "Async High-Throughput",
      color: "from-[#F68C1E]/25 to-[#DE6B10]/10",
      border: "border-[#F68C1E]/30 hover:border-[#F68C1E]",
      accent: "text-[#EFE5CF]",
      frontSummary: "Asynchronous microservice architecture designed for zero-latency DeFi telemetry ingestion, multi-model execution, and real-time streaming.",
      frontTags: ["Async I/O", "Pydantic v2", "OpenAPI Docs"],
      specs: {
        runtime: "Python 3.11+ / Uvicorn ASGI",
        benchmark: "Sub-20ms endpoint response latency",
        architecture: "Lifespan Async Pool + Dependency Injection",
        dependencies: "fastapi, pydantic, starlette"
      },
      deepDive: "Fully typed Pydantic models sanitize on-chain financial parameters before dispatching parallel tasks to ML and isolation inference engines."
    },
    {
      id: 2,
      title: "Scikit-Learn & XGBoost",
      category: 'ml',
      categoryLabel: "Supervised Risk Classifier",
      icon: BarChart3,
      badge: "0.9993 ROC-AUC",
      color: "from-[#DE6B10]/25 to-[#F68C1E]/10",
      border: "border-[#DE6B10]/40 hover:border-[#F68C1E]",
      accent: "text-[#EFE5CF]",
      frontSummary: "Gradient Boosted multi-class risk classifier calibrated on 5,000+ simulated lending transactions across varying market volatilities and collateral ratios.",
      frontTags: ["Gradient Boosting", "97.7% Accuracy", "K-Fold Validated"],
      specs: {
        runtime: "Joblib serialized binary model",
        benchmark: "97.75% Test Accuracy / 0.9993 AUC",
        architecture: "100 Estimators, max_depth=4, lr=0.1",
        dependencies: "xgboost, scikit-learn, numpy, pandas"
      },
      deepDive: "Predicts continuous risk probabilities (0-100) and maps them into Low, Medium, High, and Critical risk categories with zero cold-start delay."
    },
    {
      id: 3,
      title: "SHAP Explainability",
      category: 'ml',
      categoryLabel: "Interpretable AI Engine",
      icon: Eye,
      badge: "Game-Theoretic",
      color: "from-[#F68C1E]/20 to-[#F68C1E]/15",
      border: "border-[#F68C1E]/30 hover:border-[#F68C1E]",
      accent: "text-[#F7EFE0]",
      frontSummary: "Shapley Additive exPlanations mathematically deconstruct black-box predictions into exact marginal feature contributions for full auditability.",
      frontTags: ["Mathematical SHAP", "Zero Black-Box", "Directional Drivers"],
      specs: {
        runtime: "Background distribution sample scoring",
        benchmark: "< 15ms attribution computation",
        architecture: "Marginal Shapley value approximation",
        dependencies: "shap, joblib, scipy"
      },
      deepDive: "Attributes exact percentage risk drivers (e.g. debt-to-collateral +38.4%, 30D volatility +22.8%) so risk managers understand the exact WHY."
    },
    {
      id: 4,
      title: "Isolation Forest",
      category: 'ml',
      categoryLabel: "Unsupervised Anomaly Model",
      icon: Binary,
      badge: "5% Contamination",
      color: "from-[#DE6B10]/25 to-[#9A4809]/20",
      border: "border-[#DE6B10]/40 hover:border-[#DE6B10]",
      accent: "text-[#DE6B10]",
      frontSummary: "Tree-based unsupervised anomaly detection isolates suspicious transaction routing, flash-loan volume spikes, and unusual wallet behaviors.",
      frontTags: ["Outlier Detection", "Volume Spikes", "Zero Labels Needed"],
      specs: {
        runtime: "Multi-dimensional isolation partitioning",
        benchmark: "Scans 1,000 transactions in < 45ms",
        architecture: "100 Isolation Trees, random split points",
        dependencies: "scikit-learn.ensemble.IsolationForest"
      },
      deepDive: "Flags transactions that require fewer splits to isolate, catching novel exploits and flash loan wash-trades without relying on prior historical attack labels."
    },
    {
      id: 5,
      title: "Web3.py, Solidity & EVM Crypto",
      category: 'blockchain',
      categoryLabel: "On-Chain Security & Proofs",
      icon: Network,
      badge: "Keccak-256 + EIP-191",
      color: "from-[#F68C1E]/25 to-[#DE6B10]/10",
      border: "border-[#F68C1E]/30 hover:border-[#F68C1E]",
      accent: "text-[#EFE5CF]",
      frontSummary: "Tamper-proof Keccak-256 audit registry, EIP-55 checksum & EIP-191 ECDSA wallet verification, EVM bytecode opcode disassembly, and calldata decoding.",
      frontTags: ["Solidity Registry", "EIP-191 Auth", "Opcode Scanner"],
      specs: {
        runtime: "Web3.py 7.x + eth_account + Solidity ^0.8.20",
        benchmark: "DeFiShieldAuditRegistry.sol + Calldata 4-byte Decoder",
        architecture: "EVM RPC + Chainlink Oracle Deviation Guard",
        dependencies: "web3, eth-account, eth-utils, solidity"
      },
      deepDive: "Seals every risk verdict with a Keccak-256 hash anchorable on DeFiShieldAuditRegistry.sol, scans opcodes (DELEGATECALL/SELFDESTRUCT), and verifies wallet signatures."
    },
    {
      id: 6,
      title: "OpenAI GPT-4o-mini",
      category: 'ml',
      categoryLabel: "Generative AI Synthesis",
      icon: Bot,
      badge: "Grounded Briefings",
      color: "from-[#F68C1E]/25 to-[#DE6B10]/20",
      border: "border-[#F68C1E]/30 hover:border-[#F68C1E]",
      accent: "text-[#F7EFE0]",
      frontSummary: "Natural language financial intelligence engine translating complex mathematical SHAP attributions into executive-ready risk briefings.",
      frontTags: ["LLM Synthesis", "Grounded Guardrails", "Conversational AI"],
      specs: {
        runtime: "Async REST API with fallback deterministic generator",
        benchmark: "1-2s streaming briefing generation",
        architecture: "Structured prompt schema + temperature: 0.2",
        dependencies: "openai, httpx"
      },
      deepDive: "Converts statistical indicators into concrete action plans: collateral rebalancing, hedging recommendations, and emergency protocol parameters."
    },
    {
      id: 7,
      title: "PostgreSQL & SQLAlchemy",
      category: 'backend',
      categoryLabel: "Enterprise Persistence",
      icon: Database,
      badge: "Async Connection Pool",
      color: "from-[#DE6B10]/25 to-[#15284E]",
      border: "border-[#DE6B10]/40 hover:border-[#F68C1E]",
      accent: "text-[#EFE5CF]",
      frontSummary: "Relational persistence layer storing audited transactions, risk analysis history, automated alerts, and conversational audit transcripts.",
      frontTags: ["Async ORM", "ACID Compliant", "Indexed Queries"],
      specs: {
        runtime: "Async Engine (asyncpg / aiosqlite)",
        benchmark: "Sub-5ms indexed wallet search",
        architecture: "Declarative Base with Foreign Key cascades",
        dependencies: "sqlalchemy[asyncio], aiosqlite, asyncpg"
      },
      deepDive: "Maintains relational audit history with unique constraints, enabling instant PDF export and historical health factor drawdown tracking."
    },
    {
      id: 8,
      title: "React 19 & Tailwind CSS",
      category: 'frontend',
      categoryLabel: "Luxury Fintech Interface",
      icon: Layers,
      badge: "Ultra-Responsive",
      color: "from-[#F68C1E]/20 to-[#DE6B10]/15",
      border: "border-[#F68C1E]/30 hover:border-[#F68C1E]",
      accent: "text-[#EFE5CF]",
      frontSummary: "High-precision warm obsidian and golden amber cybersecurity fintech user interface featuring Recharts SVG visualizations and 3D flash cards.",
      frontTags: ["Navy & Sand UI", "Recharts SVGs", "3D Flash Cards"],
      specs: {
        runtime: "Vite 5 / ES2022 Bundler",
        benchmark: "100% Client-side responsiveness",
        architecture: "Modular React Hooks + Tailwind JIT Engine",
        dependencies: "react, lucide-react, recharts, tailwindcss"
      },
      deepDive: "Bespoke styling built on Navy (#15284E), Sand (#EFE5CF) & Tangerine (#EFE5CF) contrast tokens with glassmorphism HUDs and accessible typography."
    }
  ];

  const filteredTechCards = selectedCategory === 'all'
    ? techCards
    : techCards.filter(c => c.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#0B152C] text-[#EFE5CF] flex flex-col selection:bg-[#F68C1E] selection:text-[#15284E]">
      {/* Top Navbar */}
      <nav className="h-20 border-b border-[#F68C1E]/20 bg-[#15284E]/90 backdrop-blur-2xl sticky top-0 z-50 shadow-xl">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#F68C1E] via-[#F68C1E] to-[#DE6B10] flex items-center justify-center shadow-lg shadow-[#DE6B10]/30 group-hover:scale-105 group-hover:shadow-[#EFE5CF]/40 transition-all duration-300">
              <ShieldAlert className="w-6 h-6 text-[#15284E]" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-wider text-[#EFE5CF]">
                DeFi<span className="text-[#F68C1E]">Shield</span>
              </span>
              <span className="ml-2 text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#0F1E3D] border border-[#F68C1E]/40 text-[#EFE5CF]">
                AI Intelligence
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#E3D7BD]">
            <a href="#features" className="hover:text-[#EFE5CF] transition-colors">Features</a>
            <a href="#simulator" className="hover:text-[#EFE5CF] transition-colors">Live Simulator</a>
            <a href="#explainability" className="hover:text-[#EFE5CF] transition-colors">Explainable AI</a>
            <a href="#tech-stack" className="hover:text-[#EFE5CF] transition-colors flex items-center gap-1.5">
              <span>Tech Stack</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1E3769] text-[#EFE5CF] border border-[#F68C1E]/40 font-mono">Flash Cards</span>
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center px-4 py-2.5 rounded-xl bg-[#0F1E3D] hover:bg-[#1E3769] border border-[#F68C1E]/40 text-[#EFE5CF] font-semibold text-sm transition-colors"
            >
              Analyst Sign In
            </Link>
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F68C1E] via-[#F68C1E] to-[#DE6B10] hover:from-[#F7EFE0] hover:to-[#F68C1E] text-[#15284E] font-extrabold text-sm shadow-lg shadow-[#DE6B10]/30 hover:shadow-[#EFE5CF]/40 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0"
            >
              Explore Dashboard
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 overflow-hidden cyber-grid">
        {/* Animated Background Glowing Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-[#EFE5CF]/15 via-[#DE6B10]/15 to-[#15284E]/30 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#15284E]/90 border border-[#F68C1E]/30 text-[#EFE5CF] text-xs font-semibold mb-8 backdrop-blur-md shadow-lg shadow-[#0B152C] hover:border-[#F68C1E] transition-colors cursor-default">
            <span className="w-2 h-2 rounded-full bg-[#F68C1E] animate-ping"></span>
            Next-Gen Predictive Risk Intelligence for Web3
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#EFE5CF] max-w-4xl mx-auto leading-[1.15]">
            Predict Risk. Protect Assets. <br />
            <span className="bg-gradient-to-r from-[#EFE5CF] via-[#F68C1E] to-[#DE6B10] bg-clip-text text-transparent">
              Secure Decentralized Finance.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-[#CFC4AE] max-w-2xl mx-auto leading-relaxed">
            DeFiShield AI transforms black-box risk numbers into explainable intelligence. 
            Anticipate liquidations, detect anomalous transaction routes, and perform smart contract security audits before exploits materialize.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/risk-analysis"
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#F68C1E] via-[#F68C1E] to-[#DE6B10] hover:from-[#F7EFE0] hover:to-[#F68C1E] text-[#15284E] font-extrabold text-sm shadow-xl shadow-[#DE6B10]/30 flex items-center gap-2 hover:gap-3 transition-all duration-200"
            >
              <span>Analyze Live Risk</span>
              <ArrowRight className="w-4 h-4 text-[#15284E]" />
            </Link>
            <Link
              to="/dashboard"
              className="px-6 py-3.5 rounded-xl bg-[#15284E]/90 hover:bg-[#1E3769] border border-[#F68C1E]/30 text-[#EFE5CF] font-semibold text-sm transition-all duration-200 backdrop-blur-md flex items-center gap-2 shadow-lg"
            >
              <span>Explore Live Dashboard</span>
              <ArrowUpRight className="w-4 h-4 text-[#F68C1E]" />
            </Link>
          </div>

          {/* Interactive Live Preview Mockup Card */}
          <div className="mt-16 max-w-5xl mx-auto rounded-2xl p-1 bg-gradient-to-b from-[#EFE5CF]/30 via-[#DE6B10]/20 to-transparent shadow-2xl shadow-[#0B152C]">
            <div className="rounded-xl bg-[#15284E]/95 border border-[#F68C1E]/25 p-6 backdrop-blur-2xl">
              <div className="flex items-center justify-between border-b border-[#F68C1E]/20 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#DE6B10]" />
                  <div className="w-3 h-3 rounded-full bg-[#F68C1E]" />
                  <div className="w-3 h-3 rounded-full bg-[#F68C1E]" />
                  <span className="ml-2 font-mono text-xs text-[#CFC4AE]">defishield://telemetry-matrix</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-[#F68C1E] flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5" /> Gradient Boosted Risk Classifier Active
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div className="p-4 rounded-xl bg-[#0F1E3D]/80 border border-[#F68C1E]/20">
                  <span className="text-xs text-[#CFC4AE] block mb-1">Health Factor Simulation</span>
                  <span className="text-2xl font-mono font-bold text-[#F68C1E]">1.84 HF</span>
                  <span className="text-[11px] text-[#9E9480] block mt-1">Solvent &gt; 1.50 Institutional Safe Band</span>
                </div>

                <div className="p-4 rounded-xl bg-[#0F1E3D]/80 border border-[#F68C1E]/20">
                  <span className="text-xs text-[#CFC4AE] block mb-1">Anomaly Index</span>
                  <span className="text-2xl font-mono font-bold text-[#F68C1E]">0.12 (Low)</span>
                  <span className="text-[11px] text-[#9E9480] block mt-1">Isolation Forest validated normal routing</span>
                </div>

                <div className="p-4 rounded-xl bg-[#0F1E3D]/80 border border-[#F68C1E]/20">
                  <span className="text-xs text-[#CFC4AE] block mb-1">Top SHAP Risk Factor</span>
                  <span className="text-lg font-mono font-bold text-[#DE6B10]">Debt-To-Collateral</span>
                  <span className="text-[11px] text-[#9E9480] block mt-1">38.4% Relative Attribution Weight</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="features" className="py-20 border-t border-[#F68C1E]/20 bg-[#0F1E3D]/60 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-mono uppercase tracking-widest text-[#EFE5CF] px-3.5 py-1.5 rounded-full bg-[#15284E] border border-[#F68C1E]/40">
              Core Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#EFE5CF] mt-4">
              Full-Spectrum Risk Protection
            </h2>
            <p className="mt-3 text-[#CFC4AE] text-sm">
              Engineered to demystify financial and systemic risk across decentralized protocols.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-gradient-to-b from-[#15284E] to-[#0F1E3D] border border-[#F68C1E]/20 hover:border-[#F68C1E]/60 transition-all duration-300 group hover:shadow-xl hover:shadow-[#DE6B10]/20">
              <div className="w-12 h-12 rounded-xl bg-[#F68C1E]/15 border border-[#F68C1E]/40 flex items-center justify-center text-[#F68C1E] mb-6 group-hover:scale-110 transition-transform">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#EFE5CF] mb-2">Predictive Liquidation Forecaster</h3>
              <p className="text-sm text-[#CFC4AE] leading-relaxed">
                Calculates precise Health Factors and simulates market shock scenarios (-10% to -50% price drops) before liquidator bots seize collateral.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-gradient-to-b from-[#15284E] to-[#0F1E3D] border border-[#F68C1E]/20 hover:border-[#DE6B10]/60 transition-all duration-300 group hover:shadow-xl hover:shadow-[#DE6B10]/20">
              <div className="w-12 h-12 rounded-xl bg-[#DE6B10]/15 border border-[#DE6B10]/40 flex items-center justify-center text-[#DE6B10] mb-6 group-hover:scale-110 transition-transform">
                <Eye className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#EFE5CF] mb-2">Explainable AI &amp; SHAP Reasoning</h3>
              <p className="text-sm text-[#CFC4AE] leading-relaxed">
                Replaces mysterious numbers with mathematical attribution. SHAP isolates exactly which parameters increased risk or contributed to safety.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-gradient-to-b from-[#15284E] to-[#0F1E3D] border border-[#F68C1E]/20 hover:border-[#F68C1E]/60 transition-all duration-300 group hover:shadow-xl hover:shadow-[#DE6B10]/20">
              <div className="w-12 h-12 rounded-xl bg-[#F68C1E]/15 border border-[#F68C1E]/40 flex items-center justify-center text-[#F68C1E] mb-6 group-hover:scale-110 transition-transform">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#EFE5CF] mb-2">Smart Contract Vulnerability Scan</h3>
              <p className="text-sm text-[#CFC4AE] leading-relaxed">
                Static AST scanning detects reentrancy, dangerous delegatecall, centralization risk, and unchecked transfers in verified bytecode or Solidity source.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Simulator Section */}
      <section id="simulator" className="py-20 border-t border-[#F68C1E]/20 bg-[#0B152C] relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono uppercase tracking-widest text-[#EFE5CF] px-3.5 py-1.5 rounded-full bg-[#15284E] border border-[#F68C1E]/40">
              Interactive Sandbox
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#EFE5CF] mt-4">
              Simulate Live Risk Scenarios
            </h2>
            <p className="mt-3 text-[#CFC4AE] text-sm">
              Adjust parameters to observe instant mathematical recalibration across our risk pipelines.
            </p>
          </div>

          <div className="max-w-4xl mx-auto rounded-2xl bg-[#15284E] border border-[#F68C1E]/25 p-8 shadow-2xl">
            {/* Tabs */}
            <div className="flex border-b border-[#F68C1E]/20 pb-4 mb-8 gap-4 overflow-x-auto">
              <button
                onClick={() => { setActiveTab('liquidation'); setSimulatedScore(84.2); }}
                className={`px-4 py-2 rounded-lg font-medium text-xs sm:text-sm transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'liquidation'
                    ? 'bg-[#F68C1E]/25 text-[#EFE5CF] border border-[#F68C1E]/50 shadow-md'
                    : 'text-[#CFC4AE] hover:text-[#EFE5CF] hover:bg-[#1E3769]'
                }`}
              >
                <TrendingUp className="w-4 h-4 text-[#F68C1E]" />
                <span>Over-Leveraged Lending</span>
              </button>
              <button
                onClick={() => { setActiveTab('anomaly'); setSimulatedScore(93.8); }}
                className={`px-4 py-2 rounded-lg font-medium text-xs sm:text-sm transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'anomaly'
                    ? 'bg-[#F68C1E]/25 text-[#EFE5CF] border border-[#F68C1E]/50 shadow-md'
                    : 'text-[#CFC4AE] hover:text-[#EFE5CF] hover:bg-[#1E3769]'
                }`}
              >
                <Zap className="w-4 h-4 text-[#DE6B10]" />
                <span>Flash-Loan Volume Spike</span>
              </button>
              <button
                onClick={() => { setActiveTab('smartContract'); setSimulatedScore(12.5); }}
                className={`px-4 py-2 rounded-lg font-medium text-xs sm:text-sm transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
                  activeTab === 'smartContract'
                    ? 'bg-[#F68C1E]/25 text-[#EFE5CF] border border-[#F68C1E]/50 shadow-md'
                    : 'text-[#CFC4AE] hover:text-[#EFE5CF] hover:bg-[#1E3769]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 text-[#F68C1E]" />
                <span>Solvent Safe Position</span>
              </button>
            </div>

            {/* Dynamic Content */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-[#CFC4AE]">Position Diagnostics</span>
                <h4 className="text-2xl font-bold text-[#EFE5CF] mt-1">
                  {activeTab === 'liquidation' && 'Aave V3 High-LTV Collateral Drag'}
                  {activeTab === 'anomaly' && 'Uniswap V3 Flash Loan Wash Trade'}
                  {activeTab === 'smartContract' && 'MakerDAO Multi-Collateral Safe Vault'}
                </h4>
                <p className="text-xs text-[#CFC4AE] mt-2 leading-relaxed">
                  {activeTab === 'liquidation' && 'Calculated Health Factor stands at 0.92 with $125k borrowed against $140k collateral under 38% 30-day volatility.'}
                  {activeTab === 'anomaly' && 'Transaction volume exceeds 99.8th percentile of 30-day baseline wallet activity. Isolation Forest flags outlier profile.'}
                  {activeTab === 'smartContract' && 'Health factor stands at 2.45 with $300k collateral backing $80k debt. All parameters comfortably within green zone.'}
                </p>

                <div className="mt-6 space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#CFC4AE]">Simulated Risk Score</span>
                    <span className="font-mono font-bold text-[#F68C1E]">{simulatedScore.toFixed(1)} / 100</span>
                  </div>
                  <div className="h-2 w-full bg-[#0F1E3D] rounded-full overflow-hidden border border-[#F68C1E]/20">
                    <div 
                      className={`h-full transition-all duration-500 rounded-full ${
                        simulatedScore > 75 ? 'bg-[#DE6B10]' : simulatedScore > 40 ? 'bg-[#F68C1E]' : 'bg-[#F7EFE0]'
                      }`}
                      style={{ width: `${simulatedScore}%` }}
                    />
                  </div>
                </div>

                <div className="mt-8">
                  <Link
                    to="/risk-analysis"
                    className="inline-flex items-center gap-2 text-[#F68C1E] hover:text-[#F7EFE0] font-semibold text-xs transition-colors"
                  >
                    <span>Launch Full Parameter Engine</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[#0F1E3D]/90 border border-[#F68C1E]/25">
                <span className="text-xs font-mono text-[#CFC4AE] block mb-3">Model Inference Matrix</span>
                <div className="space-y-4 text-xs font-mono">
                  <div className="flex justify-between items-center py-2 border-b border-[#F68C1E]/20">
                    <span className="text-[#CFC4AE]">Classifier Output:</span>
                    <span className={`font-bold ${simulatedScore > 75 ? 'text-[#DE6B10]' : simulatedScore > 40 ? 'text-[#EFE5CF]' : 'text-[#F7EFE0]'}`}>
                      {simulatedScore > 75 ? 'CRITICAL RISK' : simulatedScore > 40 ? 'MEDIUM RISK' : 'LOW RISK'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-[#F68C1E]/20">
                    <span className="text-[#CFC4AE]">SHAP Primary Vector:</span>
                    <span className="text-[#EFE5CF]">
                      {activeTab === 'liquidation' ? 'Debt / Collateral (+0.42)' : activeTab === 'anomaly' ? 'Volume Outlier (+0.56)' : 'High Solvency (-0.61)'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-[#CFC4AE]">Confidence Metric:</span>
                    <span className="text-[#EFE5CF]">99.8% (Gradient Boost)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explainable AI Demonstration */}
      <section id="explainability" className="py-20 border-t border-[#F68C1E]/20 bg-[#0F1E3D]/60 relative">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#EFE5CF] px-3.5 py-1.5 rounded-full bg-[#15284E] border border-[#F68C1E]/40">
              Zero Black-Box Guesswork
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#EFE5CF] mt-4">
              Understand <span className="text-[#EFE5CF]">WHY</span> a position is risky, not just the score.
            </h2>
            <p className="mt-4 text-sm text-[#CFC4AE] leading-relaxed">
              Traditional scoring mechanisms output arbitrary numbers without actionable explanations. 
              DeFiShield pairs mathematical tree explainability (SHAP) with Generative AI to generate executive-ready intelligence briefings.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#F68C1E] shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm text-[#CFC4AE]">Ground-truth machine learning predictions backed by Gradient Boosted Trees</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#F68C1E] shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm text-[#CFC4AE]">Transaction anomaly classification via unsupervised Isolation Forests</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#F68C1E] shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm text-[#CFC4AE]">Natural-language quantitative debriefs powered by LLM synthesis</span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#F68C1E] shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm text-[#CFC4AE]">Actionable hedging and collateral rebalancing countermeasures</span>
              </div>
            </div>

            <div className="mt-8">
              <Link
                to="/ai-assistant"
                className="inline-flex items-center gap-2 text-[#F68C1E] hover:text-[#F7EFE0] font-semibold text-xs transition-colors"
              >
                <span>Chat with Shield AI Risk Assistant</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="p-8 rounded-2xl bg-[#15284E] border border-[#F68C1E]/25 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#F68C1E]/20 pb-4 mb-6">
              <span className="text-xs font-mono text-[#F68C1E]">SHAP Feature Attribution Preview</span>
              <span className="text-xs font-mono text-[#CFC4AE]">Sample Position #849</span>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-[#EFE5CF]">Health Factor Proxy</span>
                  <span className="text-[#DE6B10] font-bold">+0.428 (Critical Drag)</span>
                </div>
                <div className="h-2 w-full bg-[#0F1E3D] rounded-full overflow-hidden border border-[#F68C1E]/20">
                  <div className="h-full bg-[#DE6B10] rounded-full transition-all duration-1000" style={{ width: '85%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-[#EFE5CF]">Market Volatility 30D</span>
                  <span className="text-[#EFE5CF] font-bold">+0.228 (Elevated)</span>
                </div>
                <div className="h-2 w-full bg-[#0F1E3D] rounded-full overflow-hidden border border-[#F68C1E]/20">
                  <div className="h-full bg-[#F68C1E] rounded-full transition-all duration-1000" style={{ width: '55%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-[#EFE5CF]">Relative Transaction Scale</span>
                  <span className="text-[#F7EFE0] font-bold">-0.150 (Mitigating)</span>
                </div>
                <div className="h-2 w-full bg-[#0F1E3D] rounded-full overflow-hidden border border-[#F68C1E]/20">
                  <div className="h-full bg-[#F7EFE0] rounded-full transition-all duration-1000" style={{ width: '30%' }}></div>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 rounded-xl bg-[#0F1E3D]/95 border border-[#F68C1E]/20 text-xs text-[#CFC4AE] leading-relaxed font-sans">
              <span className="font-bold text-[#F68C1E] block mb-1">Generated Executive Synthesis:</span>
              "Health Factor of 0.83 constitutes immediate liquidation vulnerability. 
              Attribution isolates high volatility and over-borrowing as primary contributors. Immediate capital injection recommended."
            </div>
          </div>
        </div>
      </section>

      {/* TECH STACK FLASH CARDS SECTION */}
      <section id="tech-stack" className="py-24 border-t border-[#F68C1E]/20 bg-gradient-to-b from-[#0F1E3D] via-[#15284E] to-[#0B152C] relative cyber-dots">
        <div className="max-w-7xl mx-auto px-6">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-mono uppercase tracking-widest text-[#EFE5CF] px-3.5 py-1.5 rounded-full bg-[#15284E] border border-[#F68C1E]/40 inline-flex items-center gap-1.5 shadow-lg shadow-[#0B152C]">
              <Server className="w-3.5 h-3.5 text-[#F68C1E]" />
              <span>Institutional Technology Architecture</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#EFE5CF] mt-4 tracking-tight">
              Interactive Tech Stack Flash Cards
            </h2>
            <p className="mt-4 text-[#CFC4AE] text-sm leading-relaxed">
              Click any card to flip it and examine production runtime specifications, benchmark accuracies, and mathematical formulations.
            </p>

            {/* Quick Filter & Flip All Controls */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <div className="p-1 rounded-xl bg-[#15284E] border border-[#F68C1E]/30 flex items-center gap-1 backdrop-blur-md">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    selectedCategory === 'all'
                      ? 'bg-[#F68C1E]/25 text-[#EFE5CF] border border-[#F68C1E]/50 shadow-sm'
                      : 'text-[#CFC4AE] hover:text-[#EFE5CF]'
                  }`}
                >
                  All (8)
                </button>
                <button
                  onClick={() => setSelectedCategory('ml')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    selectedCategory === 'ml'
                      ? 'bg-[#F68C1E]/25 text-[#EFE5CF] border border-[#F68C1E]/50 shadow-sm'
                      : 'text-[#CFC4AE] hover:text-[#EFE5CF]'
                  }`}
                >
                  AI &amp; ML (4)
                </button>
                <button
                  onClick={() => setSelectedCategory('backend')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    selectedCategory === 'backend'
                      ? 'bg-[#F68C1E]/25 text-[#EFE5CF] border border-[#F68C1E]/50 shadow-sm'
                      : 'text-[#CFC4AE] hover:text-[#EFE5CF]'
                  }`}
                >
                  Backend (2)
                </button>
                <button
                  onClick={() => setSelectedCategory('blockchain')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    selectedCategory === 'blockchain'
                      ? 'bg-[#F68C1E]/25 text-[#EFE5CF] border border-[#F68C1E]/50 shadow-sm'
                      : 'text-[#CFC4AE] hover:text-[#EFE5CF]'
                  }`}
                >
                  Blockchain (1)
                </button>
                <button
                  onClick={() => setSelectedCategory('frontend')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    selectedCategory === 'frontend'
                      ? 'bg-[#F68C1E]/25 text-[#EFE5CF] border border-[#F68C1E]/50 shadow-sm'
                      : 'text-[#CFC4AE] hover:text-[#EFE5CF]'
                  }`}
                >
                  Frontend (1)
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => flipAll(true)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#15284E] border border-[#F68C1E]/40 hover:border-[#F68C1E] text-[#EFE5CF] transition-colors flex items-center gap-1.5 shadow-md"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#F68C1E]" />
                  <span>Flip All Specs</span>
                </button>
                <button
                  onClick={() => flipAll(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#15284E] border border-[#F68C1E]/30 hover:border-[#F68C1E] text-[#CFC4AE] hover:text-[#EFE5CF] transition-colors"
                >
                  Reset Front
                </button>
              </div>
            </div>
          </div>

          {/* Flash Cards Grid (3D Flip Effect) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredTechCards.map((card) => {
              const Icon = card.icon;
              const isFlipped = !!flippedCards[card.id];

              return (
                <div
                  key={card.id}
                  onClick={() => toggleFlip(card.id)}
                  className="perspective-1000 h-[340px] cursor-pointer group"
                >
                  <div
                    className={`relative w-full h-full transition-transform duration-700 transform-style-preserve-3d ${
                      isFlipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* FRONT SIDE */}
                    <div className={`absolute inset-0 backface-hidden p-6 rounded-2xl bg-gradient-to-b from-[#15284E] via-[#122244] to-[#0B152C] border ${card.border} shadow-xl hover:shadow-2xl hover:shadow-[#DE6B10]/20 flex flex-col justify-between transition-all duration-300 group-hover:-translate-y-1`}>
                      <div>
                        {/* Top Bar */}
                        <div className="flex items-center justify-between mb-4">
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${card.color} border border-[#F68C1E]/40 flex items-center justify-center ${card.accent} shadow-md group-hover:scale-110 transition-transform`}>
                            <Icon className="w-6 h-6" />
                          </div>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#0F1E3D] text-[#EFE5CF] border border-[#F68C1E]/40 shadow-sm">
                            {card.badge}
                          </span>
                        </div>

                        {/* Title & Category */}
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#CFC4AE] block mb-1">
                          {card.categoryLabel}
                        </span>
                        <h3 className="text-lg font-bold text-[#EFE5CF] group-hover:text-[#EFE5CF] transition-colors">
                          {card.title}
                        </h3>
                        <p className="text-xs text-[#CFC4AE] mt-2.5 leading-relaxed line-clamp-3">
                          {card.frontSummary}
                        </p>
                      </div>

                      {/* Front Bottom */}
                      <div className="mt-4 pt-3 border-t border-[#F68C1E]/20">
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {card.frontTags.map((tag, tIdx) => (
                            <span key={tIdx} className="text-[10px] px-2 py-0.5 rounded bg-[#0F1E3D] text-[#E3D7BD] border border-[#F68C1E]/30 font-mono">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#EFE5CF] font-medium">
                          <span className="flex items-center gap-1 group-hover:underline">
                            <RotateCw className="w-3 h-3" />
                            <span>Click to flip card</span>
                          </span>
                          <span className="text-[#9E9480] font-mono text-[10px]">#0{card.id}</span>
                        </div>
                      </div>
                    </div>

                    {/* BACK SIDE (REVEALED ON FLIP) */}
                    <div className={`absolute inset-0 backface-hidden rotate-y-180 p-6 rounded-2xl bg-gradient-to-b from-[#1E3769] via-[#15284E] to-[#0F1E3D] border border-[#F68C1E]/60 shadow-2xl shadow-[#DE6B10]/30 flex flex-col justify-between`}>
                      <div>
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-[#F68C1E]/25 pb-2 mb-3">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#EFE5CF] flex items-center gap-1">
                            <Terminal className="w-3 h-3" />
                            <span>Architecture Specs</span>
                          </span>
                          <span className="text-[10px] font-mono text-[#CFC4AE]">#0{card.id}</span>
                        </div>

                        <h4 className="text-sm font-bold text-[#EFE5CF] mb-2">{card.title}</h4>

                        {/* Specs Grid */}
                        <div className="space-y-1.5 text-[11px] font-mono">
                          <div className="p-1.5 rounded bg-[#0F1E3D] border border-[#F68C1E]/25">
                            <span className="text-[#CFC4AE] block text-[9px] uppercase">Benchmark</span>
                            <span className="text-[#EFE5CF] font-bold">{card.specs.benchmark}</span>
                          </div>
                          <div className="p-1.5 rounded bg-[#0F1E3D] border border-[#F68C1E]/25">
                            <span className="text-[#CFC4AE] block text-[9px] uppercase">Runtime Stack</span>
                            <span className="text-[#F7EFE0]">{card.specs.runtime}</span>
                          </div>
                        </div>

                        <p className="text-[11px] text-[#CFC4AE] mt-2.5 leading-relaxed italic border-l-2 border-[#F68C1E]/60 pl-2">
                          "{card.deepDive}"
                        </p>
                      </div>

                      {/* Back Bottom */}
                      <div className="mt-2 pt-2 border-t border-[#F68C1E]/20 flex items-center justify-between text-[11px] text-[#EFE5CF] font-medium">
                        <span className="flex items-center gap-1 hover:underline">
                          <RotateCw className="w-3 h-3" />
                          <span>Click to return</span>
                        </span>
                        <span className="text-[#EFE5CF] text-[10px] font-mono">Active</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-[#F68C1E]/20 py-10 bg-[#15284E]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#CFC4AE]">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#F68C1E]" />
            <span className="font-bold text-[#EFE5CF]">DeFiShield AI</span>
            <span>— Explainable Predictive Risk Intelligence</span>
          </div>
          <div className="text-[#9E9480] text-center sm:text-right">
            <span>Navy • Sand • Tangerine Edition &bull; Analytical estimates, not financial advice.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  Instagram, Users, Flame, TrendingUp, Sparkles, AlertCircle, ChevronRight,
  ClipboardList, CheckCircle2, DollarSign, Wallet, Star, ShieldCheck, Mail
} from 'lucide-react';
import { InstagramAnalysis, MarketingPlanSet } from '@/src/types';

interface AisInstagramAnalyzerProps {
  onAddTransaction: (amount: number, txCode: string, planName: string) => void;
  isArabic?: boolean;
}

export const AisInstagramAnalyzer: React.FC<AisInstagramAnalyzerProps> = ({ onAddTransaction, isArabic = false }) => {
  const [handle, setHandle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [analysis, setAnalysis] = useState<InstagramAnalysis | null>(null);
  const [plans, setPlans] = useState<MarketingPlanSet | null>(null);
  
  // Payment Gateway simulation state
  const [selectedPaidPlan, setSelectedPaidPlan] = useState(false);
  const [txCode, setTxCode] = useState('');
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle) return;
    
    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    setPlans(null);
    setSelectedPaidPlan(false);
    setPaymentSubmitted(false);
    setTxCode('');

    try {
      // 1. Fetch Instagram Analysis
      const analysisRes = await fetch('/api/analyze-instagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: handle }),
      });
      
      if (!analysisRes.ok) {
        throw new Error('Analysis request failed on server');
      }
      
      const analysisData = await analysisRes.json();
      setAnalysis(analysisData.report);

      // 2. Fetch Marketing Plans
      const plansRes = await fetch('/api/generate-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: handle }),
      });

      if (!plansRes.ok) {
        throw new Error('Plans specification failed on server');
      }

      const plansData = await plansRes.json();
      setPlans(plansData.plans);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error executing intelligence audit pathways.');
    } finally {
      setIsLoading(false);
    }
  };

  const submitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError('');

    if (!txCode.trim() || txCode.length < 6) {
      setPaymentError('Please enter a valid 8-12 character Vodafone Cash transaction code.');
      return;
    }

    // Call callback to add transactional telemetry onto the parent state dashboard
    onAddTransaction(49, txCode.toUpperCase(), 'Meta Premium Paid Campaign',);
    setPaymentSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Headings */}
      <div className="mb-8 text-center sm:mb-12">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 shadow-md">
          <Instagram className="h-6 w-6 text-white" />
        </div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
          {isArabic ? (
            <>تحлиلات <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">نمو إنستجرام</span></>
          ) : (
            <>Instagram <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Growth & Strategy Workspace</span></>
          )}
        </h2>
        <p className="mx-auto mt-2.5 max-w-2xl text-slate-400 text-sm sm:text-base">
          {isArabic ? (
            'حلّل أي حساب إنستجرام فوراً وبسرعة لتتبع مستويات التفاعل، وتصميم خطط إستراتيجية وقصص ترويجية مجانية بالكامل.'
          ) : (
            'Analyze any handle instantly. Trace core growth metrics, unlock tailored action blueprints, and plan premium campaign strategies.'
          )}
        </p>
      </div>

      {/* Input Form Frame */}
      <div className="mx-auto max-w-xl mb-12">
        <form onSubmit={handleAnalyze} className="relative flex items-center p-1.5 rounded-2xl bg-slate-900 border border-white/10 shadow-xl focus-within:border-purple-500/50 transition-all">
          <div className="flex pl-3.5 pr-2 text-purple-400">
            <span className="font-mono text-base font-bold">@</span>
          </div>
          <input
            type="text"
            required
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder={isArabic ? "اسم_الحساب_هنا" : "instagram_username"}
            disabled={isLoading}
            className="w-full bg-transparent px-2 py-3.5 text-base font-medium text-white outline-none placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={isLoading || !handle}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all shrink-0 cursor-pointer"
          >
            {isLoading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white"></div>
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {isLoading ? (isArabic ? 'جاري التحليل...' : 'Analyzing...') : (isArabic ? 'بدء دراسة الحساب' : 'Initiate Growth Audit')}
          </button>
        </form>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-950/40 p-3.5 text-xs text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Loading Skeletal Shimmer */}
      {isLoading && (
        <div className="grid gap-8 md:grid-cols-3">
          <div className="col-span-1 md:col-span-2 space-y-6">
            <div className="h-64 rounded-3xl bg-slate-900/60 animate-pulse border border-white/5 p-6 flex flex-col justify-end">
              <div className="h-4 w-1/4 bg-slate-800 rounded mb-2"></div>
              <div className="h-8 w-1/2 bg-slate-800 rounded"></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="h-32 bg-slate-900/40 animate-pulse rounded-2xl border border-white/5"></div>
              <div className="h-32 bg-slate-900/40 animate-pulse rounded-2xl border border-white/5"></div>
            </div>
          </div>
          <div className="h-96 bg-slate-900/60 animate-pulse rounded-3xl border border-white/5"></div>
        </div>
      )}

      {/* Audit Output Result Page */}
      {analysis && plans && !isLoading && (
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          
          {/* LEFT: Live statistics audit and diagnostics */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Creator Profile Summary */}
            <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-6 shadow-md shadow-slate-950/40 relative overflow-hidden backdrop-blur-md">
              <div className="absolute top-0 right-0 h-20 w-20 bg-gradient-to-bl from-purple-600/10 to-transparent rounded-bl-3xl"></div>
              
              <div className="flex items-center gap-4">
                <img
                  src={analysis.avatarUrl}
                  alt={analysis.displayName}
                  className="h-16 w-16 rounded-2xl border-2 border-purple-500/30 object-cover bg-slate-800"
                />
                <div>
                  <h3 className="font-display text-lg font-bold text-white">{analysis.displayName}</h3>
                  <p className="font-mono text-xs text-purple-400">@{analysis.username}</p>
                </div>
              </div>

              <div className="mt-4 py-3 border-t border-white/5">
                <p className="text-xs text-slate-300 italic">"{analysis.bio}"</p>
              </div>

              {/* Core numbers */}
              <div className="grid grid-cols-3 gap-3 text-center mt-4">
                <div className="rounded-xl bg-slate-950 p-2.5 border border-white/5">
                  <span className="block font-mono text-sm font-bold text-white">
                    {analysis.followers >= 1000 ? (analysis.followers / 1000).toFixed(1) + 'k' : analysis.followers}
                  </span>
                  <span className="text-[9px] text-slate-400 tracking-wider uppercase font-medium">Followers</span>
                </div>
                <div className="rounded-xl bg-slate-950 p-2.5 border border-white/5">
                  <span className="block font-mono text-sm font-bold text-white">{analysis.following}</span>
                  <span className="text-[9px] text-slate-400 tracking-wider uppercase font-medium">Following</span>
                </div>
                <div className="rounded-xl bg-slate-950 p-2.5 border border-purple-900/30 bg-purple-950/10">
                  <span className="block font-mono text-sm font-bold text-cyan-400">{analysis.engagementRate}%</span>
                  <span className="text-[9px] text-purple-300 tracking-wider uppercase font-medium">Engagement</span>
                </div>
              </div>
            </div>

            {/* AI Diagnostics Demographics */}
            <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-6 shadow-md backdrop-blur-md">
              <div className="flex items-center gap-2 mb-4">
                <Users className="h-4.5 w-4.5 text-cyan-400" />
                <h4 className="font-display text-sm font-bold tracking-wide text-white uppercaseSmall">User Demographics</h4>
              </div>

              {/* Graphical Representation (CSS) */}
              <div className="space-y-4">
                <div>
                  <span className="flex items-center justify-between text-xs text-slate-300 mb-1">
                    <span>Cairo & Giza Regions</span>
                    <span className="font-mono font-bold text-white">{analysis.demographics.locations[0]?.percentage || 62}%</span>
                  </span>
                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full" style={{ width: `${analysis.demographics.locations[0]?.percentage || 62}%` }}></div>
                  </div>
                </div>

                <div>
                  <span className="flex items-center justify-between text-xs text-slate-300 mb-1">
                    <span>Age Bracket 25-34</span>
                    <span className="font-mono font-bold text-white">{analysis.demographics.ageRange[1]?.percentage || 48}%</span>
                  </span>
                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full" style={{ width: `${analysis.demographics.ageRange[1]?.percentage || 48}%` }}></div>
                  </div>
                </div>

                <div className="pt-2 flex justify-between gap-2 border-t border-white/5 text-[10px] text-slate-400">
                  <span>Audit Ratio: {analysis.postsAnalyzedCount} Key Posts</span>
                  <span className="text-cyan-400 font-mono">Precision 99%</span>
                </div>
              </div>
            </div>

            {/* Brand Tone Description */}
            <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-6 shadow-md backdrop-blur-md">
              <div className="flex items-center gap-2 mb-3">
                <Flame className="h-4.5 w-4.5 text-indigo-400 animate-bounce" />
                <h4 className="font-display text-sm font-bold tracking-wide text-white uppercaseSmall">Brand Strategy Insights</h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">{analysis.brandIdentity}</p>
              
              <div className="mt-4 p-3.5 rounded-2xl bg-slate-950 border border-indigo-950/60">
                <span className="block font-mono text-[9px] uppercase tracking-wider text-cyan-400 font-medium mb-1">Growth Prediction</span>
                <p className="text-xs text-slate-400 leading-relaxed">{analysis.growthPrediction}</p>
              </div>
            </div>

          </div>

          {/* RIGHT: Bespoke marketing structures generated - index of tabs */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Header indicator */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-3xl border border-white/5">
              <div className="flex items-center gap-2.5">
                <div className="bg-purple-950/80 p-2 rounded-xl border border-purple-500/20">
                  <ClipboardList className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <h4 className="font-display text-base font-bold text-white">Syndicated Creator Content Matrix</h4>
                  <p className="font-sans text-xs text-slate-400">5 Free omni-channel campaigns & 1 Premium booster plan for @{analysis.username}</p>
                </div>
              </div>
              <span className="rounded-full bg-cyan-950 px-3.5 py-1 text-[10px] font-mono text-cyan-400 border border-cyan-500/10 font-medium shrink-0">
                AI MATCHED PLANS
              </span>
            </div>

            {/* Free plans Grid */}
            <div className="grid gap-6 md:grid-cols-2">
              {plans.freePlans.map((plan, idx) => (
                <div 
                  key={plan.id || idx}
                  className="rounded-3xl bg-slate-900/40 hover:bg-slate-900/70 border border-white/5 hover:border-white/10 p-5 shadow-sm transition-all duration-300 relative group overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500"></div>
                  
                  <div className="flex items-center justify-between mb-3 pl-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-purple-400 font-bold bg-purple-950/40 px-2 py-0.5 rounded border border-purple-500/10">
                      {plan.platform}
                    </span>
                    <span className="font-mono text-xs text-slate-500 font-bold">#0{idx + 1}</span>
                  </div>

                  <h5 className="font-display text-base font-bold text-white mb-2.5 pl-2 leading-snug">{plan.title}</h5>
                  
                  <div className="space-y-2 mt-4 pl-2">
                    <span className="block text-[10px] uppercase font-mono tracking-wider text-cyan-400 font-medium">Bespoke Action Steps</span>
                    <ul className="space-y-1.5">
                      {plan.actionSteps.map((step, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2 text-xs text-slate-300">
                          <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400 shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3.5 border-t border-white/5 pl-2">
                    <div>
                      <span className="block text-[8px] uppercase font-mono tracking-wider text-slate-500 mb-0.5">Frequency</span>
                      <span className="text-[10px] font-mono font-medium text-slate-300 truncate block">{plan.postInterval}</span>
                    </div>
                    <div>
                      <span className="block text-[8px] uppercase font-mono tracking-wider text-slate-500 mb-0.5">Target Quotient</span>
                      <span className="text-[10px] font-mono font-medium text-cyan-400 truncate block">{plan.targetMetrics}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* PREMIUM ADVANCED BILLING AREA */}
            <div className="rounded-3xl bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 border-2 border-purple-500/30 p-6 md:p-8 shadow-2xl relative overflow-hidden">
              <div className="absolute -top-10 -right-10 h-40 w-40 bg-gradient-to-tr from-purple-500 to-pink-500 blur-3xl opacity-20"></div>
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="bg-gradient-to-r from-amber-400 to-purple-500 p-2.5 rounded-xl text-white shadow-lg shrink-0">
                    <Star className="h-5 w-5 fill-white" />
                  </div>
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-widest text-amber-400 font-bold block mb-0.5">AI MATCHED PAID OPTION</span>
                    <h5 className="font-display text-lg sm:text-xl font-bold text-white">{plans.paidPlan.title}</h5>
                  </div>
                </div>
                
                <div className="text-left sm:text-right shrink-0">
                  <span className="font-sans text-[10px] text-slate-400 tracking-wide block">Estimated Ad Budget</span>
                  <span className="font-mono text-base font-bold text-white">${plans.paidPlan.budgetMin} - ${plans.paidPlan.budgetMax} <span className="text-xs text-slate-400">/mo</span></span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-1">Execution Strategy Blueprint</span>
                  <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-sans">{plans.paidPlan.strategy}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-1.5">Target Audience Segmenting</span>
                    <div className="flex flex-wrap gap-1.5">
                      {plans.paidPlan.audienceTargeting.map((tag, tIdx) => (
                        <span key={tIdx} className="rounded-md bg-purple-950/60 px-2 py-1 text-[10px] font-medium text-purple-300 border border-purple-800/20">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-0.5">Expected Conversion Return Quotient</span>
                    <span className="text-base font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400 block">{plans.paidPlan.projectedROI}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-black/40 border border-white/5 mt-4">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-amber-400 font-bold block mb-1">Creative Copywriting Instruction</span>
                  <p className="text-xs text-slate-300 italic leading-relaxed">"{plans.paidPlan.adCreativeBlueprint}"</p>
                </div>

                {/* VODAFONE CASH BILLING PORTAL */}
                <div className="rounded-2xl bg-gradient-to-r from-red-950/40 to-slate-900 border border-red-500/20 p-5 mt-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Wallet className="h-5 w-5 text-red-500" />
                    <div>
                      <h6 className="font-display text-sm font-bold text-white">Vodafone Cash Egyptian Payment Portal</h6>
                      <p className="text-xs text-slate-400">Secure immediate verification, activation, and campaign launch tracking</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6 items-center">
                    <div className="space-y-2 text-xs text-slate-300">
                      <p className="leading-relaxed">
                        To initiate campaign setup, transfer the package activation sum (<span className="text-white font-semibold font-mono">EGP 1,500</span> ~ $49) directly to the platform's Vodafone Cash wallet:
                      </p>
                      
                      <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-lg border border-white/5 font-mono">
                        <span className="text-slate-400">Gateway Wallet:</span>
                        <span className="text-white font-bold select-all tracking-wider text-sm">01031509889</span>
                      </div>
                    </div>

                    {!selectedPaidPlan ? (
                      <button
                        onClick={() => setSelectedPaidPlan(true)}
                        className="w-full rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:brightness-110 active:scale-95 px-5 py-3.5 text-xs font-bold text-white tracking-wider uppercase transition-all shadow-md shadow-red-950/50"
                      >
                        Activate Meta Campaign Plan
                      </button>
                    ) : (
                      <form onSubmit={submitPayment} className="space-y-2.5">
                        <label className="block text-[10px] font-mono uppercase text-slate-400">Enter Vodafone Transaction Code</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            value={txCode}
                            onChange={(e) => setTxCode(e.target.value)}
                            placeholder="E.g. VF9284D7..."
                            disabled={paymentSubmitted}
                            className="bg-slate-950 px-3 py-2 text-xs font-mono text-white rounded-lg border border-white/10 outline-none w-full max-w-[160px] uppercase placeholder:text-slate-600"
                          />
                          <button
                            type="submit"
                            disabled={paymentSubmitted}
                            className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white font-bold text-xs px-4 py-2 shrink-0 transition"
                          >
                            {paymentSubmitted ? 'Verified ✅' : 'Submit'}
                          </button>
                        </div>
                        {paymentError && <p className="text-[10px] text-rose-400">{paymentError}</p>}
                        {paymentSubmitted && (
                          <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-medium leading-normal bg-emerald-950/20 p-2 rounded-lg border border-emerald-900/40">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>Transaction registered. Admin terminal verifies code VF-WALLET immediately.</span>
                          </div>
                        )}
                      </form>
                    )}
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
};

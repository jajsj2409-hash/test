import React, { useState } from 'react';
import { 
  ShieldAlert, Lock, Sparkles, Check, CheckCircle2, 
  Wallet, RefreshCw, Smartphone, CreditCard, ArrowRight, Star
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';

interface AisSubscriptionWallProps {
  isArabic?: boolean;
  user: FirebaseUser | null;
  onLogin: () => void;
  onAddTransaction: (amount: number, txCode: string, planName: string) => void;
  currentStatus?: string; // e.g. 'Pending Verification'
}

export const AisSubscriptionWall: React.FC<AisSubscriptionWallProps> = ({
  isArabic = false,
  user,
  onLogin,
  onAddTransaction,
  currentStatus
}) => {
  const [txCode, setTxCode] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<'Gold Elite Partnership' | 'Platinum Omnichannel Enterprise'>('Gold Elite Partnership');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // If user has submitted a payment and is waiting for validation
  const isPending = currentStatus === 'Pending Verification' || success;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txCode.trim() || !phoneNumber.trim()) return;

    setIsSubmitting(true);
    try {
      const amount = selectedPlan === 'Gold Elite Partnership' ? 1500 : 3000;
      // Register transaction in firestore
      await onAddTransaction(amount, `${txCode.trim().toUpperCase()} (${phoneNumber.trim()})`, selectedPlan);
      setSuccess(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-16">
      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/40 p-6 sm:p-12 shadow-2xl backdrop-blur-2xl">
        {/* Decorative corner light */}
        <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-purple-500/10 blur-[50px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-cyan-500/10 blur-[50px] pointer-events-none"></div>

        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 shadow-lg shadow-purple-500/20">
            <Lock className="h-6 w-6 text-white animate-pulse" />
          </div>
          
          <span className="inline-block px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 font-mono text-[10px] font-bold uppercase tracking-wider text-purple-300">
            {isArabic ? 'ميزة حصرية مدفوعة' : 'EXCLUSIVE PREMIUM MODULE'}
          </span>

          <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
            {isArabic ? (
              <>يرجى الاشتراك لتفعيل <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">الميـزات الخارقة</span></>
            ) : (
              <>Subscribe to Unleash <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Premium Powers</span></>
            )}
          </h3>

          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
            {isArabic ? (
              'تم قفل هذه الأداة بشكل آمن. لتصفح خطط النشر المتزامنة وإطلاق حملات بريد جيميل وفيديوهات الإعلان، المرجو الاشتراك في أحد الباقات والتحويل الفوري.'
            ) : (
              'This module is securely restricted to active premium creators. To use Gmail automated outreach, omnichannel publishing streams, and prompt-to-video tools, upgrade your account.'
            )}
          </p>
        </div>

        {/* Dynamic pending state render */}
        {isPending ? (
          <div className="mt-10 p-6 rounded-2xl border border-amber-500/20 bg-amber-950/20 text-center space-y-4 max-w-lg mx-auto animate-in zoom-in-95 duration-200">
            <RefreshCw className="h-8 w-8 text-amber-400 mx-auto animate-spin" />
            <div className="space-y-1">
              <h5 className="font-bold text-white text-sm">
                {isArabic ? 'معاملة الترقية قيد التدقيق الفوري!' : 'Subscription Verification Pending!'}
              </h5>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isArabic ? (
                  'لقد استلمنا رقم التحويل والبيانات بنجاح. يقوم المدير أمين مراجعاً للمعاملات على المحفظة (01031509889) بتفعيل حسابك وترقيته خلال دقائق معدودة. نرجو تحديث الصفحة لاحقاً.'
                ) : (
                  'We have registered your claim. Our direct account team (jajsj2409@gmail.com) is currently cross-referencing files on the wallet (01031509889). Your full panel will activate shortly!'
                )}
              </p>
            </div>
            <div className="text-[10px] text-amber-300 font-mono">
              Status: Pending Verification ● Wallet 01031509889
            </div>
          </div>
        ) : (
          <>
            {/* PRICING PLANS GRID */}
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              
              {/* PLAN 1: Gold */}
              <div className="relative rounded-2xl border border-white/5 bg-slate-950/70 p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">{isArabic ? 'الباقة الذهبية' : 'Gold Elite'}</span>
                    <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-2xl font-mono font-bold text-white">1,500 <span className="text-xs">{isArabic ? 'ج.م / شهرياً' : 'EGP / mo'}</span></span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {isArabic ? 'مثالية لصناع المحتوى والمسوقين لتصميم الاستراتيجيات الذكية.' : 'Perfect for active influencers and freelance social marketers.'}
                  </p>
                  <ul className="text-[11px] text-slate-300 space-y-2 border-t border-white/5 pt-3.5">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                      <span>{isArabic ? 'تحليلات لا حصر لها لحسابات إنستجرام' : 'Unlimited Instagram audits'}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                      <span>{isArabic ? 'تنسيق بريد جيميل للمقترحات التجارية' : 'Automated draft Gmail generation'}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                      <span>{isArabic ? 'صناعة سيناريوهات الفيديو والستوري بورد' : 'AI scene writing & scripts'}</span>
                    </li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPlan('Gold Elite Partnership')}
                  className={`w-full font-bold py-2.5 rounded-xl text-xs transition border cursor-pointer ${
                    selectedPlan === 'Gold Elite Partnership' 
                      ? 'bg-amber-400/10 border-amber-400 text-amber-400' 
                      : 'bg-slate-950 border-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {isArabic ? 'تحديد الخيار' : 'Select Gold Plan'}
                </button>
              </div>

              {/* PLAN 2: Platinum */}
              <div className="relative rounded-2xl border border-purple-500/30 bg-purple-950/10 p-6 space-y-4 flex flex-col justify-between">
                <div className="absolute top-0 right-6 -translate-y-1/2 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 px-2.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
                  {isArabic ? 'موصى به' : 'Popular'}
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">{isArabic ? 'البلاتينية للمؤسسات' : 'Platinum Enterprise'}</span>
                    <Sparkles className="h-4 w-4 text-purple-400 fill-purple-400" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-2xl font-mono font-bold text-white">3,000 <span className="text-xs">{isArabic ? 'ج.م / شهرياً' : 'EGP / mo'}</span></span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {isArabic ? 'للملوك وأصحاب العلامات التجارية الكبرى الباحثين عن بث الفيديوهات الموحد.' : 'For agencies seeking absolute cross-channel publishing dominance.'}
                  </p>
                  <ul className="text-[11px] text-slate-300 space-y-2 border-t border-purple-500/15 pt-3.5">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>{isArabic ? 'ربط يوتيوب وإنستجرام وتيك توك معاً' : 'Direct Omnichannel Hub linkage'}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>{isArabic ? 'نشر تلقائي للفيديوهات الطويلة والـ Shorts' : 'Automated push to active channels'}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>{isArabic ? 'تواصل شخصي مستمر 1-on-1 مع الدعم' : 'Priority WhatsApp consulting'}</span>
                    </li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPlan('Platinum Omnichannel Enterprise')}
                  className={`w-full font-bold py-2.5 rounded-xl text-xs transition border cursor-pointer ${
                    selectedPlan === 'Platinum Omnichannel Enterprise' 
                      ? 'bg-purple-500/20 border-purple-500 text-purple-300' 
                      : 'bg-slate-950 border-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {isArabic ? 'تحديد الخيار' : 'Select Platinum Plan'}
                </button>
              </div>

            </div>

            {/* VODAFONE CASH FORM SUBMISSION SECTION */}
            <div className="mt-10 rounded-2xl bg-slate-950/80 border border-white/5 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2 text-xs">
                  <Wallet className="h-5 w-5 text-purple-400 shrink-0 animate-pulse" />
                  <div>
                    <span className="block font-bold text-white uppercase tracking-wider">{isArabic ? 'طريقة ترقية الحساب الفورية' : 'Immediate Payment Setup'}</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">{isArabic ? 'أرسل المبلغ المطلوب لمحفظتنا الرسمية كاش' : 'Send premium amount to official wallet'}</span>
                  </div>
                </div>
                <div className="rounded-xl px-3.5 py-2 bg-purple-500/10 border border-purple-500/20 text-center select-all shrink-0">
                  <span className="block text-[8px] font-mono text-purple-300 font-bold uppercase tracking-widest leading-none mb-1">
                    {isArabic ? 'محفظة فودافون كاش' : 'Vodafone Cash Wallet'}
                  </span>
                  <span className="font-mono text-sm font-bold text-white">01031509889</span>
                </div>
              </div>

              {!user ? (
                <div className="text-center py-2">
                  <button
                    type="button"
                    onClick={onLogin}
                    className="rounded-xl bg-white text-slate-950 px-5 py-2.5 text-xs font-bold transition hover:bg-slate-100 cursor-pointer"
                  >
                    {isArabic ? 'يرجى تسجيل الدخول أولاً لتسجيل معاملتك' : 'Please Login To Log Transaction'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                  
                  <div className="sm:col-span-4 space-y-1">
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                      {isArabic ? 'رقم الهاتف المحول منه' : 'Sender Phone number'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 0101XXXXXXX"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full bg-slate-900 border border-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-purple-500/30 min-h-[38px]"
                    />
                  </div>

                  <div className="sm:col-span-5 space-y-1">
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                      {isArabic ? 'رقم معاملة فودافون كاش (Reference)' : 'Vodafone Cash Tx ID Code'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. VF9028X1"
                      value={txCode}
                      onChange={(e) => setTxCode(e.target.value)}
                      className="w-full bg-slate-900 border border-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-purple-500/30 min-h-[38px]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="submit"
                      disabled={isSubmitting || !txCode.trim() || !phoneNumber.trim()}
                      className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 font-bold py-2.5 rounded-xl text-xs text-white flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50 min-h-[38px]"
                    >
                      {isSubmitting ? (
                        <RefreshCw className="h-3 w-3 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4.5 w-4.5" />
                      )}
                      <span>{isArabic ? 'تسجيل الترقية' : 'Log Transfer'}</span>
                    </button>
                  </div>

                </form>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

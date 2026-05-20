import { useState, useEffect } from 'react';
import { 
  Sparkles, Instagram, Mail, Video, LayoutDashboard, Globe, 
  Wallet, ShieldCheck, ArrowRight, Star, Heart, CheckCircle2, AlertCircle, Moon
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { 
  doc, setDoc, getDoc, updateDoc, deleteDoc, 
  collection, onSnapshot, query, orderBy 
} from 'firebase/firestore';

import { AisNavbar } from './components/AisNavbar';
import { AisInstagramAnalyzer } from './components/AisInstagramAnalyzer';
import { AisGmailAgent } from './components/AisGmailAgent';
import { AisPromoGenerator } from './components/AisPromoGenerator';
import { AisSubscribersDashboard } from './components/AisSubscribersDashboard';
import { AisChannelManager } from './components/AisChannelManager';
import { AisSmartAssistant } from './components/AisSmartAssistant';
import { AisSubscriptionWall } from './components/AisSubscriptionWall';

import { initAuth, googleSignIn, logout, getAccessToken, db } from './lib/firebase';
import { RegisteredUser } from './types';

export interface ConnectedAccount {
  platform: 'instagram' | 'youtube' | 'tiktok';
  handle: string;
  status: 'Connected' | 'Unlinked';
  followers: number;
  averageViews: number;
  title?: string;
  thumbnail?: string;
  isReal?: boolean;
}

export default function App() {
  const [currentTab, setCurrentTab] = useState('showcase');
  const [isArabic, setIsArabic] = useState(false);
  
  // Auth state
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Omnichannel Connected Accounts State (Lifetd for real-time AI Chatbot integration)
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([
    { platform: 'instagram', handle: 'tenvora_agency', status: 'Connected', followers: 12400, averageViews: 4500, title: 'Tenvora Media Agency', thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=150&auto=format&fit=crop' },
    { platform: 'youtube', handle: '', status: 'Unlinked', followers: 0, averageViews: 0 },
    { platform: 'tiktok', handle: '', status: 'Unlinked', followers: 0, averageViews: 0 },
  ]);

  // Real Database backed states
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [transactions, setTransactions] = useState<Array<{
    id: string;
    amount: number;
    txCode: string;
    planName: string;
    userEmail: string;
    date: string;
    status: 'Pending' | 'Approved' | 'Declined';
  }>>([]);

  // 1. Listen for Google Firebase Auth modifications
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, liveToken) => {
        setUser(currentUser);
        setToken(liveToken);
        
        // Auto register logged-in user in database
        ensureUserRegistered(currentUser);
      },
      () => {
        setUser(null);
        setToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // 2. Real-time active database synchronization
  useEffect(() => {
    if (!user) {
      // Seed fallback values when unsigned to preserve gorgeous looks before sign-in
      setRegisteredUsers([
        {
          uid: 'user1',
          displayName: 'Amr El-Gindy',
          email: 'amr.creations@gmail.com',
          joinedAt: '2026-05-12T14:22:00Z',
          subscriptionType: 'Enterprise Omnichannel',
          paymentStatus: 'Active',
          vodafoneCashTx: 'VF9482X10',
          igConnected: 'amr_trends_cairo'
        },
        {
          uid: 'user2',
          displayName: 'Yasmin Sherif',
          email: 'ysherif_brand@yahoo.com',
          joinedAt: '2026-05-18T09:12:00Z',
          subscriptionType: 'Free tier',
          paymentStatus: 'Expired',
          igConnected: 'yasmin_aesthetics'
        }
      ]);
      setTransactions([
        {
          id: 'tx_log_1',
          amount: 49,
          txCode: 'VF8411D55',
          planName: 'Premium AI Booster',
          userEmail: 'khaled.video@gmail.com',
          date: '2026-05-20',
          status: 'Pending'
        }
      ]);
      return;
    }

    const isAdmin = user.email === 'jajsj2409@gmail.com';
    let unsubUsers = () => {};
    let unsubTransactions = () => {};

    if (isAdmin) {
      // Admin sees ALL transactions & users directly from Firestore rules
      unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
        const list: RegisteredUser[] = [];
        snapshot.forEach((doc) => {
          list.push(doc.data() as RegisteredUser);
        });
        if (list.length > 0) setRegisteredUsers(list);
      }, (err) => console.log('Users collection subscription limited:', err));

      unsubTransactions = onSnapshot(collection(db, 'transactions'), (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() });
        });
        if (list.length > 0) setTransactions(list);
      }, (err) => console.log('Transactions collection subscription limited:', err));
    } else {
      // Regular user queries ONLY their individual user profile details
      unsubUsers = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
        if (docSnap.exists()) {
          const userData = docSnap.data() as RegisteredUser;
          setRegisteredUsers([userData]);
        }
      }, (err) => console.log('Own user registration subscription limited:', err));

      // Fetch user's own submitted transaction logs
      unsubTransactions = onSnapshot(collection(db, 'transactions'), (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          if (data.userId === user.uid) {
            list.push({ id: doc.id, ...data });
          }
        });
        if (list.length > 0) {
          setTransactions(list);
        }
      }, (err) => console.log('Transactions stream offline:', err));
    }

    return () => {
      unsubUsers();
      unsubTransactions();
    };
  }, [user]);

  const ensureUserRegistered = async (currentUser: FirebaseUser) => {
    const userDocRef = doc(db, 'users', currentUser.uid);
    try {
      const docSnap = await getDoc(userDocRef);
      if (!docSnap.exists()) {
        const newUser: RegisteredUser = {
          uid: currentUser.uid,
          displayName: currentUser.displayName || 'Creator Elite',
          email: currentUser.email || 'user@gmail.com',
          joinedAt: new Date().toISOString(),
          subscriptionType: 'Free tier',
          paymentStatus: 'Active',
          igConnected: 'tenvora_member'
        };
        await setDoc(userDocRef, newUser);
      }
    } catch (err) {
      console.warn("Could not register user session details in database.", err);
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        await ensureUserRegistered(result.user);
        // Direct auto switch tab
        setCurrentTab('gmail');
      }
    } catch (err) {
      console.warn("Authentication aborted by frame or popup blockers.", err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setCurrentTab('showcase');
  };

  // Persists a new Vodafone Cash code securely on Firestore
  const addTransaction = async (amount: number, txCode: string, planName: string) => {
    if (!user) return;
    const userEmail = user.email || 'guest.transfer@gmail.com';
    const txId = 'tx_sub_' + Math.random().toString(36).substring(4, 9);
    
    const newTx = {
      id: txId,
      userId: user.uid,
      userEmail,
      amount,
      txCode: txCode.toUpperCase(),
      planName,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending' as const
    };

    try {
      await setDoc(doc(db, 'transactions', txId), newTx);
      await updateDoc(doc(db, 'users', user.uid), {
        paymentStatus: 'Pending Verification',
        vodafoneCashTx: txCode.toUpperCase()
      });
    } catch (err) {
      console.error("Database registration for transaction failed:", err);
    }
  };

  // Admin approves Egyptian transaction details
  const onApproveTransaction = async (txId: string) => {
    try {
      await updateDoc(doc(db, 'transactions', txId), { status: 'Approved' });
      const tx = transactions.find(t => t.id === txId);
      if (tx) {
        const targetUser = registeredUsers.find(u => u.email === tx.userEmail);
        if (targetUser) {
          await updateDoc(doc(db, 'users', targetUser.uid), {
            subscriptionType: tx.planName as any,
            paymentStatus: 'Active'
          });
        }
      }
    } catch (err) {
      console.error("Admin approval write database failed:", err);
    }
  };

  // Admin declines transaction
  const onDeclineTransaction = async (txId: string) => {
    try {
      await updateDoc(doc(db, 'transactions', txId), { status: 'Declined' });
      const tx = transactions.find(t => t.id === txId);
      if (tx) {
        const targetUser = registeredUsers.find(u => u.email === tx.userEmail);
        if (targetUser) {
          await updateDoc(doc(db, 'users', targetUser.uid), {
            paymentStatus: 'Expired'
          });
        }
      }
    } catch (err) {
      console.error("Admin declination write database failed:", err);
    }
  };

  const onToggleUserTier = async (uid: string, newTier: 'Free tier' | 'Premium AI Booster' | 'Enterprise Omnichannel') => {
    try {
      await updateDoc(doc(db, 'users', uid), {
        subscriptionType: newTier,
        paymentStatus: 'Active'
      });
    } catch (err) {
      console.error("Admin tier modification failed:", err);
    }
  };

  const onRemoveUser = async (uid: string) => {
    try {
      await deleteDoc(doc(db, 'users', uid));
    } catch (err) {
      console.error("Admin account deletion failed:", err);
    }
  };

  return (
    <div 
      dir={isArabic ? "rtl" : "ltr"}
      className="min-h-screen bg-[#080b14] text-slate-100 flex flex-col justify-between font-sans selection:bg-blue-500/30 selection:text-white antialiased"
    >
      
      {/* Dynamic atmospheric moonlight background blur spheres */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] rounded-full bg-blue-900/10 blur-[150px]"></div>
        <div className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] rounded-full bg-slate-800/15 blur-[130px]"></div>
      </div>

      {/* Immersive Cyber Navigation Bar */}
      <AisNavbar
        user={user}
        token={token}
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onLogin={handleLogin}
        onLogout={handleLogout}
        isLoggingIn={isLoggingIn}
        isArabic={isArabic}
        setIsArabic={setIsArabic}
      />

      {/* Main Content Sections according to tab */}
      <main className="flex-1 pb-16 relative z-10">
        {currentTab === 'showcase' && (
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 relative text-center">
            
            {/* Visual background atmospheric elements */}
            <div className="absolute top-1/4 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-gradient-to-tr from-blue-900 via-slate-800 to-slate-950 opacity-10 blur-3xl"></div>
            
            {/* Hero Section */}
            <div className="space-y-6 max-w-4xl mx-auto">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-950/40 px-4 py-1.5 text-xs font-mono font-bold tracking-widest text-blue-300 border border-blue-500/20 uppercase animate-pulse">
                <Moon className="h-3.5 w-3.5" />
                {isArabic ? 'مساحة عمل تينفورا لتصميم وتنسيق الحملات الإعلانية' : 'Elite Tenvora Private Media Studio'}
              </span>

              <h2 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-7xl leading-none">
                {isArabic ? (
                  <>طوّر وزد <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-slate-200 to-slate-100">حضورك وتأثيرك الرقمي</span> الاحترافي</>
                ) : (
                  <>Empower Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-slate-200 to-slate-100">Social Media Footprint</span></>
                )}
              </h2>

              <p className="mx-auto mt-6 max-w-3xl text-sm sm:text-base text-slate-400 leading-relaxed font-sans">
                {isArabic ? (
                  'منصة تسويق متكاملة وممتازة مجهزة بالكامل بقواعد بيانات حية وسحابية. احصل على تحليلات دقيقة لحركة الحسابات، وقنوات تنسيق التواصل وخطوط محاكاة السيناريوهات المصورة بدقة تامة في الوقت الفعلي.'
                ) : (
                  'A premium, completely database-backed marketing suite. Access comprehensive and intelligent web-grounded social analytics, design autonomous outreach campaigns, and synthesize cinematic audio-visual outlines in real-time.'
                )}
              </p>

              {/* Call to Actions buttons */}
              <div className="pt-6 flex flex-wrap justify-center gap-4">
                <button
                  onClick={() => setCurrentTab('analyzer')}
                  className="rounded-2xl px-8 py-4 text-xs font-bold uppercase tracking-widest text-slate-950 bg-gradient-to-r from-blue-100 to-slate-200 hover:from-white hover:to-slate-100 font-display transition cursor-pointer shadow-lg shadow-blue-500/5 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {isArabic ? 'تحليل وتخطيط الحساب' : 'Analyze Instagram Handle'}
                </button>
                
                {!user ? (
                  <button
                    onClick={handleLogin}
                    className="rounded-2xl bg-slate-900/60 border border-white/10 px-8 py-4 text-xs font-semibold uppercase tracking-widest text-slate-300 hover:bg-slate-800 hover:text-white transition flex items-center gap-2 cursor-pointer"
                  >
                    <span>{isArabic ? 'ربط بريد جيميل للتنسيق' : 'Connect Live Gmail'}</span>
                    <ArrowRight className={`h-4 w-4 ${isArabic ? 'rotate-180' : ''}`} />
                  </button>
                ) : (
                  <button
                    onClick={() => setCurrentTab('gmail')}
                    className="rounded-2xl bg-slate-900/60 border border-blue-500/20 px-8 py-4 text-xs font-semibold uppercase tracking-widest text-blue-300 hover:bg-slate-800 hover:text-blue-200 transition flex items-center gap-2 cursor-pointer"
                  >
                    <span>{isArabic ? 'لوحة تنسيق بريد جيميل' : 'Inspect Gmail Coordinator'}</span>
                    <ArrowRight className={`h-4 w-4 ${isArabic ? 'rotate-180' : ''}`} />
                  </button>
                )}
              </div>
            </div>

            {/* Platform Feature Blocks Grid */}
            <div className="grid gap-8 md:grid-cols-3 mt-24">
              
              <div className="rounded-3xl bg-slate-950/40 border border-white/5 p-6 hover:border-blue-500/20 transition-all duration-300 text-left hover:-translate-y-1">
                <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-blue-950/80 border border-blue-500/20 text-blue-300 mb-4 font-bold">
                  <Instagram className="h-5 w-5" />
                </div>
                <h4 className="font-display text-base font-bold text-white mb-2">
                  {isArabic ? 'دراسات وتحليلات النمو القوية' : 'Growth & Auditing Intelligence'}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isArabic ? (
                    'دراسة معدلات التفاعل والنمو الحقيقية وتوزيع المتابعين عبر الإنترنت. استخرج تحليلات دقيقة مع اقتراح خطط تسويقية مجهزة بالكامل لنمو حسابك.'
                  ) : (
                    'Analyze real growth factors, trace engagement multipliers, and explore detailed competitor performance breakdowns directly in your dashboard.'
                  )}
                </p>
              </div>

              <div className="rounded-3xl bg-slate-950/40 border border-white/5 p-6 hover:border-blue-500/20 transition-all duration-300 text-left hover:-translate-y-1">
                <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-900 border border-white/10 text-slate-300 mb-4 font-bold">
                  <Mail className="h-5 w-5" />
                </div>
                <h4 className="font-display text-base font-bold text-white mb-2">
                  {isArabic ? 'تنسيق بريد التواصل الفعّال' : 'Outreach & Mail Coordination'}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isArabic ? (
                    'اربط بريدك الإلكتروني لفرز وتصنيف الرسائل الواردة، وصمم قوالب مخصصة وجاهزة للرد على المتطلبات التجارية والمتابعة الدائمة مع عملائك.'
                  ) : (
                    'Connect your mailbox. Streamline unread commercial inquiries and construct pristine follow-up campaigns safely with professional frameworks.'
                  )}
                </p>
              </div>

              <div className="rounded-3xl bg-slate-950/40 border border-white/5 p-6 hover:border-blue-500/20 transition-all duration-300 text-left hover:-translate-y-1">
                <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-blue-950/80 border border-blue-500/20 text-blue-300 mb-4 font-bold">
                  <Video className="h-5 w-5" />
                </div>
                <h4 className="font-display text-base font-bold text-white mb-2">
                  {isArabic ? 'مخطط وباني قصص الفيديو' : 'Cinematic Video Storyboards'}
                </h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isArabic ? (
                    'صياغة مخططات سينمائية كاملة للحملات الترويجية وسرد الفيديو. اعرض خط المشاهد وتوجيهات تصوير الكاميرا بدقة واحترافية عالية مع التعليق الصوتي.'
                  ) : (
                    'Synthesize pristine cinematic storyboard directions. Generate detailed narrations, scene visual prompts, and cinematic camera cues in real-time.'
                  )}
                </p>
              </div>

            </div>

            {/* GORGEOUS PRICING TABLE COMPONENT */}
            <div className="mt-28 mb-10 max-w-5xl mx-auto">
              <span className="font-mono text-[10px] uppercase font-bold text-cyan-400 tracking-widest block mb-1">
                {isArabic ? 'خطط العضوية الاحترافية' : 'MEMBERSHIP PLANS'}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
                {isArabic ? 'نماذج تسعير مصممة خصيصاً لك' : 'Bespoke Pricing Models'}
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm max-w-md mx-auto mb-12">
                {isArabic ? (
                  'سرّع عمليات إنتاج القنوات والمحتوى الخاص بك بباقات اقتصادية متميزة. تتم معالجة المدفوعات بأمان عبر فودافون كاش.'
                ) : (
                  'Accelerate content operations with affordable packages. Payment processed securely via Vodafone Cash transfers.'
                )}
              </p>

              <div className="grid gap-8 md:grid-cols-3">
                
                {/* 1. Free Bronze Starter Plan */}
                <div className="rounded-3xl bg-slate-900/45 border border-white/5 p-6 flex flex-col justify-between text-left">
                  <div>
                    <h5 className="font-display text-base font-bold text-white">
                      {isArabic ? 'باقة التأسيس البرونزية' : 'Bronze Starter Tier'}
                    </h5>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-1">
                      {isArabic ? 'مثالية للمبتدئين لاستعراض قنوات التواصل وتنسيقها الأولي' : 'Designed for rookie creators to outline initial social strategies'}
                    </p>
                    
                    <div className="my-5 flex items-baseline gap-1">
                      <span className="font-mono text-3xl font-bold text-white">
                        {isArabic ? '٠ ج.م' : 'EGP 0'}
                      </span>
                      <span className="text-xs text-slate-600">
                        {isArabic ? '/ مدى الحياة' : '/ forever'}
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-xs text-slate-400 pt-4 border-t border-white/5">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>{isArabic ? 'دراسة نمو مبدئية لحساب إنستجرام' : 'Standard Instagram Growth Layout'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>{isArabic ? 'مخطط ترويجي لمرة واحدة شهرياً' : '1 campaign design outline'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>{isArabic ? 'مساحة تنسيق رسائل جيميل الأساسية' : 'Basic email coordination portal'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>{isArabic ? 'دعم فني وتواصل عبر البريد' : 'Standard email customer service'}</span>
                      </li>
                    </ul>
                  </div>

                  <button
                    onClick={() => setCurrentTab('analyzer')}
                    className="w-full rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/5 text-slate-300 font-bold text-xs py-3 mt-6 transition"
                  >
                    {isArabic ? 'بدء التأسيس مجاناً' : 'Start Free Tier'}
                  </button>
                </div>

                {/* 2. PREMIUM GOLD ELITE PARTNERSHIP (Vodafone Cash 01031509889) */}
                <div className="rounded-3xl bg-gradient-to-tr from-purple-950/40 via-slate-900 to-slate-900 border-2 border-purple-500/35 p-6 flex flex-col justify-between text-left relative shadow-xl shadow-purple-950/20">
                  <div className="absolute top-4 right-4 rounded-full bg-purple-500 px-2.5 py-0.5 text-[8px] font-mono tracking-wider uppercase font-bold text-white animate-bounce">
                    {isArabic ? 'الخيار الموصى به ✨' : 'POPULAR Choice'}
                  </div>

                  <div>
                    <h5 className="font-display text-base font-bold text-white flex items-center gap-1.5">
                      <Star className="h-4 w-4 text-purple-400 fill-purple-400" />
                      <span>{isArabic ? 'العضوية الذهبية النخبوية' : 'Gold Elite Partnership'}</span>
                    </h5>
                    <p className="text-[10px] text-purple-300 leading-relaxed mt-1">
                      {isArabic ? 'شراكة متميزة لتأسيس وتنسيق الحملات الإعلانية وصناعة المحتوى التنافسي' : 'Complete private workspace for high-performing creators'}
                    </p>
                    
                    <div className="my-5 flex items-baseline gap-1">
                      <span className="font-mono text-2xl font-bold text-white">
                        {isArabic ? '١,٥٠٠ ج.م' : 'EGP 1,500'}
                      </span>
                      <span className="text-xs text-slate-400">
                        {isArabic ? '/ لمرة واحدة' : '/ one-off'}
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-xs text-slate-300 pt-4 border-t border-white/10">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-purple-400 shrink-0" />
                        <span>{isArabic ? 'تحقيقات نمو وتفاصيل منافسين غير محدودة' : 'Unlimited Instagram Growth Audits & competitor analytics'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-purple-400 shrink-0" />
                        <span>{isArabic ? 'قصص وسيناريوهات فيديو ترويجية كاملة' : 'Comprehensive cine-storyboard structures'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-purple-400 shrink-0" />
                        <span>{isArabic ? 'تنسيق متكامل ومتابعة تلقائية لبريد التواصل' : 'Full Outreach coordination with custom drafts'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-purple-400 shrink-0" />
                        <span>{isArabic ? 'استشارات نمو وصياغة إستراتيجيات دورية' : 'Periodic professional brand strategy reviews'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-purple-400 shrink-0" />
                        <span>{isArabic ? 'أولوية دعم مباشر ومعالجة فورية للمدفوعات' : 'High priority support with fast confirmation'}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-3.5 mt-6">
                    <div className="rounded-xl bg-slate-950 text-[10px] text-slate-400 leading-relaxed p-3 border border-purple-950">
                      {isArabic ? (
                        <>قم بتحويل <span className="text-white font-semibold">١٥٠٠ جنيه مصري</span> مباشرة إلى محفظة فودافون كاش: <span className="text-purple-400 font-mono font-bold block select-all">01031509889</span> وأدخل كود المعاملة لترقية حسابك فورياً في لوحة التحليلات!</>
                      ) : (
                        <>Transfer <span className="text-white font-semibold">EGP 1500</span> directly to Vodafone Cash: <span className="text-purple-400 font-mono font-bold block select-all">01031509889</span>, and enter code in the audit outcome viewport!</>
                      )}
                    </div>
                    <button
                      onClick={() => setCurrentTab('analyzer')}
                      className="w-full rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs py-3 text-white transition shadow-md shadow-purple-900/40 cursor-pointer"
                    >
                      {isArabic ? 'امتلك الشراكة الذهبية النخبوية' : 'Acquire Gold Elite Partnership'}
                    </button>
                  </div>
                </div>

                {/* 3. Platinum Omnichannel Enterprise */}
                <div className="rounded-3xl bg-slate-900/45 border border-white/5 p-6 flex flex-col justify-between text-left">
                  <div>
                    <h5 className="font-display text-base font-bold text-white">
                      {isArabic ? 'باقة الشراكة البلاتينية المتكاملة' : 'Platinum Omnichannel Enterprise'}
                    </h5>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-1">
                      {isArabic ? 'بناء وتخصيص غرف تشغيل وقنوات خاصة بالشركات والمؤسسات الإعلانية' : 'Bespoke customized corporate channels and advertising setup'}
                    </p>
                    
                    <div className="my-5 flex items-baseline gap-1">
                      <span className="font-mono text-2xl font-bold text-white">
                        {isArabic ? '٣,٠٠٠ ج.م' : 'EGP 3,000'}
                      </span>
                      <span className="text-xs text-slate-600">
                        {isArabic ? '/ لمرة واحدة' : '/ one-off'}
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-xs text-slate-400 pt-4 border-t border-white/5">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0" />
                        <span>{isArabic ? 'قنوات تنسيق تواصل متعددة ومخصصة بالكامل' : 'Custom labeled multi-channel media pipelines'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0" />
                        <span>{isArabic ? 'لوح تحكم وبوابة مستقلة لإدارة العمليات' : 'Dedicated private administration gate and logs'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0" />
                        <span>{isArabic ? 'جلسات استشارية دورية واستراتيجية نمو متكاملة' : '1-on-1 strategic consulting & roadmap meetings'}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-cyan-500 shrink-0" />
                        <span>{isArabic ? 'خط ساخن وتواصل عبر واتس آب لحالات الطوارئ' : 'Executive Helpline & WhatsApp hotline'}</span>
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-3.5 mt-6">
                    <div className="rounded-xl bg-slate-950 text-[10px] text-slate-400 leading-relaxed p-3 border border-white/5">
                      {isArabic ? (
                        <>تواصل معنا عبر <span className="text-white">jajsj2409@gmail.com</span> للمتطلبات الإضافية أو قم بالتحويل فوراً إلى <span className="text-white block font-mono">01031509889</span>.</>
                      ) : (
                        <>Contact <span className="text-white">jajsj2409@gmail.com</span> for customs or transfer directly to <span className="text-white block font-mono">01031509889</span>.</>
                      )}
                    </div>
                    <button
                      onClick={() => setCurrentTab('analyzer')}
                      className="w-full rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/5 text-slate-300 font-bold text-xs py-3 transition cursor-pointer"
                    >
                      {isArabic ? 'امتلك باقة الشراكة البلاتينية' : 'Acquire Platinum'}
                    </button>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* Tab Modules Routing mapping */}
        {!user && currentTab !== 'showcase' ? (
          <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
            <div className="rounded-3xl bg-slate-900/80 border-2 border-slate-800 p-6 md:p-8 shadow-2xl backdrop-blur-3xl text-center space-y-6">
              
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-500/20 to-indigo-500/20 border border-purple-500/30 text-purple-400">
                <ShieldCheck className="h-8 w-8 animate-pulse" />
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {isArabic ? 'بوابة الدخول والتحقق الآمن الموحدة' : 'Tenvora Secure Authentication Gate'}
                </h3>
                <p className="text-slate-400 text-xs sm:text-sm max-w-md mx-auto">
                  {isArabic 
                    ? 'يجب تسجيل الدخول بحسابك للوصول إلى أدوات تحليل إنستجرام، وإدارة القنوات المتكاملة، وتنسيق بريد جيميل وصناعة السيناريوهات.' 
                    : 'Authenticating your session unlocks analytical workspaces, omnichannel manager, Gmail custom coordination suite, and video outlines.'}
                </p>
              </div>

              {/* SUCCESSFUL LOGIN INSTRUCTIONS GUIDELINE BOX */}
              <div className="bg-slate-950 p-5 rounded-2xl border border-white/5 text-left text-xs space-y-4">
                <span className="block font-bold text-purple-300 text-xs uppercase tracking-wider text-center sm:text-left">
                  {isArabic ? '💡 تعليمات تسجيل الدخول والتفعيل الناجح' : '💡 Instructions for Successful Activation'}
                </span>
                
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1">
                    <span className="block font-bold text-white text-[11px]">
                      {isArabic ? '١. ربط الحساب المعتمد' : '1. Link Brand Account'}
                    </span>
                    <span className="text-[10px] text-slate-400 block leading-relaxed">
                      {isArabic 
                        ? 'اضغط على زر جوجل بالأسفل واربط حسابك الرسمي لإنشاء جلسة عمل مؤمنة وسحابية.' 
                        : 'Click the Google login button below to securely link your active creator account.'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="block font-bold text-white text-[11px]">
                      {isArabic ? '٢. منح صلاحية التنسيق' : '2. Sandbox Permissions'}
                    </span>
                    <span className="text-[10px] text-slate-400 block leading-relaxed">
                      {isArabic 
                        ? 'وافق على منح صلاحية الربط الآمن لتهيئة مسودة الرسائل التلقائية لعملاء تينفورا.' 
                        : 'Grant requested workspace sandbox scopes so our automated coordinate script logs operate correctly.'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="block font-bold text-white text-[11px]">
                      {isArabic ? '٣. ترقية فودافون كاش' : '3. Vodafone Cash Upgrade'}
                    </span>
                    <span className="text-[10px] text-slate-400 block leading-relaxed">
                      {isArabic 
                        ? 'لأعضاء النخبة (الذهبية/البلاتينية)، حول المدفوعات لـ 01031509889 وسجل رقم المعاملة للترقية الفورية.' 
                        : 'For premium features, transfer to 01031509889 and log your transactions block for swift team approval.'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Login Button trigger */}
              <div className="pt-2">
                <button
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className="mx-auto flex items-center justify-center gap-2.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-950 px-8 py-4 text-xs font-bold uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shadow-xl disabled:opacity-50"
                >
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-4 w-4 shrink-0">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  </svg>
                  <span>
                    {isLoggingIn ? (isArabic ? 'جاري الاتصال والترخيص...' : 'Activating credential block...') : (isArabic ? 'تسجيل آمن بواسطة جوجل' : 'Secure Login With Google')}
                  </span>
                </button>
              </div>

            </div>
          </div>
        ) : (
          <>
            {currentTab === 'analyzer' && (
              user && (user.email === 'jajsj2409@gmail.com' || registeredUsers.some(u => u.uid === user.uid && u.subscriptionType !== 'Free tier' && u.paymentStatus === 'Active')) ? (
                <AisInstagramAnalyzer onAddTransaction={addTransaction} isArabic={isArabic} />
              ) : (
                <AisSubscriptionWall 
                  isArabic={isArabic} 
                  user={user} 
                  onLogin={handleLogin} 
                  onAddTransaction={addTransaction}
                  currentStatus={user ? registeredUsers.find(u => u.uid === user.uid)?.paymentStatus : undefined}
                />
              )
            )}

            {currentTab === 'integrations' && (
              user && (user.email === 'jajsj2409@gmail.com' || registeredUsers.some(u => u.uid === user.uid && u.subscriptionType !== 'Free tier' && u.paymentStatus === 'Active')) ? (
                <AisChannelManager 
                  isArabic={isArabic} 
                  user={user}
                  token={token}
                  onLogin={handleLogin}
                  accounts={accounts}
                  setAccounts={setAccounts}
                />
              ) : (
                <AisSubscriptionWall 
                  isArabic={isArabic} 
                  user={user} 
                  onLogin={handleLogin} 
                  onAddTransaction={addTransaction}
                  currentStatus={user ? registeredUsers.find(u => u.uid === user.uid)?.paymentStatus : undefined}
                />
              )
            )}

            {currentTab === 'gmail' && (
              user && (user.email === 'jajsj2409@gmail.com' || registeredUsers.some(u => u.uid === user.uid && u.subscriptionType !== 'Free tier' && u.paymentStatus === 'Active')) ? (
                <AisGmailAgent
                  user={user}
                  token={token}
                  onLogin={handleLogin}
                  isLoggingIn={isLoggingIn}
                  isArabic={isArabic}
                />
              ) : (
                <AisSubscriptionWall 
                  isArabic={isArabic} 
                  user={user} 
                  onLogin={handleLogin} 
                  onAddTransaction={addTransaction}
                  currentStatus={user ? registeredUsers.find(u => u.uid === user.uid)?.paymentStatus : undefined}
                />
              )
            )}

            {currentTab === 'promo' && (
              user && (user.email === 'jajsj2409@gmail.com' || registeredUsers.some(u => u.uid === user.uid && u.subscriptionType !== 'Free tier' && u.paymentStatus === 'Active')) ? (
                <AisPromoGenerator isArabic={isArabic} />
              ) : (
                <AisSubscriptionWall 
                  isArabic={isArabic} 
                  user={user} 
                  onLogin={handleLogin} 
                  onAddTransaction={addTransaction}
                  currentStatus={user ? registeredUsers.find(u => u.uid === user.uid)?.paymentStatus : undefined}
                />
              )
            )}

            {currentTab === 'dashboard' && (
              <AisSubscribersDashboard
                transactions={transactions}
                onApproveTransaction={onApproveTransaction}
                onDeclineTransaction={onDeclineTransaction}
                registeredUsers={registeredUsers}
                onToggleUserTier={onToggleUserTier}
                onRemoveUser={onRemoveUser}
              />
            )}
          </>
        )}
      </main>

      {/* Floating Hostinger-style Smart Assistant representative */}
      <AisSmartAssistant 
        isArabic={isArabic} 
        user={user}
        token={token}
        onLogin={handleLogin}
        isLoggingIn={isLoggingIn}
        accounts={accounts}
        setAccounts={setAccounts}
      />

      {/* Footer Branding Area */}
      <footer className="border-t border-blue-900/10 bg-slate-950/70 backdrop-blur-2xl py-6">
        <div className="mx-auto flex flex-col md:flex-row items-center justify-between gap-4 max-w-7xl px-4 text-xs text-slate-500 sm:px-6">
          <div className="flex items-center gap-1.5 font-sans">
            <Moon className="h-4 w-4 text-blue-300/80" />
            <span>
              {isArabic ? (
                <>
                  تنفورا ستوديو{' '}
                  <span 
                    onClick={() => {
                      if (user?.email === 'jajsj2409@gmail.com') {
                        setCurrentTab('dashboard');
                      }
                    }}
                    title={user?.email === 'jajsj2409@gmail.com' ? 'لوحة تحكم وتدقيق المعاملات' : ''}
                    className={user?.email === 'jajsj2409@gmail.com' ? 'cursor-pointer inline-block scale-110 hover:text-white transition-colors border border-dashed border-white/20 px-1 rounded bg-slate-900 font-bold' : ''}
                  >
                    ©
                  </span>{' '}
                  ٢٠٢٦. مساحة عمل مخصصة لتصميم الحملات الإعلانية وتنسيق المحتوى التنافسي.
                </>
              ) : (
                <>
                  Tenvora Studio{' '}
                  <span 
                    onClick={() => {
                      if (user?.email === 'jajsj2409@gmail.com') {
                        setCurrentTab('dashboard');
                      }
                    }}
                    title={user?.email === 'jajsj2409@gmail.com' ? 'Subscribers verification area' : ''}
                    className={user?.email === 'jajsj2409@gmail.com' ? 'cursor-pointer inline-block scale-110 hover:text-white transition-colors border border-dashed border-white/20 px-1 rounded bg-slate-900 font-bold' : ''}
                  >
                    ©
                  </span>{' '}
                  2026. Custom media-coordination and high-performing creation workspace.
                </>
              )}
            </span>
          </div>

          <div className="flex gap-4 font-mono text-[10px] text-slate-400">
            <span>
              {isArabic ? 'المدفوعات: محفظة فودافون كاش 01031509889' : 'Payments: Vodafone Cash Wallet 01031509889'}
            </span>
            <span>
              {isArabic ? 'الدعم الفني والبريد: tenvora@tenvora.online' : 'Support desk Mail: tenvora@tenvora.online'}
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}

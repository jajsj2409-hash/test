import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, X, Send, Sparkles, User, ShieldCheck, 
  RefreshCw, CheckCircle2, Instagram, Youtube, Film, Play,
  Plus, Calendar, Link2, Share2, HelpCircle, AlertCircle, ArrowRight
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';

interface ConnectedAccount {
  platform: 'instagram' | 'youtube' | 'tiktok';
  handle: string;
  status: 'Connected' | 'Unlinked';
  followers: number;
  averageViews: number;
  title?: string;
  thumbnail?: string;
  isReal?: boolean;
}

interface AisSmartAssistantProps {
  isArabic?: boolean;
  user: FirebaseUser | null;
  token: string | null;
  onLogin: () => void;
  isLoggingIn?: boolean;
  accounts: ConnectedAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<ConnectedAccount[]>>;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  actionType?: 'login' | 'link_channels' | 'create_publish_flow';
}

export const AisSmartAssistant: React.FC<AisSmartAssistantProps> = ({ 
  isArabic = false,
  user,
  token,
  onLogin,
  isLoggingIn = false,
  accounts,
  setAccounts
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: isArabic 
        ? "👋 أهلاً بك في تينفورا ميديا! معاك أمين من فريق الدعم المتكامل ✨\n\nأنا هنا لخدمتك ومساعدتك في التحكم بالمنصة بالكامل! يمكنك أن تطلب مني تسجيل الدخول، أو ربط قنواتك الاجتماعية، أو حتى إنتاج ونشر فيديو ترويجي مباشرة من هنا وبكبسة زر واحدة 🌟"
        : "👋 Welcome to Tenvora Media! I am Amin from your Unified Smart Assistant Desk! ✨\n\nI am here to help you fully command the platform! You can ask me to log in, link your social channels, or even create and publish a video campaign directly from this chat window with one simple click! 🌟",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // States for Interactive Linking handle inputs from Chat
  const [linkingPlatformChat, setLinkingPlatformChat] = useState<'instagram' | 'tiktok' | null>(null);
  const [chatLinkHandle, setChatLinkHandle] = useState('');
  const [loadingYtChat, setLoadingYtChat] = useState(false);

  // States for Interactive Video Wizard workflow within Chat
  const [videoWizardStep, setVideoWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [videoSelectedPlatforms, setVideoSelectedPlatforms] = useState<{ instagram: boolean; youtube: boolean; tiktok: boolean }>({
    instagram: true,
    youtube: false,
    tiktok: false,
  });
  const [videoSpecsText, setVideoSpecsText] = useState('');
  const [isGeneratingVideoChat, setIsGeneratingVideoChat] = useState(false);
  const [publishedChatVideo, setPublishedChatVideo] = useState<{
    videoId: string;
    videoUrl: string;
    platforms: string[];
    caption: string;
    publishTime: string;
  } | null>(null);

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen, videoWizardStep, isGeneratingVideoChat, linkingPlatformChat]);

  // Handle suggested options click
  const handleSuggestion = (text: string) => {
    setInput(text);
  };

  // Connects YouTube dynamically through Chat
  const handleConnectYouTubeChat = async () => {
    if (!token) {
      // Prompt sign in first
      const errorMsg: ChatMessage = {
        id: 'msg_err_' + Date.now(),
        role: 'model',
        text: isArabic 
          ? "الرجاء تسجيل الدخول أولاً للسماح لرمز Google OAuth بالتحقق من القناة وجلب البيانات الواقعية 🔒"
          : "Please log in first to authorize our secure Google OAuth flow to fetch your authentic YouTube channel data 🔒",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionType: 'login'
      };
      setMessages(prev => [...prev, errorMsg]);
      return;
    }

    setLoadingYtChat(true);
    try {
      const response = await fetch('/api/youtube/channel-info', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          token,
          displayName: user?.displayName
        })
      });

      if (response.ok) {
        const data = await response.json();
        setAccounts(prev => prev.map(acc => {
          if (acc.platform === 'youtube') {
            return {
              platform: 'youtube',
              handle: data.customUrl.replace('@', ''),
              status: 'Connected',
              followers: data.subscribers,
              averageViews: Math.floor(data.viewCount / Math.max(1, data.videoCount)),
              title: data.title,
              thumbnail: data.thumbnail,
              isReal: data.isReal
            };
          }
          return acc;
        }));

        setMessages(prev => [...prev, {
          id: 'msg_success_' + Date.now(),
          role: 'model',
          text: isArabic 
            ? `🎉 عظيم جداً يا فندم! لقد قمت للتو بربط قناتك على يوتيوب بنجاح مائي:\n\n◀️ اسم القناة: ${data.title}\n◀️ المعرف الخاص بك: ${data.customUrl}\n◀️ عدد المشتركين: ${data.subscribers} مشترك\n\nقناتك الآن موصلة بالكامل وجاهزة لاستقبال ومزامنة نشر الفيديوهات مباشرة من داخل الشات! 🚀`
            : `🎉 Excellent choice! Your YouTube channel has been successfully coupled with active stats:\n\n◀️ Channel Title: ${data.title}\n◀️ Custom Handle: ${data.customUrl}\n◀️ Subscribers: ${data.subscribers}\n\nYour handle is fully synchronized and ready for direct cross-publishing! 🚀`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingYtChat(false);
    }
  };

  // Handle Submission of Linked channel from Chat inputs (Instagram/TikTok)
  const submitChatLink = (platform: 'instagram' | 'tiktok') => {
    if (!chatLinkHandle.trim()) return;

    const refinedHandle = chatLinkHandle.replace('@', '').trim();

    setAccounts(prev => prev.map(acc => {
      if (acc.platform === platform) {
        return {
          platform,
          handle: refinedHandle,
          status: 'Connected',
          followers: Math.floor(Math.random() * 9200) + 2500,
          averageViews: Math.floor(Math.random() * 3800) + 900,
          title: `${refinedHandle.charAt(0).toUpperCase() + refinedHandle.slice(1)} Studio Handle`,
          thumbnail: platform === 'instagram' 
            ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop'
            : 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop',
          isReal: false
        };
      }
      return acc;
    }));

    setMessages(prev => [...prev, {
      id: 'msg_success_' + Date.now(),
      role: 'model',
      text: isArabic 
        ? `🔥 روعة! تم ربط حساب السوشيال ميديا وتفعيله بنجاح:\n\n◀️ المنصة: ${platform.toUpperCase()}\n◀️ الحساب الآمن: @${refinedHandle}\n\nالحساب مدرج الآن في شبكة البث المباشر الموحدة الخاصة بك 🌟`
        : `🔥 Brilliant! Your custom social profile has been successfully integrated:\n\n◀️ Network: ${platform.toUpperCase()}\n◀️ Handle: @${refinedHandle}\n\nIt is now fully authorized within your Tenvora Media network! 🌟`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);

    setLinkingPlatformChat(null);
    setChatLinkHandle('');
  };

  // Submit Interactive Video Generation and cross-publish directly from Chat
  const handleDeployChatVideo = async () => {
    if (!videoSpecsText.trim()) return;

    setIsGeneratingVideoChat(true);
    setPublishedChatVideo(null);

    const selectedPlatforms = Object.keys(videoSelectedPlatforms).filter(
      k => videoSelectedPlatforms[k as 'instagram' | 'youtube' | 'tiktok']
    );

    try {
      const response = await fetch('/api/youtube/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          title: videoSpecsText,
          platforms: selectedPlatforms
        })
      });

      if (response.ok) {
        const data = await response.json();
        setPublishedChatVideo({
          videoId: data.videoId,
          videoUrl: data.videoUrl,
          platforms: selectedPlatforms,
          caption: videoSpecsText,
          publishTime: data.publishTime
        });
        setVideoWizardStep(4);
        setVideoSpecsText('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingVideoChat(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userQuery = input;
    setInput('');
    setIsLoading(true);

    const userMsg: ChatMessage = {
      id: 'msg_user_' + Date.now(),
      role: 'user',
      text: userQuery,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);

    // CLIEN-SIDE INTENT DISPATCH & DIRECT TARGET ACTION SELECTION
    const lowerQuery = userQuery.toLowerCase().trim();
    let detectedAction: 'login' | 'link_channels' | 'create_publish_flow' | undefined = undefined;

    if (
      lowerQuery.includes('تسجيل') || 
      lowerQuery.includes('دخول') || 
      lowerQuery.includes('سجل') || 
      lowerQuery.includes('login') || 
      lowerQuery.includes('sign in') || 
      lowerQuery.includes('auth')
    ) {
      detectedAction = 'login';
    } else if (
      lowerQuery.includes('ربط') || 
      lowerQuery.includes('قناه') || 
      lowerQuery.includes('قناة') || 
      lowerQuery.includes('حساب') || 
      lowerQuery.includes('link') || 
      lowerQuery.includes('connect') ||
      lowerQuery.includes('مزامنة')
    ) {
      detectedAction = 'link_channels';
    } else if (
      lowerQuery.includes('صنع فيديو') || 
      lowerQuery.includes('صناعة فيديو') || 
      lowerQuery.includes('انشر فيديو') || 
      lowerQuery.includes('أنشر فيديو') || 
      lowerQuery.includes('create video') || 
      lowerQuery.includes('publish video') || 
      lowerQuery.includes('نشر فيديو') || 
      lowerQuery.includes('إنتاج فيديو')
    ) {
      detectedAction = 'create_publish_flow';
    }

    try {
      const response = await fetch('/api/chat-copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.map(m => ({ role: m.role, text: m.text })),
          query: userQuery
        })
      });

      if (!response.ok) throw new Error("Offline");
      const data = await response.json();

      let textReply = data.text;

      // Enhance text response for action cues
      if (detectedAction === 'login' && !user) {
        textReply = isArabic 
          ? "أبشر يا فندم! يمكنك تسجيل الدخول إلى منصة تينفورا ميديا بحساب جوجل الآمن فوراً بالضغط على زر تسجيل الدخول المرفق أدناه لبدء ربط القنوات وتصميم حملات التسويق بنجاح 🔒👇"
          : "Sure thing! You can sign in securely to Tenvora Media using Google OAuth. Click the login button attached below to unlock automated video publishing and channel integrations 🔒👇";
      } else if (detectedAction === 'link_channels') {
        textReply = isArabic
          ? "تحت أمرك يا فندم! لقد قمت بفتح منصة تكامل القنوات التلقائي. يمكنك ربط يوتيوب بواسطة جوجل، أو كتابة معرّفات إنستجرام وتيك توك لبدء البث فوراً 👇"
          : "Certainly! I have generated your automated Channel Link panel below. You can link YouTube using Google, or connect custom Instagram and TikTok accounts instantly 👇";
      } else if (detectedAction === 'create_publish_flow') {
        // Reset Video Wizard stage
        setVideoWizardStep(1);
        setPublishedChatVideo(null);
        textReply = isArabic
          ? "أهلاً بك في نظام صناعة الفيديوهات المدمج بالذكاء الاصطناعي الخاص بي! 🎬✨ نرجو إخباري بالمنصة المراد النشر عليها، ثم تزويدي بمواصفات ومضمون الفيديو المالي الترويجي للبدء فوراً 👇"
          : "Welcome to our direct AI video generation & cross-publishing corridor! 🎬✨ Please choose your target channels, and feed me your creative specifications to coordinate publishing 👇";
      }

      const assistantMsg: ChatMessage = {
        id: 'msg_ast_' + Date.now(),
        role: 'model',
        text: textReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionType: detectedAction
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      // Offline fallback handling
      const fallbackText = detectedAction === 'login'
        ? (isArabic ? 'تفضل بالضغط على الزر أدناه لتسجيل الدخول الفوري مائياً ومشاركة قناتك:' : 'Please click below to login via Gmail and unlock direct channel tools:')
        : (detectedAction === 'link_channels' 
          ? (isArabic ? 'لقد قمت بتهيئة روابط الاتصال لك، اختر القناة المناسبة لربطها فوراً:' : 'Select your preferred channel below to link and calibrate stats instantly:')
          : (isArabic ? 'معذرة يا فندم، تعذر الاتصال بخادم الذكاء الاصطناعي للتو. لكن يمكنك استخدام مستكشف الفيديو والصناعة المباشر هنا:' : 'We had an engineering response delay, but you can configure your prompt to video here directly:'));

      const errorMsg: ChatMessage = {
        id: 'msg_err_' + Date.now(),
        role: 'model',
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionType: detectedAction
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = isArabic ? [
    { title: "🔑 تسجيل الدخول بالمنصة", prompt: "أريد تسجيل الدخول بحساب جوجل" },
    { title: "🔗 ربط قناتي الاجتماعية", prompt: "كيف أقوم بربط قنوات يوتيوب وإنستجرام؟" },
    { title: "🎬 صنع فيديو ونشره تلقائياً", prompt: "أريد صنع فيديو ونشره على قناتي" },
    { title: "💳 أسعار الباقات المدفوعة", prompt: "ما هي قيمة باقة الترقية الممتازة فودافون كاش؟" }
  ] : [
    { title: "🔑 Sign in with Google", prompt: "I want to log in with my Google profile" },
    { title: "🔗 Link my social channels", prompt: "I would like to connect my social channels and handles" },
    { title: "🎬 Create & Publish Video", prompt: "I want to create a video and publish it on my channel" },
    { title: "💳 Interactive Subscriptions", prompt: "Describe Tenvora pricing and Vodafone payment wallet" }
  ];

  // Detect active linked accounts count
  const activeConnectedCount = accounts.filter(a => a.status === 'Connected').length;

  return (
    <>
      {/* Floating Chat Bubble trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 left-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer border border-white/20 group hover:shadow-purple-500/20"
        title={isArabic ? 'أمين - مساعدة مدمجة فوري' : 'Amin - Unified Assistant Coordinator'}
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <div className="relative">
            <MessageSquare className="h-6 w-6" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400"></span>
            </span>
          </div>
        )}
      </button>

      {/* Main Hostinger-Style Chat Panel */}
      {isOpen && (
        <div 
          dir={isArabic ? "rtl" : "ltr"}
          className="fixed bottom-24 left-4 sm:left-6 z-50 w-[calc(100%-2rem)] sm:w-[420px] h-[610px] rounded-3xl bg-[#0b0f19] border border-white/10 shadow-2xl flex flex-col justify-between overflow-hidden backdrop-blur-3xl animate-in fade-in slide-in-from-bottom-5 duration-300"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 to-indigo-950/80 p-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative h-10 w-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-purple-300 animate-pulse fill-purple-400/20" />
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-[#090b11]"></span>
              </div>
              <div>
                <h4 className="font-display text-sm font-bold text-white tracking-wide">
                  {isArabic ? 'معاون تينفورا الذكي أمين' : 'Amin - Tenvora Assistant'}
                </h4>
                <p className="text-[10px] text-emerald-400 font-medium font-mono flex items-center gap-1">
                  <span>●</span> {isArabic ? 'متكامل مع الموقع بالكامل ويبث أوامر النشر' : 'Fully Integrated Coordinator Live'}
                </p>
              </div>
            </div>
            
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages block */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/20 scrollbar-thin">
            {messages.map((m) => {
              const IsCreator = m.role === 'user';
              return (
                <div key={m.id} className="space-y-3">
                  <div className={`flex ${IsCreator ? 'justify-end' : 'justify-start'} animate-in fade-in duration-200`}>
                    <div className={`flex gap-2.5 max-w-[85%] ${IsCreator ? 'flex-row-reverse' : ''}`}>
                      {/* Avatar */}
                      <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border ${
                        IsCreator 
                          ? 'bg-slate-900 border-white/10 text-slate-300' 
                          : 'bg-gradient-to-tr from-purple-900 to-indigo-950 border-purple-500/20 text-purple-300'
                      }`}>
                        {IsCreator ? <User className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                      </div>

                      {/* Msg text */}
                      <div className={`p-3 rounded-2xl text-[11px] leading-relaxed shadow-sm space-y-2 ${
                        IsCreator 
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-tr-none' 
                          : 'bg-slate-900/90 text-slate-200 border border-white/5 rounded-tl-none'
                      }`}>
                        <div className="prose prose-invert max-w-none text-[11px] font-sans break-words font-medium whitespace-pre-wrap leading-relaxed">
                          {m.text}
                        </div>
                        <span className="block text-[8px] text-slate-400 text-right opacity-80 font-mono select-none">
                          {m.timestamp}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* CHATBOT DYNAMIC ACTION CHIPS (INTEGRATED INTO CURRENT SCREEN ACTIONS) */}
                  {!IsCreator && m.actionType && (
                    <div className="px-10 py-1 space-y-3">
                      
                      {/* ACTION CODE 1: SECURE LOGIN INTERACTION CARD */}
                      {m.actionType === 'login' && !user && (
                        <div className="p-4 rounded-2xl border border-white/10 bg-slate-950/80 shadow-lg space-y-3 animate-in zoom-in-95 duration-200 text-center">
                          <p className="text-[10px] text-slate-400">{isArabic ? 'سجل بحسابك بضغطة سريعة:' : 'Authenticate with your Gmail profile:'}</p>
                          <button
                            onClick={onLogin}
                            disabled={isLoggingIn}
                            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white text-slate-950 hover:bg-slate-100 py-2.5 text-xs font-bold transition cursor-pointer"
                          >
                            <svg className="h-3.5 w-3.5" version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
                              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                            </svg>
                            <span>{isLoggingIn ? (isArabic ? 'جاري الاتصال...' : 'Logging in...') : (isArabic ? 'تسجيل دخول آمن بواسطة جوجل' : 'Confirm Google Login')}</span>
                          </button>
                        </div>
                      )}

                      {/* ACTION CODE 2: MULTI-CHANNEL LINKING TOOL CHIPS */}
                      {m.actionType === 'link_channels' && (
                        <div className="p-3.5 rounded-2xl border border-white/10 bg-slate-950/80 shadow-lg space-y-3.5 animate-in zoom-in-95 duration-200">
                          <span className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider">{isArabic ? '🔗 وحدة الربط والمزامنة السريعة:' : '🔗 Instant Handle Integration Panel:'}</span>
                          
                          {/* Channel 1: YouTube */}
                          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-white/5">
                            <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-100">
                              <Youtube className="h-4 w-4 text-red-500 fill-red-500/10" />
                              YouTube
                            </span>
                            {accounts.find(a => a.platform === 'youtube')?.status === 'Connected' ? (
                              <span className="text-[9px] font-bold text-emerald-400 font-mono flex items-center gap-1">
                                <CheckCircle2 className="h-3.5 w-3.5" /> {isArabic ? 'متصل' : 'Connected'}
                              </span>
                            ) : (
                              <button
                                onClick={handleConnectYouTubeChat}
                                disabled={loadingYtChat}
                                className="rounded px-2.5 py-1 text-[9px] font-bold bg-rose-950 text-red-300 border border-red-500/20 hover:bg-red-900 transition flex items-center gap-1 cursor-pointer"
                              >
                                {loadingYtChat ? <RefreshCw className="h-2.5 w-2.5 animate-spin" /> : <Plus className="h-3 w-3" />}
                                {isArabic ? 'ربط القناة' : 'Link Channel'}
                              </button>
                            )}
                          </div>

                          {/* Channel 2: Instagram */}
                          <div className="space-y-2 p-2.5 rounded-xl bg-slate-900 border border-white/5">
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-100">
                                <Instagram className="h-4 w-4 text-pink-500" />
                                Instagram
                              </span>
                              {accounts.find(a => a.platform === 'instagram')?.status === 'Connected' ? (
                                <span className="text-[9px] font-bold text-emerald-400 font-mono flex items-center gap-1">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> @{accounts.find(a => a.platform === 'instagram')?.handle}
                                </span>
                              ) : (
                                <button
                                  onClick={() => { setLinkingPlatformChat('instagram'); setChatLinkHandle(''); }}
                                  className="rounded px-2.5 py-1 text-[9px] font-bold bg-purple-950 text-purple-300 border border-purple-500/20 hover:bg-purple-900 transition flex items-center gap-1 cursor-pointer"
                                >
                                  <Plus className="h-3 w-3" />
                                  {isArabic ? 'ربط الحساب' : 'Link Handle'}
                                </button>
                              )}
                            </div>
                            {linkingPlatformChat === 'instagram' && (
                              <div className="flex gap-1.5 pt-1.5">
                                <input
                                  type="text"
                                  required
                                  value={chatLinkHandle}
                                  onChange={(e) => setChatLinkHandle(e.target.value)}
                                  placeholder="username"
                                  className="flex-1 bg-slate-950 border border-white/10 rounded px-2.5 py-1 text-[10px] text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => submitChatLink('instagram')}
                                  className="rounded bg-purple-600 px-3 py-1 text-[10px] text-white font-bold cursor-pointer"
                                >
                                  {isArabic ? 'حفظ' : 'Save'}
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Channel 3: TikTok */}
                          <div className="space-y-2 p-2.5 rounded-xl bg-slate-900 border border-white/5">
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-1.5 text-[11px] font-bold text-slate-100">
                                <Film className="h-4 w-4 text-cyan-400" />
                                TikTok
                              </span>
                              {accounts.find(a => a.platform === 'tiktok')?.status === 'Connected' ? (
                                <span className="text-[9px] font-bold text-emerald-400 font-mono flex items-center gap-1">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> @{accounts.find(a => a.platform === 'tiktok')?.handle}
                                </span>
                              ) : (
                                <button
                                  onClick={() => { setLinkingPlatformChat('tiktok'); setChatLinkHandle(''); }}
                                  className="rounded px-2.5 py-1 text-[9px] font-bold bg-purple-950 text-purple-300 border border-purple-500/20 hover:bg-purple-900 transition flex items-center gap-1 cursor-pointer"
                                >
                                  <Plus className="h-3 w-3" />
                                  {isArabic ? 'ربط الحساب' : 'Link Handle'}
                                </button>
                              )}
                            </div>
                            {linkingPlatformChat === 'tiktok' && (
                              <div className="flex gap-1.5 pt-1.5">
                                <input
                                  type="text"
                                  required
                                  value={chatLinkHandle}
                                  onChange={(e) => setChatLinkHandle(e.target.value)}
                                  placeholder="username"
                                  className="flex-1 bg-slate-950 border border-white/10 rounded px-2.5 py-1 text-[10px] text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => submitChatLink('tiktok')}
                                  className="rounded bg-purple-600 px-3 py-1 text-[10px] text-white font-bold cursor-pointer"
                                >
                                  {isArabic ? 'حفظ' : 'Save'}
                                </button>
                              </div>
                            )}
                          </div>

                        </div>
                      )}

                      {/* ACTION CODE 3: CONVERSATIONAL VIDEO CREATOR AND CROSS PUBLISHER FLOW */}
                      {m.actionType === 'create_publish_flow' && (
                        <div className="p-4 rounded-2xl border border-white/10 bg-slate-950/80 shadow-lg space-y-4 animate-in zoom-in-95 duration-200">
                          
                          {/* Step 1: Platforms selection */}
                          {videoWizardStep === 1 && (
                            <div className="space-y-3">
                              <span className="block text-[10px] font-bold text-indigo-300 uppercase tracking-wider">{isArabic ? '١. ما هي القنوات التي ترغب بنشر الفيديو عليها؟' : '1. Which channels should we publish onto?'}</span>
                              <div className="grid grid-cols-3 gap-1.5 text-center">
                                {['instagram', 'youtube', 'tiktok'].map((p) => {
                                  const acc = accounts.find(a => a.platform === p);
                                  const isLinked = acc?.status === 'Connected';
                                  const isSelected = videoSelectedPlatforms[p as 'instagram' | 'youtube' | 'tiktok'];

                                  return (
                                    <button
                                      key={p}
                                      type="button"
                                      disabled={!isLinked}
                                      onClick={() => setVideoSelectedPlatforms(prev => ({ ...prev, [p]: !prev[p as 'instagram' | 'youtube' | 'tiktok'] }))}
                                      className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition text-[9px] font-bold ${
                                        !isLinked ? 'bg-slate-950/20 border-white/5 opacity-30 cursor-not-allowed' :
                                        isSelected ? 'bg-indigo-950/40 border-indigo-500/50 text-indigo-200 font-bold' :
                                        'bg-slate-900 border-white/5 text-slate-400 hover:border-white/10'
                                      }`}
                                    >
                                      {p === 'instagram' && <Instagram className="h-3.5 w-3.5 text-pink-400" />}
                                      {p === 'youtube' && <Youtube className="h-3.5 w-3.5 text-red-500" />}
                                      {p === 'tiktok' && <Film className="h-3.5 w-3.5 text-cyan-400" />}
                                      <span className="capitalize">{p}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              {activeConnectedCount === 0 ? (
                                <div className="p-2.5 rounded-lg bg-amber-950/20 border border-amber-500/20 text-amber-300 text-[10px] flex items-center gap-1">
                                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                  <span>{isArabic ? 'الرجاء ربط معرف واحد على الاقل أولاً' : 'Please link a channel to begin video work'}</span>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setVideoWizardStep(2)}
                                  className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 text-xs transition cursor-pointer"
                                >
                                  {isArabic ? 'المتابعة وإدخال المواصفات ◀️' : 'Continue to Prompt Specs ◀️'}
                                </button>
                              )}
                            </div>
                          )}

                          {/* Step 2: Specs input */}
                          {videoWizardStep === 2 && (
                            <div className="space-y-3">
                              <span className="block text-[10px] font-bold text-indigo-300 uppercase tracking-wider">{isArabic ? '٢. أدخل مواصفات وموضوع الفيديو المطلوب:' : '2. Enter your custom video specifications:'}</span>
                              <textarea
                                required
                                rows={3}
                                value={videoSpecsText}
                                onChange={(e) => setVideoSpecsText(e.target.value)}
                                placeholder={isArabic ? "مثال: إعلان دعائي لبيع ساعات مميزة بصوت مباشر بدون موسيقى وبصياغة تشجيعية..." : "E.g. Promotional clip for selling luxury watches, clear voiceover track..."}
                                className="w-full bg-slate-900 border border-white/5 rounded-xl p-2.5 text-[11px] text-white outline-none focus:border-indigo-500/40"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => setVideoWizardStep(1)}
                                  className="flex-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold py-2 text-xs border border-white/5 cursor-pointer"
                                >
                                  {isArabic ? 'الرجوع' : 'Back'}
                                </button>
                                <button
                                  type="button"
                                  disabled={!videoSpecsText.trim()}
                                  onClick={() => { setVideoWizardStep(3); handleDeployChatVideo(); }}
                                  className="flex-1 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold py-2 text-xs transition cursor-pointer disabled:opacity-45"
                                >
                                  {isArabic ? 'أنتج وانشر الفيديو 🚀' : 'Generate & Publish 🚀'}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Step 3: Loading Progress state */}
                          {videoWizardStep === 3 && (
                            <div className="py-4 text-center space-y-3 animate-pulse">
                              <RefreshCw className="h-6 w-6 text-purple-400 mx-auto animate-spin" />
                              <div className="space-y-1">
                                <p className="text-[11px] font-bold text-white">
                                  {isArabic ? 'جاري توليد سيناريو المشاهد والتعليق الصوتي...' : 'Generating scene storyboards and speech vocal tracks...'}
                                </p>
                                <p className="text-[9px] text-slate-500">
                                  {isArabic ? 'معالجة الفيديو وربط رمز يوتيوب الآمن بالتزامن الكلي...' : 'Finalizing video packaging and posting campaigns...'}
                                </p>
                              </div>
                            </div>
                          )}

                          {/* Step 4: Finished Telemetry Results */}
                          {videoWizardStep === 4 && publishedChatVideo && (
                            <div className="space-y-3.5 animate-in zoom-in-95 duration-200">
                              <div className="flex items-center justify-between border-b border-white/5 pb-1.5">
                                <span className="flex items-center gap-1.5 text-emerald-400 font-bold text-[10px]">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span>{isArabic ? 'تم البث المائي بنجاح!' : 'Published Successfully!'}</span>
                                </span>
                                <span className="text-[8px] text-slate-500 font-mono">
                                  ID: {publishedChatVideo.videoId}
                                </span>
                              </div>

                              <p className="text-[10px] text-slate-300 leading-relaxed font-sans">
                                <strong className="text-white">{isArabic ? 'الوصف المعتمد:' : 'Description:'}</strong>{' '}
                                {publishedChatVideo.caption}
                              </p>

                              <div className="flex flex-wrap gap-1 items-center">
                                <span className="text-[9px] text-slate-400 font-bold shrink-0">{isArabic ? 'المنصات الحية:' : 'Live Targets:'}</span>
                                {publishedChatVideo.platforms.map(p => (
                                  <span key={p} className="px-1.5 py-0.5 rounded bg-purple-950 font-mono text-[8px] text-purple-300 uppercase font-bold border border-purple-500/15">
                                    {p}
                                  </span>
                                ))}
                              </div>

                              <div className="pt-2 border-t border-white/5 flex flex-col gap-2">
                                <div className="flex items-center gap-1 text-[9px] text-cyan-400 font-mono">
                                  <Link2 className="h-3 w-3" />
                                  <span>{isArabic ? 'رابط المشاهدة المباشر:' : 'Live campaign link:'}</span>
                                </div>
                                <div className="flex items-center justify-between gap-1.5 bg-slate-900 border border-white/5 p-1 rounded-lg">
                                  <a
                                    href={publishedChatVideo.videoUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-white hover:text-cyan-400 hover:underline truncate text-[9px] font-mono select-all shrink-0 max-w-[190px]"
                                  >
                                    {publishedChatVideo.videoUrl}
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(publishedChatVideo.videoUrl);
                                      alert(isArabic ? 'تم نسخ الرابط الحسابي بنجاح!' : 'Live campaign watch URL copied!');
                                    }}
                                    className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded shrink-0 cursor-pointer"
                                  >
                                    <Share2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => setVideoWizardStep(1)}
                                className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white font-bold py-1.5 text-[10px] transition cursor-pointer text-center"
                              >
                                {isArabic ? 'صنع فيديو ترويجي إضافي 🎬' : 'Create Another Video Campaign 🎬'}
                              </button>
                            </div>
                          )}

                        </div>
                      )}

                    </div>
                  )}

                </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start animate-pulse">
                <div className="flex gap-2.5 max-w-[85%]">
                  <div className="h-8 w-8 rounded-lg bg-slate-900 border border-white/5 flex items-center justify-center">
                    <Sparkles className="h-3.5 w-3.5 text-purple-400" />
                  </div>
                  <div className="bg-slate-900/40 border border-white/5 p-3 rounded-2xl rounded-tl-none text-slate-400 text-[11px] font-medium flex items-center gap-1.5 shadow-sm">
                    <span className="h-1.5 w-1.5 bg-purple-400 rounded-full animate-bounce"></span>
                    <span className="h-1.5 w-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="h-1.5 w-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested options */}
          <div className="px-4 py-2 bg-slate-950/40 border-t border-white/5 space-y-1.5 shrink-0 max-h-[140px] overflow-y-auto">
            <span className="block text-[8px] font-mono uppercase tracking-wider text-slate-500">
              {isArabic ? 'استكشف المهام الحية المترابطة بالتطبيق:' : 'Command Center Quick Shortcuts:'}
            </span>
            <div className="flex flex-wrap gap-1">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSuggestion(s.prompt)}
                  className="text-[9px] text-slate-300 bg-slate-900 hover:bg-slate-800 border border-white/5 hover:border-purple-500/30 px-2 py-1 rounded-lg transition text-left cursor-pointer font-sans"
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>

          {/* Message input */}
          <form 
            onSubmit={handleSend} 
            className="p-3 bg-slate-950 border-t border-white/10 flex gap-2 items-center shrink-0"
          >
            <input
              type="text"
              required
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isArabic ? "اطلب تسجيل الدخول، ربط قنوات النشر، أو صنع الفيديو..." : "Command login, channel link, or video creation..."}
              className="flex-1 bg-slate-900 border border-white/5 pl-4 pr-3 py-2.5 rounded-xl text-xs text-white outline-none focus:border-purple-500/40 placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="rounded-xl bg-purple-600 hover:bg-purple-500 text-white p-2.5 disabled:opacity-45 transition cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          {/* Footer branding */}
          <div className="bg-slate-950 py-1 px-4 text-center border-t border-white/5 shrink-0">
            <p className="text-[7.5px] text-slate-500 font-mono">
              {isArabic ? 'دعم العملاء بالتكامل المباشر: tenvora@tenvora.online' : 'Support Desk Integration Node: tenvora@tenvora.online'}
            </p>
          </div>
        </div>
      )}
    </>
  );
};

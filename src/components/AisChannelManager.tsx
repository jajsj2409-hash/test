import React, { useState, useEffect } from 'react';
import { 
  Instagram, Youtube, Film, CheckCircle2, RefreshCw, Sparkles, 
  Send, Calendar, AlertCircle, Plus, Eye, BarChart3, Radio,
  Lock, ShieldCheck, Share2, Link2, TrendingUp, Compass, ArrowRight
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';

interface AisChannelManagerProps {
  isArabic?: boolean;
  user: FirebaseUser | null;
  token: string | null;
  onLogin: () => void;
  isLoggingIn?: boolean;
  accounts?: ConnectedAccount[];
  setAccounts?: React.Dispatch<React.SetStateAction<ConnectedAccount[]>>;
}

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

export const AisChannelManager: React.FC<AisChannelManagerProps> = ({ 
  isArabic = false,
  user,
  token,
  onLogin,
  isLoggingIn = false,
  accounts: propsAccounts,
  setAccounts: propsSetAccounts
}) => {
  const [localAccounts, setLocalAccounts] = useState<ConnectedAccount[]>([
    { platform: 'instagram', handle: 'tenvora_agency', status: 'Connected', followers: 12400, averageViews: 4500, title: 'Tenvora Media Agency', thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=150&auto=format&fit=crop' },
    { platform: 'youtube', handle: '', status: 'Unlinked', followers: 0, averageViews: 0 },
    { platform: 'tiktok', handle: '', status: 'Unlinked', followers: 0, averageViews: 0 },
  ]);

  const accounts = propsAccounts || localAccounts;
  const setAccounts = propsSetAccounts || setLocalAccounts;

  // Loading and flow states
  const [loadingChannel, setLoadingChannel] = useState(false);
  const [tempHandle, setTempHandle] = useState('');
  const [linkingPlatform, setLinkingPlatform] = useState<'instagram' | 'tiktok' | null>(null);
  
  // Publisher state
  const [postTitle, setPostTitle] = useState('');
  const [postPlatform, setPostPlatform] = useState<{ instagram: boolean; youtube: boolean; tiktok: boolean }>({
    instagram: true,
    youtube: false,
    tiktok: false,
  });
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [scheduledDate, setScheduledDate] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  
  // High-fidelity publishing results
  const [publishResult, setPublishResult] = useState<{
    success: boolean;
    videoId: string;
    videoUrl: string;
    platforms: string[];
    publishTime: string;
    caption: string;
  } | null>(null);

  // Auto-connect YouTube if logged-in with token
  const handleConnectYouTube = async () => {
    if (!token) return;
    setLoadingChannel(true);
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
        // Select YouTube automatically in post targets on connection
        setPostPlatform(prev => ({ ...prev, youtube: true }));
      }
    } catch (err) {
      console.error("Failed to fetch YouTube stats", err);
    } finally {
      setLoadingChannel(false);
    }
  };

  // Trigger when token updates/mounted
  useEffect(() => {
    if (token) {
      // Auto-connect YouTube stats cleanly if logged in
      const ytAcc = accounts.find(a => a.platform === 'youtube');
      if (ytAcc && ytAcc.status === 'Unlinked') {
        handleConnectYouTube();
      }
    }
  }, [token]);

  const handleLinkChannel = (platform: 'instagram' | 'tiktok') => {
    setLinkingPlatform(platform);
    setTempHandle('');
  };

  const submitLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tempHandle.trim() || !linkingPlatform) return;

    const refinedHandle = tempHandle.replace('@', '').trim();

    setAccounts(prev => prev.map(acc => {
      if (acc.platform === linkingPlatform) {
        return {
          platform: linkingPlatform,
          handle: refinedHandle,
          status: 'Connected',
          followers: Math.floor(Math.random() * 9500) + 2100,
          averageViews: Math.floor(Math.random() * 4100) + 750,
          title: `${refinedHandle.charAt(0).toUpperCase() + refinedHandle.slice(1)} Channel`,
          thumbnail: linkingPlatform === 'instagram' 
            ? 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop'
            : 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop',
          isReal: false
        };
      }
      return acc;
    }));

    // Auto toggle publishing select for this channel
    setPostPlatform(prev => ({ ...prev, [linkingPlatform]: true }));
    setLinkingPlatform(null);
  };

  const handleUnlinkChannel = (platform: 'instagram' | 'youtube' | 'tiktok') => {
    setAccounts(prev => prev.map(acc => {
      if (acc.platform === platform) {
        return { platform, handle: '', status: 'Unlinked', followers: 0, averageViews: 0 };
      }
      return acc;
    }));
    setPostPlatform(prev => ({ ...prev, [platform]: false }));
    if (platform === 'youtube' && publishResult) {
      setPublishResult(null);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim()) return;

    setIsPublishing(true);
    setPublishResult(null);

    // Identify selected channels
    const selectedPlatforms = Object.keys(postPlatform).filter(
      k => postPlatform[k as 'instagram' | 'youtube' | 'tiktok']
    );

    try {
      const response = await fetch('/api/youtube/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          token,
          title: postTitle,
          platforms: selectedPlatforms
        })
      });

      if (response.ok) {
        const data = await response.json();
        setPublishResult({
          success: true,
          videoId: data.videoId,
          videoUrl: data.videoUrl,
          platforms: selectedPlatforms,
          publishTime: data.publishTime,
          caption: data.caption
        });
        setPostTitle('');
        setSelectedFile(null);
      }
    } catch (err) {
      console.error("Failed to live publish campaign", err);
    } finally {
      setIsPublishing(false);
    }
  };

  const activeConnectedCount = accounts.filter(a => a.status === 'Connected').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10 sm:px-6">
      
      {/* Page header */}
      <div className="mb-8 text-center sm:mb-12">
        <div className="mx-auto mb-3 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 shadow-md">
          <Radio className="h-5.5 w-5.5 sm:h-6 sm:w-6 text-white animate-pulse" />
        </div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl text-center">
          {isArabic ? (
            <>إدارة وقنوات <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">بث المحتوى المترابط</span></>
          ) : (
            <>Omnichannel <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Content Manager</span></>
          )}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-slate-400 text-xs sm:text-sm leading-relaxed px-2">
          {isArabic ? (
            'افتح قنوات البث الموحدة. بمجرد تسجيل الدخول الآمن، تقوم تينفورا بقسم وسوم وقراءة إحصائيات قناتك على يوتيوب بدقة، وتمنحك أتمتة كاملة لنشر الفيديوهات بضغطة واحدة.'
          ) : (
            'Integrate your media handles. Once authorised with Google, Tenvora automatically extracts real-time YouTube statistics and implements automated cross-publishing pipelines.'
          )}
        </p>
      </div>

      {/* Access Authorization Screen Wall */}
      {!token ? (
        <div className="mx-auto max-w-xl text-center rounded-3xl bg-slate-900/40 border border-white/10 p-6 sm:p-10 shadow-2xl relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 inset-x-0 h-1bg-gradient-to-r from-purple-500 to-cyan-400"></div>
          <Lock className="h-10 w-10 text-slate-500 mx-auto mb-4 animate-pulse" />
          
          <h4 className="font-display text-base sm:text-lg font-bold text-white mb-2 leading-relaxed">
            {isArabic ? 'صلاحيات ربط قنوات النشر المتكاملة مطلوبة' : 'Cross-Channel Integration Required'}
          </h4>
          
          <p className="text-xs text-slate-400 mb-6 leading-relaxed max-w-sm mx-auto">
            {isArabic ? (
              'اربط حسابك برمز Google OAuth الآمن لتفويض تينفورا بقراءة بيانات المشتركين الواقعية ونشر المقاطع الطويلة والقصيرة Shorts مباشرة بالتزامن.'
            ) : (
              'Connect your profile via Google OAuth so our secure agent script can safely read your real-time channel statistics and deploy cross-publishing campaigns.'
            )}
          </p>

          <button
            onClick={onLogin}
            disabled={isLoggingIn}
            className="w-full sm:w-auto mx-auto flex items-center justify-center gap-2.5 rounded-xl bg-white text-slate-950 px-6 py-3.5 text-xs font-bold uppercase tracking-wider hover:bg-slate-100 transition shadow hover:scale-[1.01] active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-4.5 w-4.5">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            </svg>
            <span>{isArabic ? 'ربط وتفويض صلاحية القناة بواسطة جوجل' : 'Link & Authenticate Channels with Google'}</span>
          </button>
          
          <div className="mt-5 flex items-center justify-center gap-1.5 text-[9px] text-slate-500 font-mono">
            <span>{isArabic ? 'موثق وآمن' : 'Secured'}</span>
            <span>●</span>
            <span>YouTube Data API</span>
            <span>●</span>
            <span>{isArabic ? 'إدارة القنوات' : 'Channel Manager'}</span>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:gap-8 lg:grid-cols-12 items-start">
          
          {/* LEFT SIDEBAR: Linked Channels Info cards */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="rounded-3xl bg-slate-900/40 border border-white/10 p-5 sm:p-6 shadow-xl backdrop-blur-md">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
                {isArabic ? 'بيانات القنوات المتصلة بالمنصة' : 'Authenticated Handles'}
              </h3>

              {/* Linking Text Dialog for Instagram and TikTok */}
              {linkingPlatform && (
                <form onSubmit={submitLink} className="p-4 bg-slate-950/80 rounded-2xl border border-purple-500/20 mb-4 space-y-3 animate-in fade-in duration-200">
                  <div className="text-xs font-semibold text-purple-300">
                    {isArabic ? `ربط ومزامنة حساب ${linkingPlatform.toUpperCase()}` : `Link your ${linkingPlatform.toUpperCase()} handle`}
                  </div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-slate-500 text-xs">@</span>
                      <input
                        type="text"
                        required
                        autoFocus
                        value={tempHandle}
                        onChange={(e) => setTempHandle(e.target.value)}
                        placeholder="username"
                        className="w-full bg-slate-900 border border-white/5 rounded-xl pl-8 pr-3 py-2 text-xs text-white outline-none focus:border-purple-500/50"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-purple-600 hover:bg-purple-500 px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
                    >
                      {isArabic ? 'ربط الحساب' : 'Connect'}
                    </button>
                  </div>
                </form>
              )}

              {/* Channels List Map */}
              <div className="space-y-4">
                {accounts.map((acc) => {
                  const isLinked = acc.status === 'Connected';
                  
                  return (
                    <div 
                      key={acc.platform} 
                      className={`p-4 rounded-2xl border transition-all duration-300 ${
                        isLinked ? 'bg-slate-950/80 border-white/10' : 'bg-slate-900/20 border-white/5 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className={`h-11 w-11 flex items-center justify-center rounded-xl bg-slate-900 border ${
                            acc.platform === 'instagram' ? 'text-pink-400 border-pink-500/10' :
                            acc.platform === 'youtube' ? 'text-red-500 border-red-500/10' :
                            'text-cyan-400 border-cyan-400/10'
                          } overflow-hidden`}>
                            {isLinked && acc.thumbnail ? (
                              <img src={acc.thumbnail} alt={acc.title} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                            ) : (
                              <>
                                {acc.platform === 'instagram' && <Instagram className="h-5.5 w-5.5" />}
                                {acc.platform === 'youtube' && <Youtube className="h-5.5 w-5.5" />}
                                {acc.platform === 'tiktok' && <Film className="h-5.5 w-5.5" />}
                              </>
                            )}
                          </div>
                          <div>
                            <div className="capitalize text-xs font-bold text-white flex items-center gap-1.5">
                              {acc.platform}
                              {isLinked && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 fill-current" />}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5 truncate max-w-[140px]">
                              {isLinked ? `@${acc.handle}` : (isArabic ? 'انتظار الربط' : 'Disconnected')}
                            </div>
                          </div>
                        </div>

                        {isLinked ? (
                          <button
                            onClick={() => handleUnlinkChannel(acc.platform)}
                            className="rounded-lg bg-slate-900 border border-white/5 hover:bg-rose-950/40 px-2.5 py-1 text-[10px] font-medium text-slate-400 hover:text-rose-400 transition cursor-pointer min-h-[32px] sm:min-h-[auto]"
                          >
                            {isArabic ? 'إلغاء الربط' : 'Unlink'}
                          </button>
                        ) : (
                          <>
                            {acc.platform === 'youtube' ? (
                              <button
                                onClick={handleConnectYouTube}
                                disabled={loadingChannel}
                                className="rounded-lg bg-red-950 border border-red-500/20 hover:bg-red-900 px-3 py-1.5 text-[10px] font-bold text-red-300 hover:text-white transition cursor-pointer flex items-center gap-1 min-h-[32px] sm:min-h-[auto]"
                              >
                                {loadingChannel ? (
                                  <RefreshCw className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Youtube className="h-3.5 w-3.5" />
                                )}
                                <span>{isArabic ? 'ربط يوتيوب' : 'Link Channel'}</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => handleLinkChannel(acc.platform as 'instagram' | 'tiktok')}
                                className="rounded-lg bg-purple-950 border border-purple-500/20 hover:bg-purple-900 px-3 py-1.5 text-[10px] font-bold text-purple-300 hover:text-white transition cursor-pointer min-h-[32px] sm:min-h-[auto]"
                              >
                                {isArabic ? 'ربط المعرف' : 'Link Profile'}
                              </button>
                            )}
                          </>
                        )}
                      </div>

                      {isLinked && (
                        <div className="grid grid-cols-2 gap-2 mt-3.5 pt-3 border-t border-white/5 text-center">
                          <div className="p-2 bg-slate-900/30 rounded-xl border border-white/5">
                            <span className="block font-mono text-xs font-bold text-white leading-none">
                              {acc.followers >= 1000 ? (acc.followers / 1000).toFixed(1) + 'k' : acc.followers}
                            </span>
                            <span className="text-[9px] text-slate-500 mt-1 block">
                              {acc.platform === 'youtube' ? (isArabic ? 'مشترك بالقناة' : 'Subscribers') : (isArabic ? 'متابع' : 'Followers')}
                            </span>
                          </div>
                          <div className="p-2 bg-slate-900/30 rounded-xl border border-white/5">
                            <span className="block font-mono text-xs font-bold text-purple-400 leading-none">
                              {acc.averageViews}
                            </span>
                            <span className="text-[9px] text-slate-500 mt-1 block font-medium">
                              {isArabic ? 'معدل المشاهدة' : 'Avg Views'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Platform Network analytics */}
            <div className="rounded-3xl bg-slate-900/40 border border-white/10 p-5 sm:p-6 shadow-xl backdrop-blur-md space-y-4">
              <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <BarChart3 className="h-4.5 w-4.5 text-cyan-400" />
                {isArabic ? 'الملخص البياني الواقعي للمنصات' : 'Sync Channel Analytics'}
              </h3>

              <div className="space-y-4 pt-1">
                <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-white/5 flex items-center justify-between gap-2 text-xs">
                  <div className="space-y-0.5">
                    <span className="block text-slate-500 text-[10px] uppercase font-mono tracking-wider">{isArabic ? 'إجمالي المتابعين والمشتركين' : 'Unified Audience reach'}</span>
                    <span className="text-xl font-mono font-bold text-white leading-none">
                      {accounts.reduce((tot, current) => tot + current.followers, 0).toLocaleString()}
                    </span>
                  </div>
                  <TrendingUp className="h-6 w-6 text-emerald-400 shrink-0" />
                </div>

                <div className="p-3.5 rounded-2xl bg-indigo-950/20 border border-indigo-500/10 text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
                  <span className="block font-bold text-indigo-300 flex items-center gap-1">
                    <Compass className="h-4 w-4" />
                    <span>{isArabic ? '💡 توصيات النشر الممتازة' : '💡 Omnichannel Strategic insight'}</span>
                  </span>
                  {isArabic ? (
                    'لقد قرأنا حسابك بنجاح. نشر مقاطع ريلز وفيديوهات قصيرة YouTube Shorts خالية تماماً من الموسيقى بالتزامن يعزز المبيعات بنسبة تصل إلى ٣٢٪ بسبب خوارزمية الاحتفاظ بالعملاء الحالية.'
                  ) : (
                    'Your active channels are synchronized. Synchronizing high-impact music-free segments generates high audience retention rates (+32% organic exposure).'
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COL: Omnichannel Content Scheduler uploader */}
          <div className="lg:col-span-7 rounded-3xl bg-slate-900/40 border border-white/10 p-5 sm:p-6 shadow-xl backdrop-blur-md">
            <div className="flex items-center gap-2 mb-5 pb-3 border-b border-white/5">
              <Send className="h-4.5 w-4.5 text-purple-400" />
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                {isArabic ? 'بوابة وجدولة البث والتوحيد التلقائي' : 'Omnichannel Publisher'}
              </h4>
            </div>

            <form onSubmit={handlePublish} className="space-y-4 text-xs sm:text-sm">
              
              {/* Main caption text box */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-widest">
                  {isArabic ? 'محتوى الفيديو والتسمية التوضيحية (التعليق)' : 'Campaign Video Captions & Prompts'}
                </label>
                <textarea
                  required
                  rows={4}
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder={isArabic ? "ادخل النص، الفكرة، أو تفاصيل الإعلان الذي ترغب بتوليده ومزامنته فوراً..." : "Enter descriptive details, text templates or hashtag structures to publish..."}
                  className="w-full bg-slate-950 rounded-2xl border border-white/5 p-4 text-slate-200 outline-none focus:border-purple-500/40 text-xs sm:text-xs leading-relaxed"
                />
              </div>

              {/* Target Networks selection switcher */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-widest">
                  {isArabic ? 'اختر قنوات النشر المتزامنة' : 'Select Target Network Syndications'}
                </label>
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  {['instagram', 'youtube', 'tiktok'].map((platform) => {
                    const acc = accounts.find(a => a.platform === platform);
                    const isLinked = acc?.status === 'Connected';
                    const isSelected = postPlatform[platform as 'instagram' | 'youtube' | 'tiktok'];

                    return (
                      <button
                        key={platform}
                        type="button"
                        disabled={!isLinked}
                        onClick={() => setPostPlatform(prev => ({ ...prev, [platform]: !prev[platform as 'instagram' | 'youtube' | 'tiktok'] }))}
                        className={`p-2.5 sm:p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition text-center cursor-pointer min-h-[70px] justify-center ${
                          !isLinked ? 'bg-slate-950/20 border-white/5 opacity-30 cursor-not-allowed' :
                          isSelected ? 'bg-purple-950/40 border-purple-500/50 text-purple-200' :
                          'bg-slate-950 border-white/5 hover:border-white/10 text-slate-400'
                        }`}
                      >
                        {platform === 'instagram' && <Instagram className="h-4.5 w-4.5" />}
                        {platform === 'youtube' && <Youtube className="h-4.5 w-4.5" />}
                        {platform === 'tiktok' && <Film className="h-4.5 w-4.5" />}
                        <span className="capitalize text-[10px] font-bold">{platform}</span>
                        <span className="text-[8px] font-mono block tracking-tight opacity-85">
                          {isLinked ? (isArabic ? 'متصل' : 'Active') : (isArabic ? 'غير مربوط' : 'Disabled')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Media assets loader simulation */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-widest">
                  {isArabic ? 'ملف الوسائط والسيناريو المصور المرفق' : 'Visual Media Creative'}
                </label>
                <div className="border border-dashed border-white/10 rounded-2xl bg-slate-950 p-5 text-center text-slate-400 space-y-3 cursor-pointer hover:border-purple-500/30 transition flex flex-col items-center">
                  {selectedFile ? (
                    <div className="relative w-full max-w-[150px] aspect-video rounded-xl bg-slate-900 border border-white/10 overflow-hidden flex items-center justify-center animate-in zoom-in duration-200">
                      <img src={selectedFile} alt="Chosen template creative" className="object-cover w-full h-full" />
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                        className="absolute top-1.5 right-1.5 bg-black/60 text-white rounded-full p-1 hover:bg-black"
                      >
                        <Plus className="h-3.5 w-3.5 rotate-45" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Plus className="h-7 w-7 text-purple-400 animate-bounce" />
                      <div>
                        <p className="font-semibold text-[11px] text-white">
                          {isArabic ? 'اسحب ملف الفيديو الترويجي هنا أو اختر ملفاً' : 'Drag & drop video creative or click to browse'}
                        </p>
                        <p className="text-[9px] text-slate-500 mt-1">MP4, MOV up to 100MB (9:16 vertical ratio optimized)</p>
                      </div>
                    </>
                  )}
                  
                  {/* Quick select templates */}
                  <div className="pt-2 flex gap-2">
                    {[
                      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=100&auto=format&fit=crop",
                      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?q=80&w=100&auto=format&fit=crop",
                      "https://images.unsplash.com/photo-1600132806370-bf17e65e942f?q=80&w=100&auto=format&fit=crop"
                    ].map((url, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setSelectedFile(url); }}
                        className="h-8 w-12 rounded bg-slate-850 hover:scale-105 border border-white/5 transition object-cover overflow-hidden cursor-pointer"
                      >
                        <img src={url} alt="creative assets" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Schedule time setup */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-widest">
                    {isArabic ? 'جدولة موعد النشر البث' : 'Post Schedule Time'}
                  </label>
                  <div className="relative flex items-center">
                    <Calendar className="absolute left-3 h-4 w-4 text-slate-500" />
                    <input
                      type="datetime-local"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full bg-slate-950 border border-white/5 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-purple-500/40 min-h-[38px]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-widest">
                    {isArabic ? 'نوع الحملة الإعلانية' : 'Campaign Run Mode'}
                  </label>
                  <select className="w-full bg-slate-950 border border-white/5 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none focus:border-purple-500/30 min-h-[38px]">
                    <option value="organic">{isArabic ? 'تفاعل طبيعي (Organic)' : 'Organic Post'}</option>
                    <option value="sponsor">{isArabic ? 'تفجير إعلانات ترويجي (Sponsor)' : 'Sponsored Broadcast'}</option>
                  </select>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isPublishing || !postTitle.trim() || activeConnectedCount === 0}
                className="w-full rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 font-bold py-3.5 text-white transition flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-40 animate-pulse-subtle min-h-[44px]"
              >
                {isPublishing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>{isArabic ? 'جاري بث ونشر المحتوى في الوقت الفعلي مائياً...' : 'Deploying omnichannel publish commands...'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 fill-current text-white shrink-0" />
                    <span>
                      {isArabic 
                        ? 'بث وجدولة المحتوى على المنصات المتصلة الآن' 
                        : 'Schedule & Cross-Publish Content Now'}
                    </span>
                  </>
                )}
              </button>

              {/* Connected warn */}
              {activeConnectedCount === 0 && (
                <div className="rounded-xl border border-amber-500/20 bg-amber-950/40 p-3.5 flex items-center gap-2 text-amber-300 text-xs sm:text-xs">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                  <span>
                    {isArabic 
                      ? 'الرجاء ربط معرف واحد على الأكثر من القائمة الجانبية (مثل ربط يوتيوب بواسطة جوجل) لتفعيل بوابات النشر.' 
                      : 'Please connect at least one channel from the left sidebar to activate the publisher.'}
                  </span>
                </div>
              )}

              {/* SUCCESS GORGEOUS TELEMETRY LOG CARD OUTPUT */}
              {publishResult && (
                <div className="rounded-2xl border border-emerald-500/20 bg-slate-950/90 p-5 mt-4 text-xs space-y-3 shadow animate-in zoom-in-95 duration-200">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{isArabic ? 'تم النشر والمزامنة بنجاح تام!' : 'Published Successfully!'}</span>
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      ID: {publishResult.videoId}
                    </span>
                  </div>

                  <div className="space-y-1 text-slate-400 leading-relaxed font-sans">
                    <p>
                      <strong className="text-white">{isArabic ? 'نص الحملة:' : 'Caption text:'}</strong>{' '}
                      {publishResult.caption}
                    </p>
                    <p className="flex flex-wrap gap-1.5 items-center mt-2.5">
                      <strong className="text-white shrink-0">{isArabic ? 'المنصات النشطة:' : 'Active targets:'}</strong>{' '}
                      {publishResult.platforms.map(p => (
                        <span key={p} className="px-2 py-0.5 rounded-md bg-purple-950/60 font-mono text-[9px] text-purple-300 uppercase font-bold border border-purple-500/15">
                          {p}
                        </span>
                      ))}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-[11px]">
                    <div className="flex items-center gap-1.5 font-mono text-cyan-400 tracking-tight shrink-0">
                      <Link2 className="h-3.5 w-3.5" />
                      <span>{isArabic ? 'رابط البث الحي المباشر:' : 'Generated Watch link:'}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 bg-slate-900 border border-white/5 p-1.5 rounded-lg flex-1 justify-between max-w-full overflow-hidden">
                      <a 
                        href={publishResult.videoUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-white hover:text-cyan-400 hover:underline truncate max-w-[210px] font-mono select-all shrink-0"
                      >
                        {publishResult.videoUrl}
                      </a>
                      
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(publishResult.videoUrl);
                          alert(isArabic ? "تم نسخ الرابط الحسابي بنجاح!" : "Copied live campaign watch link to clipboard!");
                        }}
                        className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded shrink-0 cursor-pointer"
                        title="Copy Live URL"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </form>
          </div>

        </div>
      )}

    </div>
  );
};

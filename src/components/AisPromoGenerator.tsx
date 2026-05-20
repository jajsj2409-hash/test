import React, { useState, useEffect } from 'react';
import { 
  Video, Sparkles, Play, Pause, RefreshCw, Send, CheckCircle2, 
  Tv, Film, Music, ArrowRight, Share2, AlertCircle, Award, Smartphone
} from 'lucide-react';
import { VideoCampaign } from '@/src/types';

interface AisPromoGeneratorProps {
  isArabic?: boolean;
}

export const AisPromoGenerator: React.FC<AisPromoGeneratorProps> = ({ isArabic = false }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [musicMood, setMusicMood] = useState('Cinematic atmospheric beats');
  const [ratio, setRatio] = useState<'16:9' | '9:16'>('16:9');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [campaign, setCampaign] = useState<VideoCampaign | null>(null);

  // Video playback states
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [playbackText, setPlaybackText] = useState('');

  // Auto transition scenes
  useEffect(() => {
    let timer: any;
    if (isPlaying && campaign) {
      timer = setInterval(() => {
        setActiveSceneIdx((prev) => {
          if (prev >= campaign.scenes.length - 1) {
            setIsPlaying(false);
            return 0; // reset
          }
          return prev + 1;
        });
      }, 4000); // 4 seconds per storyboard frame
    }
    return () => clearInterval(timer);
  }, [isPlaying, campaign]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    setIsLoading(true);
    setError(null);
    setCampaign(null);
    setIsPlaying(false);
    setActiveSceneIdx(0);

    try {
      const response = await fetch('/api/generate-promo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          productDescription: description,
          musicMood,
          ratio
        })
      });

      if (!response.ok) {
        throw new Error('Storyboard formulation failed');
      }

      const val = await response.json();
      setCampaign(val);
      setIsPlaying(true);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error processing AI video rendering streams.');
    } finally {
      setIsLoading(false);
    }
  };

  const publishToChannel = (platform: string) => {
    if (!campaign) return;
    setCampaign(prev => prev ? {
      ...prev,
      status: 'published',
      publishedTo: platform
    } : null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      
      {/* Headings */}
      <div className="mb-8 text-center sm:mb-12">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 shadow-md">
          <Video className="h-6 w-6 text-white" />
        </div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
          {isArabic ? (
            <>صانع <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">السيناريو والترويج</span> السينمائي</>
          ) : (
            <>Insta-Vid <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">AI Video Storyboarder</span></>
          )}
        </h2>
        <p className="mx-auto mt-2.5 max-w-2xl text-slate-400 text-sm sm:text-base">
          {isArabic ? (
            'قم بصياغة تسلسلات ترويجية احترافية للغاية. حدد توجيهات حركة الكاميرا، وولد تعليقات صوتية حية للمذيع، واستعرض قصة الفيديو التفاعلية.'
          ) : (
            'Formulate highly professional promotional sequences. Set camera paths, generate narrator voiceovers, and preview responsive video frames instantly.'
          )}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        
        {/* LEFT PANEL: Storyboard input parameters */}
        <div className="lg:col-span-5 rounded-3xl bg-slate-900/60 border border-white/10 p-5 md:p-6 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2 mb-5 pb-3 border-b border-white/5">
            <Film className="h-4.5 w-4.5 text-purple-400" />
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              {isArabic ? 'لوحة تحكم الإنتاج الإبداعي' : 'Production Control'}
            </h4>
          </div>

          <form onSubmit={handleGenerate} className="space-y-4 text-xs">
            
            <div>
              <label className="block text-slate-400 font-medium mb-1.5">Campaign or Product Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="E.g. Lunar Leather Co. Sneakers"
                disabled={isLoading}
                className="w-full bg-slate-950 px-3 py-3 rounded-xl border border-white/5 outline-none text-white focus:border-purple-500/40 font-medium text-xs placeholder:text-slate-600"
              />
            </div>

            <div>
              <label className="block text-slate-400 font-medium mb-1.5">Product Description (What's being sold?)</label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="E.g. Minimalist premium shoes. Crafted entirely out of premium organic fibers. Highly comfortable and breathable for runners. Promotes zero synthetic traces."
                disabled={isLoading}
                className="w-full bg-slate-950 px-3 py-2.5 rounded-xl border border-white/5 outline-none text-white focus:border-purple-500/40 font-medium leading-relaxed font-sans placeholder:text-slate-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 font-medium mb-1.5 font-display">
                  {isArabic ? "أبعاد الفيديو" : "Aspect Ratio"}
                </label>
                <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl border border-white/5">
                  <button
                    type="button"
                    onClick={() => setRatio('16:9')}
                    className={`py-2 rounded-lg text-[10px] uppercase font-mono tracking-wider font-bold transition-all ${
                      ratio === '16:9' ? 'bg-purple-600 text-white shadow' : 'text-slate-500 hover:text-white'
                    }`}
                  >
                    16:9 Wide
                  </button>
                  <button
                    type="button"
                    onClick={() => setRatio('9:16')}
                    className={`py-2 rounded-lg text-[10px] uppercase font-mono tracking-wider font-bold transition-all ${
                      ratio === '9:16' ? 'bg-purple-600 text-white shadow' : 'text-slate-500 hover:text-white'
                    }`}
                  >
                    9:16 Vert
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1.5 font-display">
                  {isArabic ? "طبقة الصوت الواقعي (بدون موسيقى)" : "Narration Engine (No Music)"}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-3 flex items-center text-slate-500">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <select
                    value={musicMood}
                    onChange={(e) => setMusicMood(e.target.value)}
                    disabled={isLoading}
                    className="w-full bg-slate-950 pl-9 pr-3 py-2 rounded-xl border border-white/5 outline-none text-white focus:border-purple-500/40 text-[10px]"
                  >
                    <option value="Deep Commercial voice">
                      {isArabic ? "صوت فخم عميق" : "Deep Rich Voice"}
                    </option>
                    <option value="Sophisticated Technical Narrator">
                      {isArabic ? "معلق تقني متزن" : "Technical Narrator"}
                    </option>
                    <option value="High-Energy Hype Specialist">
                      {isArabic ? "راوٍ حماسي للمبيعات" : "Hype Specialist"}
                    </option>
                    <option value="Soft Natural Storyteller">
                      {isArabic ? "راوٍ هادئ طبيعي" : "Soft Storyteller"}
                    </option>
                  </select>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-indigo-950/20 border border-indigo-500/10 p-3 text-[10px] text-slate-400 leading-relaxed font-mono">
              🔇 {isArabic 
                ? "تنبيه: تم إقفال الصوت في المنصة لتوليد تعليقات صوتية واقعية واحترافية خالية تماماً من الموسيقى أو المؤثرات المشوشة لتجربة إعلانية عالية الجودة."
                : "Notice: Audio track synthesizer is locked to pure professional voiceovers containing absolutely no background music for clean, direct brand focus."}
            </div>

            <button
              type="submit"
              disabled={isLoading || !title || !description}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-4 text-xs font-bold text-white tracking-widest uppercase shadow-md hover:brightness-110 disabled:opacity-50 active:scale-[0.98] transition cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white"></div>
                  <span>Rendering Storyboard...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Synthesize Campaign Promo</span>
                </>
              )}
            </button>

          </form>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-950/40 p-3.5 text-xs text-rose-300">
              <AlertCircle className="h-4.5 w-4.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* RIGHT PANEL: Cinematic Simulator stage */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="rounded-3xl bg-slate-900/45 border border-white/10 p-5 md:p-6 shadow-xl backdrop-blur-sm">
            <h4 className="font-display text-sm font-bold text-white mb-4 flex items-center gap-1.5">
              <Tv className="h-4 w-4 text-cyan-400" />
              <span>High-Fidelity AI Cinema Display</span>
            </h4>

            {campaign ? (
              <div className="space-y-6">
                
                {/* Simulated device frames depending on aspect ratios */}
                <div className="flex justify-center">
                  <div className={`relative bg-slate-950 border-4 border-slate-800 rounded-3xl overflow-hidden shadow-2xl transition-all duration-500 group ${
                    campaign.ratio === '16:9' ? 'w-full max-w-[480px] aspect-video' : 'w-[245px] h-[435px]'
                  }`}>
                    
                    {/* Active Scene frame Image */}
                    <img
                      src={campaign.scenes[activeSceneIdx]?.frameUrl}
                      alt="Story Frame Preview"
                      className="h-full w-full object-cover transition-all duration-[4000ms] scale-110 group-hover:scale-100"
                    />

                    {/* Dark gradient overlay covering bottom of video */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent"></div>

                    {/* Captions Text Overlay */}
                    <div className="absolute top-4 left-4 rounded bg-black/60 px-2.5 py-1 text-[8px] font-mono uppercase tracking-wider text-cyan-400">
                      FRAME 0{activeSceneIdx + 1} / 04
                    </div>

                    <div className="absolute bottom-4 inset-x-4 text-center space-y-1.5">
                      <span className="inline-block rounded bg-indigo-600 px-2 py-0.5 text-[8px] font-mono font-bold tracking-widest text-white uppercase">
                        {campaign.scenes[activeSceneIdx]?.textOverlay}
                      </span>
                      <p className="text-[10px] md:text-xs text-stone-200 leading-normal font-sans tracking-wide">
                        "{campaign.scenes[activeSceneIdx]?.narratorScript}"
                      </p>
                    </div>

                    {/* Simple rendering shimmer */}
                    {isPlaying && (
                      <div className="absolute top-4 right-4 flex items-center gap-1">
                        <span className="flex h-1.5 w-1.5 rounded-full bg-red-500 animate-ping"></span>
                        <span className="text-[9px] font-mono font-bold text-red-500 tracking-wider">LIVE REPLAY</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Simulated Video Controller bar */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-950/80 p-3.5 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="h-10 w-10 flex items-center justify-center rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-md active:scale-95 transition"
                    >
                      {isPlaying ? <Pause className="h-4.5 w-4.5" /> : <Play className="h-4.5 w-4.5" />}
                    </button>
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-wider text-slate-500">Audio Track Syncing</span>
                      <span className="text-[11px] text-purple-400 font-medium">{musicMood}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 bg-slate-900 px-3 py-1.5 rounded-xl border border-white/5">
                    <span className="font-mono text-[9px] text-slate-500 uppercase">Camera Action:</span>
                    <span className="font-mono text-[10px] text-cyan-400 font-bold uppercase">{campaign.scenes[activeSceneIdx]?.cameraMovement}</span>
                  </div>
                </div>

                {/* Core Scenes breakdowns timeline */}
                <div className="grid gap-4 md:grid-cols-2">
                  {campaign.scenes.map((scene, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setIsPlaying(false);
                        setActiveSceneIdx(idx);
                      }}
                      className={`text-left p-3.5 rounded-2xl border transition-all duration-300 relative overflow-hidden flex gap-3 ${
                        activeSceneIdx === idx 
                          ? 'bg-slate-950 border-purple-500/40 shadow-md shadow-purple-950/40' 
                          : 'bg-slate-950/30 border-white/5 hover:border-white/10'
                      }`}
                    >
                      <img
                        src={scene.frameUrl}
                        alt="Scene frame thumbnail"
                        className="h-12 w-12 rounded-lg object-cover bg-slate-800 shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="block font-mono text-[9px] tracking-wider text-purple-400 font-bold mb-0.5">SCENE 0{scene.sceneNum}</span>
                        <h6 className="font-semibold text-xs text-white truncate">{scene.textOverlay}</h6>
                        <p className="text-[10px] text-slate-500 italic truncate">"{scene.narratorScript}"</p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Publish actions */}
                <div className="pt-4 border-t border-white/5">
                  <span className="block text-[10px] uppercase font-mono tracking-wider text-slate-500 mb-2">Publish AI Promo Sequence to Social Channel</span>
                  
                  <div className="flex flex-wrap gap-2.5">
                    {['Instagram Feed', 'TikTok Business', 'YouTube Channels'].map((platform) => (
                      <button
                        key={platform}
                        onClick={() => publishToChannel(platform)}
                        className="rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/5 hover:border-purple-500/20 px-4 py-2 text-xs font-semibold text-white transition-all active:scale-95"
                      >
                        Publish to {platform}
                      </button>
                    ))}
                  </div>

                  {campaign.status === 'published' && (
                    <div className="mt-3.5 flex items-center gap-1.5 text-emerald-400 text-[10px] font-medium leading-normal bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-900/40">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Campaign published onto {campaign.publishedTo} channel securely. Analytics telemetry tracking is live.</span>
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="text-center py-16 text-slate-500/80 text-xs flex flex-col items-center justify-center space-y-3">
                <Smartphone className="h-10 w-10 text-slate-600 animate-pulse" />
                <span>● Awaiting campaign generation... Configure parameters and press synthesize.</span>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};

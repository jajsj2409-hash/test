import React from 'react';
import { LogOut, Moon, Globe } from 'lucide-react';
import { User } from 'firebase/auth';

interface AisNavbarProps {
  user: User | null;
  token: string | null;
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onLogin: () => void;
  onLogout: () => void;
  isLoggingIn: boolean;
  isArabic: boolean;
  setIsArabic: (val: boolean) => void;
}

export const AisNavbar: React.FC<AisNavbarProps> = ({
  user,
  token,
  currentTab,
  setCurrentTab,
  onLogin,
  onLogout,
  isLoggingIn,
  isArabic,
  setIsArabic,
}) => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-blue-900/10 bg-slate-950/70 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setCurrentTab('showcase')}>
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-slate-400 via-blue-200 to-slate-200 p-0.5 shadow-lg shadow-blue-500/10">
            <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-950">
              <Moon className="h-5 w-5 text-blue-200 animate-pulse" />
            </div>
            <span className="absolute -top-1 -right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-300 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-200"></span>
            </span>
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
              TENVORA <span className="bg-gradient-to-r from-purple-400 to-cyan-300 bg-clip-text text-transparent font-extrabold font-mono tracking-wider">AGENCY</span>
            </h1>
            <p className="font-mono text-[9px] text-blue-300/80 tracking-widest uppercase">
              {isArabic ? 'نظام تينفورا الموحد لإدارة المحتوى والحملات' : 'Tenvora Unified Content & Campaign System'}
            </p>
          </div>
        </div>

        {/* Global Navigation Tabs (Fully public ones, layouts contain safe gates) */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-900/40 p-1 rounded-xl border border-white/5 backdrop-blur-xl">
          {[
            { id: 'showcase', label: isArabic ? 'الصفحة الرئيسية' : 'Agency Hub' },
            { id: 'analyzer', label: isArabic ? 'تخطيط إنستجرام' : 'Instagram Strategy' },
            { id: 'integrations', label: isArabic ? 'إدارة القنوات' : 'Channel Manager' },
            { id: 'gmail', label: isArabic ? 'تنسيق جيميل' : 'Gmail Coordinator' },
            { id: 'promo', label: isArabic ? 'قصص الفيديو الترويجية' : 'Video Storyboards' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium tracking-wide transition-all duration-300 ${
                currentTab === tab.id
                  ? 'bg-gradient-to-r from-slate-800 to-slate-950 text-blue-200 border border-white/10 shadow-md shadow-blue-950/40'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Authentication & Language Controls */}
        <div className="flex items-center gap-3">
          
          {/* Elegant Language Switcher Button */}
          <button
            onClick={() => setIsArabic(!isArabic)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900/60 hover:bg-slate-800/90 border border-white/10 hover:border-blue-400/30 text-slate-300 hover:text-white transition-all text-xs font-semibold cursor-pointer"
            title={isArabic ? 'Switch to English' : 'التحويل للغة العربية'}
          >
            <Globe className="h-3.5 w-3.5 text-blue-300 animate-spin-slow" />
            <span className="font-semibold text-[11px] tracking-wide">
              {isArabic ? 'EN' : 'العربية'}
            </span>
          </button>

          {user ? (
            <div className="flex items-center gap-3 bg-slate-900/40 pl-3 pr-1.5 py-1 rounded-full border border-white/5 backdrop-blur-xl">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-semibold text-white truncate max-w-[120px]">
                  {user.displayName || 'Creator'}
                </span>
                <span className="font-mono text-[9px] text-blue-300 font-medium">
                  {token ? (isArabic ? 'تم ربط جيميل' : 'Gmail Connected') : (isArabic ? 'نطاق محدود' : 'Limited Scope')}
                </span>
              </div>
              
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Avatar'}
                  className="h-8 w-8 rounded-full border border-blue-500/30 object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-slate-700 to-slate-900 text-white font-bold text-xs uppercase leading-none border border-white/10">
                  {user.displayName?.charAt(0) || 'U'}
                </div>
              )}

              <button
                onClick={onLogout}
                title={isArabic ? 'قطع الاتصال بجوجل' : 'Disconnect Google'}
                className="p-1.5 hover:bg-slate-800 rounded-full text-slate-400 hover:text-rose-400 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onLogin}
              disabled={isLoggingIn}
              className="group relative flex items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-950 shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-white opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-4 w-4 relative z-10">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
              </svg>
              <span className="relative z-10 text-[13px]">
                {isLoggingIn ? (isArabic ? 'جاري الاتصال...' : 'Connecting...') : (isArabic ? 'تسجيل بواسطة جوجل' : 'Sign in with Google')}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Selector (Fully public, no Admin link) */}
      <div className="md:hidden flex items-center justify-around border-t border-white/5 py-2.5 bg-slate-950/95 overflow-x-auto min-w-[320px]">
        {[
          { id: 'showcase', label: isArabic ? 'الرئيسية' : 'Hub' },
          { id: 'analyzer', label: isArabic ? 'إنستجرام' : 'Strategy' },
          { id: 'integrations', label: isArabic ? 'القنوات' : 'Channels' },
          { id: 'gmail', label: isArabic ? 'جيميل' : 'Outreach' },
          { id: 'promo', label: isArabic ? 'فيديو' : 'Video' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCurrentTab(tab.id)}
            className={`px-3 py-1 rounded-md text-[11px] font-semibold shrink-0 ${
              currentTab === tab.id
                ? 'bg-slate-800 text-blue-200 border border-white/10'
                : 'text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </header>
  );
};

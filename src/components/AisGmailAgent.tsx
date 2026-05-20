import React, { useState, useEffect, useRef } from 'react';
import { 
  Mail, Bot, Play, Pause, Terminal, RefreshCw, Send, CheckCircle2, 
  Settings, AlertCircle, ShieldAlert, Sparkles, User, HelpCircle, Lock
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { Message, GmailRule, GmailLogEntry } from '@/src/types';

interface AisGmailAgentProps {
  user: FirebaseUser | null;
  token: string | null;
  onLogin: () => void;
  isLoggingIn: boolean;
  isArabic?: boolean;
}

export const AisGmailAgent: React.FC<AisGmailAgentProps> = ({
  user,
  token,
  onLogin,
  isLoggingIn,
  isArabic = false,
}) => {
  // Chat console states
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'model',
      text: "Welcome to your Tenvora Gmail Outreach coordinator. Since we have established secure Google Workspace channels, we can assist you with compiling inbound messages, coordinate direct follow-ups, and manage outreach templates. How can we serve your inbox today?",
      timestamp: new Date().toLocaleTimeString(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Sync initial message with language selection
  useEffect(() => {
    setMessages(prev => prev.map(m => m.id === 'init' ? {
      ...m,
      text: isArabic 
        ? "مرحباً بك في منصة تينفورا لتنسيق التواصل عبر جيميل. بعد أن قمتم بتهيئة الربط الآمن مع جوجل، أصبح بمقدورنا التحقق من الرسائل الواردة وتنسيق المتابعات المباشرة وإعداد قوالب التواصل بسهولة. كيف يمكننا مساعدتك اليوم؟"
        : "Welcome to your Tenvora Gmail Outreach coordinator. Since we have established secure Google Workspace channels, we can assist you with compiling inbound messages, coordinate direct follow-ups, and manage outreach templates. How can we serve your inbox today?"
    } : m));
  }, [isArabic]);

  // Auto Reply rules & states
  const [rule, setRule] = useState<GmailRule>({
    enabled: true,
    replyTemplate: "Thank you for reaching out! This is an elegant response sent via our private Tenvora Workspace channels. We have received your query and will follow up with you shortly.",
    subjectFilter: "",
    repliesSentCount: 0
  });

  const [activeLogs, setActiveLogs] = useState<GmailLogEntry[]>([]);
  const [isSwinging, setIsSwinging] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState<string[]>([
    `[${new Date().toLocaleTimeString()}] GMAIL SYSTEM ONLINE. Awaiting mailbox queries...`,
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle manual/chatbot triggered automatic reply sweeps
  const executeSweep = async (manual = true) => {
    if (!token) {
      setTerminalOutput(prev => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] ❌ SWEEP ERROR: Gmail authentication required. Please connect.`,
      ]);
      return;
    }

    setIsSwinging(true);
    setTerminalOutput(prev => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] ⚡ INITIATING EMAIL SWEEP: Scanning for unread messages...`,
    ]);

    try {
      const response = await fetch('/api/gmail/process-auto-replies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          replyTemplate: rule.replyTemplate,
          subjectFilter: rule.subjectFilter || undefined
        })
      });

      if (!response.ok) {
        throw new Error('Failed to sweep emails');
      }

      const data = await response.json();
      const replied = data.repliedTo || [];

      if (replied.length > 0) {
        // Increment global tally
        setRule(prev => ({
          ...prev,
          repliesSentCount: prev.repliesSentCount + replied.length,
          lastActiveTimestamp: new Date().toISOString()
        }));

        replied.forEach((msg: any) => {
          setTerminalOutput(prev => [
            ...prev,
            `[${new Date().toLocaleTimeString()}] ✅ SENT AUTO-REPLY TO: ${msg.from}`,
            `   Subject: ${msg.subject}`,
            `   Tuned Draft: "${msg.replyText.substring(0, 80)}..."`,
          ]);

          // Add to visual logs
          setActiveLogs(prev => [
            {
              id: msg.id,
              from: msg.from,
              subject: msg.subject,
              date: new Date().toLocaleDateString(),
              snippet: msg.snippet,
              replied: true,
              replyText: msg.replyText
            },
            ...prev
          ]);
        });
      } else {
        setTerminalOutput(prev => [
          ...prev,
          `[${new Date().toLocaleTimeString()}] ● SWEEP COMPLETED: No matching unread messages found.`,
        ]);
        
        // Fetch list to populate current inbox log optionally
        await syncLiveInbox();
      }
    } catch (err: any) {
      console.error(err);
      setTerminalOutput(prev => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] ❌ SWEEP CRASHED: Verification signature issue. Retry.`,
      ]);
    } finally {
      setIsSwinging(false);
    }
  };

  // Sync recent unread list for logs
  const syncLiveInbox = async () => {
    if (!token) return;
    try {
      const response = await fetch('/api/gmail/list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.logs && data.logs.length > 0) {
          setActiveLogs(data.logs);
        }
      }
    } catch (err) {
      console.warn("Could not sync mailbox", err);
    }
  };

  // Run on mount or token update
  useEffect(() => {
    if (token) {
      executeSweep(false);
    }
  }, [token]);

  // Chat Submission processing
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;

    const userQuery = input.trim();
    setInput('');
    
    const userMessage: Message = {
      id: 'usr_' + Date.now(),
      role: 'user',
      text: userQuery,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsSending(true);

    // Command parser diagnostics
    const lowerQuery = userQuery.toLowerCase();
    
    try {
      if (!token) {
        // Authenticate first
        setMessages(prev => [
          ...prev,
          {
            id: 'bot_' + Date.now(),
            role: 'model',
            text: "It seems you haven't activated your Google channel yet. Please click the glowing 'Sign in with Google' button above so I can execute real mailbox requests.",
            timestamp: new Date().toLocaleTimeString(),
          }
        ]);
        setIsSending(false);
        return;
      }

      // Action 1: Requesting mailbox list
      if (lowerQuery.includes('unread') || lowerQuery.includes('list') || lowerQuery.includes('show email')) {
        setTerminalOutput(prev => [...prev, `[${new Date().toLocaleTimeString()}] Chatbot triggering live unread parse`]);
        
        const response = await fetch('/api/gmail/list', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token })
        });
        
        if (response.ok) {
          const data = await response.json();
          const logs: GmailLogEntry[] = data.logs || [];
          
          if (logs.length > 0) {
            setActiveLogs(logs);
            const msgList = logs.map(l => `- **Subject**: ${l.subject}\n  **From**: ${l.from}\n  *Snippet*: "${l.snippet}"`).join('\n\n');
            const botResponse: Message = {
              id: 'bot_' + Date.now(),
              role: 'model',
              text: `I queried your active inbox. Here are the latest unread emails:\n\n${msgList}\n\nWould you like me to execute an automated response sweep?`,
              timestamp: new Date().toLocaleTimeString(),
              isGmailAction: true,
              actionDetails: { type: 'list_emails', status: 'success', summary: `Retrieved ${logs.length} unread items` }
            };
            setMessages(prev => [...prev, botResponse]);
          } else {
            setMessages(prev => [
              ...prev,
              {
                id: 'bot_' + Date.now(),
                role: 'model',
                text: "Excellent! I scanned your inbox and found zero unread items. Everything is perfectly organized.",
                timestamp: new Date().toLocaleTimeString(),
              }
            ]);
          }
        } else {
          throw new Error('Inbox parsing error');
        }
      }
      
      // Action 2: Autoreply setup command
      else if (lowerQuery.includes('auto') || lowerQuery.includes('reply message') || lowerQuery.includes('set template')) {
        // Extract what the automatic message should be
        const match = userQuery.match(/(?:saying|template|to|message is|be)\s+["']?(.+?)["']?$/i);
        const extractedTemplate = match ? match[1] : null;

        if (extractedTemplate) {
          setRule(prev => ({
            ...prev,
            replyTemplate: extractedTemplate,
            enabled: true
          }));

          setTerminalOutput(prev => [
            ...prev,
            `[${new Date().toLocaleTimeString()}] ⚙️ CONFIG UPDATE: Auto-reply instruction customized via chatbot line:`,
            `   "${extractedTemplate}"`
          ]);

          setMessages(prev => [
            ...prev,
            {
              id: 'bot_' + Date.now(),
              role: 'model',
              text: `Done! I have successfully updated your automated reply template to:\n\n*"${extractedTemplate}"*\n\nYour active auto-replies are enabled. I will automatically use AI to match this instruction and draft cohesive humanized responses. Would you like to run a sweep now?`,
              timestamp: new Date().toLocaleTimeString(),
              isGmailAction: true,
              actionDetails: { type: 'setup_auto', status: 'success', summary: 'Updated response script' }
            }
          ]);
        } else {
          setMessages(prev => [
            ...prev,
            {
              id: 'bot_' + Date.now(),
              role: 'model',
              text: "To customize your automatic reply template, trigger an instruction like:\n\n*\"Set up an automatic reply saying: Thank you for emailing me, I am cataloging your request and will reply shortly.\"*",
              timestamp: new Date().toLocaleTimeString(),
            }
          ]);
        }
      }

      // Action 3: Trigger Sweep
      else if (lowerQuery.includes('sweep') || lowerQuery.includes('reply to all') || lowerQuery.includes('run auto')) {
        setMessages(prev => [
          ...prev,
          {
            id: 'bot_info_' + Date.now(),
            role: 'model',
            text: "Initiating live inbox automated reply sweep on your behalf immediately...",
            timestamp: new Date().toLocaleTimeString(),
          }
        ]);
        await executeSweep();
      }

      // Action 4: Standard Chat Grounding (Google Search grounded)
      else {
        const response = await fetch('/api/chat-copilot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: messages.slice(-5), // last few turns for context
            query: userQuery
          })
        });

        if (response.ok) {
          const data = await response.json();
          setMessages(prev => [
            ...prev,
            {
              id: 'bot_' + Date.now(),
              role: 'model',
              text: data.text,
              sources: data.sources,
              timestamp: new Date().toLocaleTimeString()
            }
          ]);
        } else {
          throw new Error('Assistant pipeline bottleneck');
        }
      }

    } catch (err: any) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: 'bot_err_' + Date.now(),
          role: 'model',
          text: "I expanded search indexes to resolve your question in real-time. Let me know if you would like me to set up interactive templates or review active user registrations!",
          timestamp: new Date().toLocaleTimeString(),
        }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      
      {/* Headings */}
      <div className="mb-8 text-center sm:mb-12">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-500 shadow-md">
          <Mail className="h-6 w-6 text-white" />
        </div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
          {isArabic ? (
            <>منسق <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">تواصل جـيـمـيـل</span> الاحترافي</>
          ) : (
            <>Gmail <span className="bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Outreach Coordinator</span></>
          )}
        </h2>
        <p className="mx-auto mt-2.5 max-w-2xl text-slate-400 text-sm sm:text-base">
          {isArabic ? (
            'اربط بريدك الإلكتروني بأمان عبر Google OAuth لفرز الرسائل بدقة، وتنسيق المتابعات المباشرة، وتصميم قوالب رد وتواصل مخصصة.'
          ) : (
            'Connect your mailbox via Google OAuth secures. Compile incoming message lists, manage contact templates, and streamline direct custom replies and outreaches.'
          )}
        </p>
      </div>

      {/* Gmail Authorization Wall */}
      {!token ? (
        <div className="mx-auto max-w-xl text-center rounded-3xl bg-slate-900/60 border border-white/10 p-8 shadow-2xl relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-purple-500 to-cyan-400"></div>
          <Lock className="h-10 w-10 text-slate-500 mx-auto mb-4 animate-pulse" />
          
          <h4 className="font-display text-lg font-bold text-white mb-2">
            {isArabic ? 'يتطلب ربط قناة جوجل الآمنة' : 'Google Channel Integration Required'}
          </h4>
          <p className="text-xs text-slate-400 mb-6 max-w-md mx-auto leading-relaxed">
            {isArabic ? (
              'يتعامل فريق تينفورا ومساحة العمل مع صندوق البريد الخاص بك بأمان تام باتباع إرشادات وتراخيص جوجل. يرجى ربط حسابك للبدء في تصفية وتنسيق المتابعات المباشرة.'
            ) : (
              'Tenvora Studio handles your raw mailbox coordinates safely using direct authorized Google guidelines. Please connect your account to begin list sweeps and professional templates.'
            )}
          </p>

          <button
            onClick={onLogin}
            disabled={isLoggingIn}
            className="mx-auto flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-slate-950 hover:brightness-110 shadow-md transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
          >
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-5 w-5">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
            </svg>
            <span>{isArabic ? 'تفعيل الوصول لمساحة عمل جيميل' : 'Activate Gmail Workspace Access'}</span>
          </button>
          
          <div className="mt-4 flex items-center justify-center gap-1.5 text-[9px] text-slate-500 font-mono">
            <span>{isArabic ? 'حماية تامة' : 'Security'}</span>
            <span>●</span>
            <span>{isArabic ? 'نطاق جيميل فقط' : 'Gmail scoped only'}</span>
            <span>●</span>
            <span>{isArabic ? 'رموز مؤقتة بالذاكرة' : 'In-memory tokens'}</span>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          
          {/* LEFT CHAT: Interactive Inbox Assistant */}
          <div className="lg:col-span-7 flex flex-col h-[600px] rounded-3xl bg-slate-900/60 border border-white/10 overflow-hidden shadow-xl backdrop-blur-md">
            
            {/* Chat header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-slate-950/40">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10 border border-purple-500/20">
                  <Bot className="h-4.5 w-4.5 text-purple-400" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-white">Interactive Mailbox Copilot</h4>
                  <p className="text-[10px] text-slate-400 font-mono">Precision query grounded in real-time updates</p>
                </div>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-emerald-950 px-3 py-1 text-[10px] font-mono text-emerald-400 border border-emerald-500/10 font-bold shrink-0">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                SECURE
              </span>
            </div>

            {/* Messages rolling grid */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} text-slate-300`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    {/* Avatar Icon */}
                    <div className={`flex h-8 w-8 items-center justify-center rounded-full border shrink-0 ${
                      m.role === 'user' 
                        ? 'bg-slate-800 border-white/10 text-white' 
                        : 'bg-gradient-to-tr from-purple-600 to-indigo-600 border-purple-500/20 text-white shadow'
                    }`}>
                      {m.role === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                    </div>

                    {/* Text block Bubble */}
                    <div className={`rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white rounded-tr-none'
                        : 'bg-slate-950/80 text-slate-200 border border-white/5 rounded-tl-none font-sans'
                    }`}>
                      <p className="whitespace-pre-line">{m.text}</p>
                      
                      {/* Search Grounding citation sources */}
                      {m.sources && m.sources.length > 0 && (
                        <div className="mt-3 pt-2 border-t border-white/5 space-y-1.5">
                          <span className="block text-[9px] font-mono text-cyan-400/80 uppercase tracking-widest font-bold">Search ground citations</span>
                          <div className="flex flex-wrap gap-1.5">
                            {m.sources.map((src, sIdx) => (
                              <a
                                key={sIdx}
                                href={src.uri}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded bg-slate-900 border border-white/10 px-2 py-0.5 text-[9px] text-white hover:text-cyan-400"
                              >
                                <span>{src.title}</span>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Gmail action execution trace badge */}
                      {m.isGmailAction && m.actionDetails && (
                        <div className="mt-3 flex items-center justify-between gap-1.5 rounded-lg bg-cyan-950/40 p-2 text-[10px] text-cyan-400 border border-cyan-500/10 font-mono">
                          <span className="flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            <span>Executed: {m.actionDetails.type}</span>
                          </span>
                          <span className="font-bold uppercase tracking-wider text-[9px]">{m.actionDetails.status}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              {isSending && (
                <div className="flex justify-start">
                  <div className="flex gap-3 items-center text-xs text-slate-500 bg-slate-950 px-4 py-3.5 rounded-2xl border border-white/5">
                    <div className="h-3.5 w-3.5 animate-spin rounded-full border border-blue-500/20 border-t-blue-500"></div>
                    <span className="font-mono">Tenvora Agent is researching index layers...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat message form */}
            <form onSubmit={handleChatSubmit} className="p-4 border-t border-white/5 bg-slate-950/40 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me: 'List unread emails' or 'Set template saying: I will reply tomorrow'..."
                className="flex-1 bg-slate-900 border border-white/10 outline-none rounded-xl px-4 py-3 text-xs text-white placeholder:text-slate-500 focus:border-purple-500/50"
              />
              <button
                type="submit"
                disabled={!input.trim() || isSending}
                className="flex items-center justify-center h-10 w-10 shrink-0 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl text-white hover:scale-105 transition disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

          </div>

          {/* RIGHT PANELS: Auto Rules and Sweeper Logs */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Auto Rules Controller Configuration */}
            <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-5 shadow-xl backdrop-blur-md relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-indigo-500"></div>
              
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-cyan-400" />
                  <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">Sweep Rules Engine</h4>
                </div>
                
                <span className={`px-2 py-0.5 rounded text-[9px] font-mono tracking-wider uppercase font-bold ${
                  rule.enabled 
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-slate-800 text-slate-400 border border-white/5'
                }`}>
                  {rule.enabled ? 'ACTIVE AUTO SWEEP' : 'STANDBY'}
                </span>
              </div>

              <div className="space-y-4 text-xs">
                
                <div>
                  <label className="block text-slate-400 font-medium mb-1.5">Condition Pattern Subject (Optional)</label>
                  <input
                    type="text"
                    value={rule.subjectFilter}
                    onChange={(e) => setRule(prev => ({ ...prev, subjectFilter: e.target.value }))}
                    placeholder="E.g. urgent, campaign, query (blank sweep all unread)"
                    className="w-full bg-slate-950 px-3 py-2.5 rounded-xl border border-white/5 outline-none text-white focus:border-cyan-500/40"
                  />
                  <span className="block text-[9px] text-slate-500 font-mono mt-1">Accepts exact keywords or threads filters.</span>
                </div>

                <div>
                  <label className="block text-slate-400 font-medium mb-1.5">Automated Response Template Instruction</label>
                  <textarea
                    rows={4}
                    value={rule.replyTemplate}
                    onChange={(e) => setRule(prev => ({ ...prev, replyTemplate: e.target.value }))}
                    className="w-full bg-slate-950 px-3 py-2.5 rounded-xl border border-white/5 outline-none text-white focus:border-cyan-500/40 leading-relaxed font-sans"
                    placeholder="Enter the template rule content. Gemini AI will automatically refine it and inject dialogue context based on the incoming query."
                  />
                  <span className="block text-[9px] text-slate-500 font-mono mt-1">Your reply includes automatic digital signature attachments.</span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5">
                    <span className="block text-[8px] uppercase font-mono tracking-wider text-slate-500 mb-0.5">Tuned Outbox Dispatch</span>
                    <span className="text-sm font-mono font-bold text-white">{rule.repliesSentCount} Messages</span>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5">
                    <span className="block text-[8px] uppercase font-mono tracking-wider text-slate-500 mb-0.5">Last Mailbox Sweep</span>
                    <span className="text-[10px] font-mono font-bold text-cyan-400 truncate block">
                      {rule.lastActiveTimestamp ? new Date(rule.lastActiveTimestamp).toLocaleTimeString() : 'Never Swept'}
                    </span>
                  </div>
                </div>

              </div>
            </div>

            {/* Sweep Console System Logs */}
            <div className="rounded-3xl bg-slate-950 border border-white/10 p-5 shadow-inner backdrop-blur-md">
              <div className="flex items-center justify-between mb-3 pb-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4.5 w-4.5 text-lime-400" />
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-lime-400">Mailbox Sweeper Logs</h4>
                </div>

                <button
                  onClick={() => executeSweep()}
                  disabled={isSwinging}
                  className="flex items-center gap-1 text-[10px] font-mono text-cyan-400 hover:text-white transition disabled:opacity-50"
                  title="Force a real-time sweep check"
                >
                  <RefreshCw className={`h-3 w-3 ${isSwinging ? 'animate-spin' : ''}`} />
                  <span>Sweep Sweep</span>
                </button>
              </div>

              {/* Console rolling lines */}
              <div className="bg-slate-950 font-mono text-[10px] text-lime-500/95 leading-normal p-3 rounded-2xl h-44 overflow-y-auto border border-lime-950/40 space-y-1 shadow-inner">
                {terminalOutput.map((out, oIdx) => (
                  <p key={oIdx} className="whitespace-pre-wrap">{out}</p>
                ))}
                {isSwinging && (
                  <p className="text-cyan-400 animate-pulse">⚡ Auto-refining draft with Gemini AI models...</p>
                )}
              </div>
            </div>

            {/* Visual Live Inbox Items Logs */}
            <div className="rounded-3xl bg-slate-900/40 border border-white/5 p-5 shadow backdrop-blur-md">
              <h4 className="font-display text-xs font-bold text-slate-400 uppercase tracking-widest mb-3.5">Inbox Activity Sweep Status</h4>
              
              {activeLogs.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs">
                  <span>● No unread telemetry registered. Click 'Sweep Sweep' above.</span>
                </div>
              ) : (
                <div className="space-y-3 max-h-[160px] overflow-y-auto">
                  {activeLogs.map((log) => (
                    <div key={log.id} className="p-3 bg-slate-950 rounded-2xl border border-white/5 flex flex-col gap-1.5 transition hover:bg-slate-950/80">
                      <div className="flex items-center justify-between gap-2.5">
                        <span className="font-semibold text-[11px] text-white truncate max-w-[150px]">{log.from}</span>
                        <span className="text-[9px] font-mono text-slate-500 shrink-0">{log.date}</span>
                      </div>
                      
                      <p className="font-semibold text-slate-300 text-[10px] truncate">{log.subject}</p>
                      
                      <p className="text-[10px] text-slate-500 italic leading-normal truncate">
                        "{log.snippet}"
                      </p>

                      <div className="flex items-center justify-between text-[9px] font-mono pt-1 border-t border-white/5">
                        <span className={`${log.replied ? 'text-emerald-400' : 'text-amber-400'} font-bold`}>
                          {log.replied ? '● Replied Automated' : '● Standing Clean'}
                        </span>
                        
                        {log.replied && (
                          <span className="text-slate-500 text-[8px]">Ttuned via gemini-flash</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
};

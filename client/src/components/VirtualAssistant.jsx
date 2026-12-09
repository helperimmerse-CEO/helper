import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, MicOff, Volume2, VolumeX, Send, X, Sparkles, Navigation } from 'lucide-react';

/**
 * Modular Female Avatar Visual Component.
 * Designed as an isolated presentation component so future real-time lip-sync / WebGL engines
 * can swap in without modifying assistant state or speech logic.
 */
function FemaleAvatarVisual({ isSpeaking, size = 'md' }) {
  const dims = size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  return (
    <div className={`relative ${dims} rounded-full bg-gradient-to-br from-brand-600 via-indigo-600 to-violet-600 p-0.5 shadow-md`}>
      {isSpeaking && (
        <span className="absolute inset-0 rounded-full border-2 border-brand-400 va-pulse-ring pointer-events-none" />
      )}
      <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 100 100" className="w-full h-full va-float" aria-hidden="true">
          {/* Hair Back */}
          <path d="M22,52 C20,24 35,14 50,14 C65,14 80,24 78,52 L82,82 L18,82 Z" fill="#1e1b4b" />
          {/* Blazer / Collar */}
          <path d="M22,92 C25,74 37,70 50,70 C63,70 75,74 78,92 Z" fill="#1d4ed8" />
          <path d="M42,71 L50,84 L58,71 Z" fill="#f8fafc" />
          {/* Neck */}
          <rect x="44" y="61" width="12" height="12" rx="4" fill="#f3c6a5" />
          {/* Face */}
          <ellipse cx="50" cy="46" rx="18" ry="20" fill="#fbd8be" />
          {/* Hair Bangs */}
          <path d="M31,39 C34,23 50,20 68,35 C63,25 46,24 31,39 Z" fill="#312e81" />
          {/* Eyes */}
          <g className="va-eye-blink">
            <ellipse cx="42" cy="45" rx="2.3" ry="2.6" fill="#0f172a" />
            <ellipse cx="58" cy="45" rx="2.3" ry="2.6" fill="#0f172a" />
            <circle cx="42.8" cy="44.2" r="0.7" fill="#ffffff" />
            <circle cx="58.8" cy="44.2" r="0.7" fill="#ffffff" />
          </g>
          {/* Subtle Blush */}
          <ellipse cx="37" cy="51" rx="3" ry="1.5" fill="#fda4af" opacity="0.45" />
          <ellipse cx="63" cy="51" rx="3" ry="1.5" fill="#fda4af" opacity="0.45" />
          {/* Animated Mouth synchronized with SpeechSynthesis */}
          {isSpeaking ? (
            <ellipse
              cx="50"
              cy="56"
              rx="4.6"
              ry="3.1"
              fill="#be123c"
              className="va-mouth-speaking"
            />
          ) : (
            <path d="M45,55 Q50,59 55,55" fill="none" stroke="#be123c" strokeWidth="2.1" strokeLinecap="round" />
          )}
        </svg>
      </div>
    </div>
  );
}

const QUICK_TOPICS = [
  { label: 'Welcome & Overview', query: 'welcome' },
  { label: 'Our Services', query: 'services' },
  { label: 'Student Guide', query: 'student' },
  { label: 'Client Solutions', query: 'client' },
  { label: 'Career Openings', query: 'careers' },
];

const NAV_COMMANDS = [
  { label: 'Services', path: '/services' },
  { label: 'Education', path: '/education' },
  { label: 'Careers', path: '/careers' },
  { label: 'Contact', path: '/contact' },
  { label: 'Login', path: '/login' },
];

function generateAssistantReply(input) {
  const q = input.toLowerCase();

  if (q.includes('service') || q.includes('software') || q.includes('api') || q.includes('web')) {
    return {
      text: 'HelperImmerse delivers custom MERN web applications, secure REST APIs, ServiceNow ITSM and ITOM development, IT consulting, and managed technical support. Would you like me to open the Services page for you?',
      suggestedRoute: '/services',
      suggestedLabel: 'Explore Services',
    };
  }
  if (q.includes('student') || q.includes('course') || q.includes('servicenow') || q.includes('itsm') || q.includes('itom') || q.includes('learn') || q.includes('education')) {
    return {
      text: 'For students, we offer ServiceNow ITSM, ITOM Discovery & CMDB, and Full-Stack MERN programs with live classes, recorded lectures, and PDF notes. Register as a student, submit your purchase request, and once Admin verifies your payment, full course access unlocks automatically!',
      suggestedRoute: '/education',
      suggestedLabel: 'View Courses',
    };
  }
  if (q.includes('client') || q.includes('project') || q.includes('company') || q.includes('hire')) {
    return {
      text: 'Clients can register for a dedicated Client Portal or submit an enquiry on our Contact page. Inside your Client Dashboard, you can track software or ServiceNow projects, view assigned engineering contacts, and raise support tickets.',
      suggestedRoute: '/contact',
      suggestedLabel: 'Submit Client Enquiry',
    };
  }
  if (q.includes('career') || q.includes('job') || q.includes('resume') || q.includes('opening')) {
    return {
      text: 'We are hiring ServiceNow Developers, MERN Engineers, and Technical Trainers! Visit our Careers page to review open roles, upload your resume, or request career mentorship.',
      suggestedRoute: '/careers',
      suggestedLabel: 'Browse Careers',
    };
  }
  if (q.includes('login') || q.includes('account') || q.includes('dashboard') || q.includes('register')) {
    return {
      text: 'HelperImmerse uses one unified Login page for Students, Clients, Employees, and Admins. Simply pick your account type and sign in, or register a new Student or Client account.',
      suggestedRoute: '/login',
      suggestedLabel: 'Go to Login',
    };
  }
  return {
    text: 'Hello! I am Aria, your HelperImmerse Virtual Assistant. I can explain our software engineering & ServiceNow services, guide students through course enrollment, help clients start a project, or navigate you directly to any page.',
    suggestedRoute: null,
    suggestedLabel: null,
  };
}

export default function VirtualAssistant() {
  const [open, setOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: 'Welcome to HelperImmerse! I am Aria. Ask me about our ServiceNow & MERN courses, enterprise software services, career openings, or say "Go to Education".',
      suggestedRoute: '/education',
      suggestedLabel: 'Explore Education',
    },
  ]);

  const navigate = useNavigate();
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);

  const SpeechRecognitionAPI =
    typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const speakText = (text) => {
    if (!voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const femalePreferred = voices.find((v) =>
        /female|samantha|victoria|zira|aria|jenny|karen|google uk english female/i.test(v.name)
      );
      if (femalePreferred) utterance.voice = femalePreferred;
      utterance.rate = 1.02;
      utterance.pitch = 1.08;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleUserMessage = (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: trimmed };
    const lower = trimmed.toLowerCase();

    // Direct voice/text navigation commands
    const directMap = [
      { keywords: ['go to home', 'open home'], path: '/', name: 'Home' },
      { keywords: ['go to about', 'open about'], path: '/about', name: 'About Us' },
      { keywords: ['go to education', 'open education', 'open courses'], path: '/education', name: 'Education' },
      { keywords: ['go to services', 'open services'], path: '/services', name: 'Services' },
      { keywords: ['go to careers', 'open careers', 'open jobs'], path: '/careers', name: 'Careers' },
      { keywords: ['go to contact', 'open contact'], path: '/contact', name: 'Contact' },
      { keywords: ['go to login', 'open login'], path: '/login', name: 'Login' },
    ];

    const matchedNav = directMap.find((m) => m.keywords.some((kw) => lower.includes(kw)));
    let assistantReply;

    if (matchedNav) {
      assistantReply = {
        id: `a-${Date.now() + 1}`,
        sender: 'assistant',
        text: `Navigating you to the ${matchedNav.name} page now.`,
        suggestedRoute: matchedNav.path,
        suggestedLabel: `Open ${matchedNav.name}`,
      };
      navigate(matchedNav.path);
    } else {
      const reply = generateAssistantReply(trimmed);
      assistantReply = {
        id: `a-${Date.now() + 1}`,
        sender: 'assistant',
        ...reply,
      };
    }

    setMessages((prev) => [...prev, userMsg, assistantReply]);
    setInputText('');
    speakText(assistantReply.text);
  };

  const toggleListening = () => {
    if (!SpeechRecognitionAPI) return;
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      return;
    }
    const recognition = new SpeechRecognitionAPI();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) handleUserMessage(transcript);
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <div className="mb-3 w-[340px] sm:w-[385px] rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[540px]">
          <div className="bg-gradient-to-r from-slate-900 via-brand-900 to-indigo-900 px-4 py-3.5 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FemaleAvatarVisual isSpeaking={isSpeaking} size="md" />
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="font-display font-semibold text-sm">Aria • HelperImmerse Guide</h4>
                  <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                </div>
                <p className="text-[11px] text-sky-200">
                  {isSpeaking ? 'Speaking...' : isListening ? 'Listening to your voice...' : 'Virtual Assistant (Free Browser Speech)'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  if (voiceEnabled) stopSpeaking();
                  setVoiceEnabled((v) => !v);
                }}
                title={voiceEnabled ? 'Mute Voice' : 'Enable Voice'}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200"
              >
                {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
              <button
                onClick={() => {
                  stopSpeaking();
                  setOpen(false);
                }}
                title="Close Assistant"
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Quick Navigation Bar */}
          <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto">
            <Navigation className="h-3.5 w-3.5 text-brand-600 shrink-0" />
            {NAV_COMMANDS.map((nav) => (
              <button
                key={nav.path}
                onClick={() => navigate(nav.path)}
                className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-medium text-slate-700 hover:border-brand-400 hover:text-brand-700 whitespace-nowrap transition"
              >
                {nav.label}
              </button>
            ))}
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/40">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-brand-700 text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-slate-700 rounded-bl-sm shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.sender === 'assistant' && msg.suggestedRoute && (
                  <button
                    onClick={() => navigate(msg.suggestedRoute)}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800 bg-brand-50 px-2.5 py-1 rounded-lg border border-brand-200"
                  >
                    {msg.suggestedLabel} &rarr;
                  </button>
                )}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic.query}
                onClick={() => handleUserMessage(topic.query)}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-brand-50 text-[11px] font-medium text-slate-700 hover:text-brand-700 whitespace-nowrap transition"
              >
                {topic.label}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleUserMessage(inputText);
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            {SpeechRecognitionAPI && (
              <button
                type="button"
                onClick={toggleListening}
                title={isListening ? 'Stop voice input' : 'Speak to Aria'}
                className={`p-2 rounded-xl border transition ${
                  isListening
                    ? 'bg-rose-50 border-rose-300 text-rose-600 animate-pulse'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
            )}
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask about services, courses, or pages..."
              className="flex-1 text-sm px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-brand-700 text-white hover:bg-brand-800 transition"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Trigger Button */}
      <button
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next && messages.length === 1) {
            speakText(messages[0].text);
          }
        }}
        className="group flex items-center gap-3 rounded-full bg-slate-900 hover:bg-brand-800 text-white pl-2 pr-4 py-2 shadow-xl border border-slate-700 transition-all"
        aria-label="Open HelperImmerse Virtual Assistant"
      >
        <FemaleAvatarVisual isSpeaking={isSpeaking} size="md" />
        <div className="text-left">
          <div className="text-xs font-semibold text-white">Ask Aria</div>
          <div className="text-[10px] text-sky-300">Virtual Assistant</div>
        </div>
      </button>
    </div>
  );
}

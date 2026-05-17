import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSend, FiX, FiMessageSquare } from 'react-icons/fi';

// ── Rule-based response engine ──────────────────────────────────────────────
const RULES = [
  {
    patterns: [/balance/i, /how much.*have/i, /net/i],
    reply: () => "Your current balance is shown on the **Dashboard** under the Net Balance card. Head there for a real-time view! 💰",
    action: null,
  },
  {
    patterns: [/add.*expense/i, /record.*expense/i, /new.*expense/i, /log.*expense/i],
    reply: () => "I'll take you to the **Expenses** page where you can add a new expense record. Click the **+ Add Expense** button there.",
    action: '/expenses',
  },
  {
    patterns: [/add.*income/i, /record.*income/i, /new.*income/i, /log.*income/i],
    reply: () => "I'll take you to the **Income** page where you can add a new income record. Click the **+ Add Income** button there.",
    action: '/income',
  },
  {
    patterns: [/report/i, /analytics/i, /analysis/i, /chart/i],
    reply: () => "The **Reports** page has detailed analytics — monthly, yearly, category breakdowns, and trend charts. Let me take you there! 📊",
    action: '/reports',
  },
  {
    patterns: [/budget/i, /limit/i, /overspend/i, /spending/i],
    reply: () => "You can set your **monthly budget limit** in the Profile → Settings tab. The dashboard will show a warning when you're close to the limit. ⚠️",
    action: '/profile',
  },
  {
    patterns: [/category/i, /categories/i, /top.*spend/i, /most.*spend/i],
    reply: () => "Check the **Expense Categories** pie chart on the Dashboard, or go to Reports → By Category for a detailed breakdown of your spending habits. 🥧",
    action: '/reports',
  },
  {
    patterns: [/export/i, /download/i, /csv/i, /pdf/i],
    reply: () => "You can export your data as **CSV or PDF** from the Reports page. Use the Export buttons in the top-right corner. 📥",
    action: '/reports',
  },
  {
    patterns: [/income/i, /salary/i, /earning/i],
    reply: () => "The **Income** page lets you track all your income sources — salary, freelance, investments, and more. You can filter, search, and export too! 💵",
    action: '/income',
  },
  {
    patterns: [/expense/i, /spending/i, /cost/i, /bill/i],
    reply: () => "The **Expenses** page lets you manage all your expenses by category, date, and payment method. You can also set recurring expenses! 💳",
    action: '/expenses',
  },
  {
    patterns: [/profile/i, /setting/i, /currency/i, /password/i, /account/i],
    reply: () => "The **Profile** page lets you update your name, currency preference, monthly budget, and change your password. 👤",
    action: '/profile',
  },
  {
    patterns: [/dashboard/i, /overview/i, /home/i, /summary/i],
    reply: () => "The **Dashboard** gives you a complete financial overview — total income, expenses, balance, recent transactions, and charts. 🏠",
    action: '/dashboard',
  },
  {
    patterns: [/hello/i, /hi\b/i, /hey/i, /greet/i],
    reply: () => "Hi there! 👋 I'm your **Finance Management Assistant**. I can help you navigate the app, understand your finances, or guide you to the right page. What do you need?",
    action: null,
  },
  {
    patterns: [/help/i, /how.*use/i, /what.*can/i, /guide/i, /feature/i],
    reply: () => `Here's what I can help with:\n\n• **Dashboard** — financial overview\n• **Income** — track earnings\n• **Expenses** — manage spending\n• **Reports** — charts & analytics\n• **Profile** — settings & budget\n\nJust ask me anything! 🚀`,
    action: null,
  },
  {
    patterns: [/thank/i, /thanks/i, /great/i, /awesome/i, /good/i],
    reply: () => "You're welcome! 😊 Let me know if you need anything else.",
    action: null,
  },
  {
    patterns: [/recurring/i, /repeat/i, /automatic/i],
    reply: () => "You can mark any income or expense as **recurring** (weekly, monthly, or yearly) when adding or editing a record. This helps track regular transactions! 🔄",
    action: null,
  },
  {
    patterns: [/month/i, /this month/i, /monthly/i],
    reply: () => "Use the **time filter** on the Dashboard to view 'This Month' data. For detailed monthly reports, go to Reports → Monthly. 📅",
    action: '/reports',
  },
];

const QUICK_ACTIONS = [
  { label: '💰 Add Expense',    msg: 'add expense' },
  { label: '📈 Add Income',     msg: 'add income' },
  { label: '📊 View Reports',   msg: 'view reports' },
  { label: '💳 Check Balance',  msg: 'check balance' },
  { label: '🆘 How to use app', msg: 'how to use app' },
];

function getReply(text) {
  for (const rule of RULES) {
    if (rule.patterns.some(p => p.test(text))) {
      return { text: rule.reply(), action: rule.action };
    }
  }
  return {
    text: "I'm not sure about that, but I can help you navigate the app! Try asking about **income**, **expenses**, **reports**, **budget**, or **how to use the app**. 🤔",
    action: null,
  };
}

// Simple markdown-like bold renderer
function renderText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    // Handle newlines
    return part.split('\n').map((line, j) => (
      <React.Fragment key={`${i}-${j}`}>
        {j > 0 && <br />}
        {line}
      </React.Fragment>
    ));
  });
}

export default function ChatBot({ open, setOpen }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hi! 👋 I'm your **Finance Management Assistant**. I can help you navigate the app and understand your finances.\n\nTry one of the quick actions below or ask me anything!",
      id: 0,
    },
  ]);
  const [input, setInput]     = useState('');
  const [typing, setTyping]   = useState(false);
  const bottomRef             = useRef(null);
  const inputRef              = useRef(null);
  const navigate              = useNavigate();

  useEffect(() => {
    if (open) {
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [messages, open]);

  const send = useCallback((text) => {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput('');

    const userMsg = { role: 'user', text: msg, id: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const { text: replyText, action } = getReply(msg);
      setTyping(false);
      setMessages(prev => [...prev, { role: 'assistant', text: replyText, action, id: Date.now() + 1 }]);
    }, 700 + Math.random() * 400);
  }, [input]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const handleActionClick = (action) => {
    if (action) { navigate(action); setOpen(false); }
  };

  if (!open) return null;

  return (
    <div className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 flex flex-col rounded-3xl shadow-elevated bg-white border border-gray-100 overflow-hidden animate-scale-in"
      style={{ maxHeight: '520px' }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3.5 bg-gradient-to-r from-blue-600 to-violet-600">
        <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
          <FiMessageSquare className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-white">Finance Management Assistant</p>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <p className="text-xs text-blue-100">Always here to help</p>
          </div>
        </div>
        <button
          onClick={() => setOpen(false)}
          className="p-1.5 rounded-xl hover:bg-white/20 text-white/80 hover:text-white transition-colors"
        >
          <FiX className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50" style={{ minHeight: 0 }}>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mr-2 mt-0.5">
                AI
              </div>
            )}
            <div className={`max-w-[78%] ${msg.role === 'user' ? '' : 'space-y-2'}`}>
              <div className={`
                px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed
                ${msg.role === 'user'
                  ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-tr-sm'
                  : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-sm'}
              `}>
                {renderText(msg.text)}
              </div>
              {msg.role === 'assistant' && msg.action && (
                <button
                  onClick={() => handleActionClick(msg.action)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium px-1 flex items-center gap-1 hover:underline"
                >
                  → Go there now
                </button>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {typing && (
          <div className="flex justify-start">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mr-2 mt-0.5">
              AI
            </div>
            <div className="bg-white border border-gray-100 shadow-sm px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick actions */}
      <div className="px-3 py-2 bg-white border-t border-gray-100">
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
          {QUICK_ACTIONS.map(({ label, msg }) => (
            <button
              key={msg}
              onClick={() => send(msg)}
              className="flex-shrink-0 text-xs px-2.5 py-1.5 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors font-medium border border-blue-100"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 px-3 py-3 bg-white border-t border-gray-100">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything..."
          className="flex-1 h-9 px-3.5 rounded-xl bg-gray-100 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
        />
        <button
          onClick={() => send()}
          disabled={!input.trim() || typing}
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center disabled:opacity-40 hover:shadow-md transition-all active:scale-95"
        >
          <FiSend className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

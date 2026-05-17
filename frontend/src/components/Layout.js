import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiHome, FiTrendingUp, FiTrendingDown, FiBarChart2,
  FiUser, FiMenu, FiX, FiLogOut, FiBell, FiChevronDown,
  FiPlus, FiMessageSquare
} from 'react-icons/fi';
import Logo from './Logo';
import ChatBot from './ChatBot';

const NAV = [
  { name: 'Dashboard', href: '/dashboard', icon: FiHome },
  { name: 'Income',    href: '/income',    icon: FiTrendingUp },
  { name: 'Expenses',  href: '/expenses',  icon: FiTrendingDown },
  { name: 'Reports',   href: '/reports',   icon: FiBarChart2 },
  { name: 'Profile',   href: '/profile',   icon: FiUser },
];

const SAMPLE_NOTIFS = [
  { id: 1, group: 'Today',     icon: '💰', text: 'Monthly income summary is ready', time: '2h ago',  read: false },
  { id: 2, group: 'Today',     icon: '⚠️', text: 'You are close to your budget limit', time: '5h ago',  read: false },
  { id: 3, group: 'This Week', icon: '📊', text: 'New monthly report available', time: '2d ago',  read: true  },
  { id: 4, group: 'This Week', icon: '✅', text: 'Expense record added successfully', time: '3d ago',  read: true  },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen]   = useState(false);
  const [notifOpen,   setNotifOpen]     = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [chatOpen,    setChatOpen]      = useState(false);
  const [notifs, setNotifs]             = useState(SAMPLE_NOTIFS);

  const { user, logout } = useAuth();
  const location  = useLocation();
  const navigate  = useNavigate();
  const notifRef  = useRef(null);
  const userRef   = useRef(null);

  const unread = notifs.filter(n => !n.read).length;

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (userRef.current  && !userRef.current.contains(e.target))  setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => { await logout(); navigate('/login'); };
  const isCurrent = (path) => location.pathname === path;
  const markAllRead = () => setNotifs(n => n.map(x => ({ ...x, read: true })));

  const grouped = SAMPLE_NOTIFS.reduce((acc, n) => {
    (acc[n.group] = acc[n.group] || []).push(n);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* ── Mobile overlay ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 shadow-xl
        flex flex-col transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:shadow-none
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-gray-100">
          <Logo
            iconClass="w-5 h-5"
            textClass="text-lg font-bold bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent"
          />
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        {/* User mini-card */}
        <div className="mx-3 mt-4 p-3 rounded-xl bg-gradient-to-r from-blue-50 to-violet-50 border border-blue-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 mt-4 px-3 space-y-1 overflow-y-auto">
          <p className="px-3 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">Menu</p>
          {NAV.map(({ name, href, icon: Icon }) => {
            const active = isCurrent(href);
            return (
              <Link
                key={name}
                to={href}
                onClick={() => setSidebarOpen(false)}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                  ${active
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-md shadow-blue-200'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                `}
              >
                <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${active ? 'text-white' : 'text-gray-400'}`} />
                {name}
                {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/70" />}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-rose-50 hover:text-rose-600 transition-all duration-150"
          >
            <FiLogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-gray-100 flex items-center px-4 lg:px-6 gap-4">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-500"
          >
            <FiMenu className="w-5 h-5" />
          </button>

          {/* Page title */}
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-semibold text-gray-900 truncate">
              {NAV.find(n => isCurrent(n.href))?.name || 'Dashboard'}
            </h2>
          </div>

          {/* Quick actions */}
          <div className="hidden sm:flex items-center gap-2">
            <Link to="/income" className="btn btn-success btn-sm gap-1.5">
              <FiPlus className="w-3.5 h-3.5" /> Income
            </Link>
            <Link to="/expenses" className="btn btn-danger btn-sm gap-1.5">
              <FiPlus className="w-3.5 h-3.5" /> Expense
            </Link>
          </div>

          {/* Notification bell */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => { setNotifOpen(o => !o); setUserMenuOpen(false); }}
              className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors"
            >
              <FiBell className="w-5 h-5" />
              {unread > 0 && <span className="notif-dot" />}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-elevated border border-gray-100 animate-scale-in overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <span className="font-semibold text-gray-900 text-sm">Notifications</span>
                  {unread > 0 && (
                    <button onClick={markAllRead} className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {Object.entries(grouped).map(([group, items]) => (
                    <div key={group}>
                      <p className="px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50">
                        {group}
                      </p>
                      {items.map(n => (
                        <div
                          key={n.id}
                          className={`flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${!n.read ? 'bg-blue-50/40' : ''}`}
                        >
                          <span className="text-lg flex-shrink-0 mt-0.5">{n.icon}</span>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${!n.read ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
                              {n.text}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                          </div>
                          {!n.read && <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User menu */}
          <div className="relative" ref={userRef}>
            <button
              onClick={() => { setUserMenuOpen(o => !o); setNotifOpen(false); }}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold text-xs">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <FiChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-elevated border border-gray-100 animate-scale-in overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                </div>
                <div className="p-1">
                  <Link
                    to="/profile"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <FiUser className="w-4 h-4" /> Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <FiLogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto animate-page-enter">
          {children}
        </main>
      </div>

      {/* ── Chatbot ── */}
      <ChatBot open={chatOpen} setOpen={setChatOpen} />

      {/* ── Floating chat button ── */}
      <button
        onClick={() => setChatOpen(o => !o)}
        className="fab bg-gradient-to-br from-blue-600 to-violet-600 text-white hover:shadow-glow-blue"
        aria-label="Open finance management assistant"
      >
        {chatOpen
          ? <FiX className="w-6 h-6" />
          : <FiMessageSquare className="w-6 h-6" />
        }
      </button>
    </div>
  );
}

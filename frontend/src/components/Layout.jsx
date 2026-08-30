import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { API } from '../utils/api';

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(
    localStorage.getItem('lw_theme') === 'dark' ||
    (!('lw_theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );

  useEffect(() => {
    if (!API.isLoggedIn()) {
      navigate('/login');
    } else {
      setUser(API.getUser());
    }
  }, [navigate]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Keep user updated when localStorage user shifts (e.g. from settings page updates)
  useEffect(() => {
    const handleStorageChange = () => {
      setUser(API.getUser());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogout = async () => {
    await API.logout();
    navigate('/login');
  };

  const toggleTheme = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    localStorage.setItem('lw_theme', nextDark ? 'dark' : 'light');
  };

  if (!API.isLoggedIn()) return null;

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: 'dashboard', badge: null },
    { name: 'Learning Path', path: '/learning-path', icon: 'route', badge: 'Active' },
    { name: 'Skill Graph', path: '/skill-graph', icon: 'hub', badge: null },
    { name: 'Career Simulator', path: '/simulator', icon: 'monitoring', badge: 'AI' },
    { name: 'Learning Doctor', path: '/learning-doctor', icon: 'medical_services', badge: 'Clinic' },
    { name: 'Skill Radar', path: '/skill-radar', icon: 'radar', badge: null },
  ];

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 antialiased overflow-hidden font-sans transition-colors duration-200">
      {/* Sidebar - Desktop */}
      <nav className="hidden md:flex flex-col h-full py-5 px-3 bg-white dark:bg-zinc-900 shadow-sm w-64 border-r border-slate-200/80 dark:border-zinc-800 shrink-0 z-30 justify-between">
        
        <div className="flex flex-col gap-4">
          {/* Brand Logo Header */}
          <div className="flex items-center justify-between px-3 mb-2">
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/dashboard')}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>psychiatry</span>
              </div>
              <div>
                <h1 className="font-bold text-base text-slate-900 dark:text-white leading-tight font-heading flex items-center gap-1">
                  LearnWise <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">AI</span>
                </h1>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-medium">Adaptive AI Mentor</p>
              </div>
            </div>

            {/* Quick Theme Toggle Icon */}
            <button
              onClick={toggleTheme}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition"
            >
              <span className="material-symbols-outlined text-lg">
                {isDarkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>

          {/* New Goal Action Button */}
          <button 
            onClick={() => navigate('/onboarding')} 
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold rounded-xl py-2.5 px-4 shadow-sm hover:shadow-md hover:shadow-emerald-600/10 active:scale-98 transition flex items-center justify-center gap-2 text-sm"
          >
            <span className="material-symbols-outlined text-lg">add_circle</span>
            Set New Goal
          </button>

          {/* Navigation Links */}
          <ul className="flex flex-col gap-1 mt-2">
            {links.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <li key={link.path}>
                  <NavLink
                    to={link.path}
                    className={`group relative rounded-xl font-medium transition-all duration-200 flex items-center justify-between px-3.5 py-2.5 text-sm ${
                      isActive 
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold shadow-xs' 
                        : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 hover:text-slate-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span 
                        className={`material-symbols-outlined text-[20px] transition-colors ${
                          isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-zinc-500 group-hover:text-slate-600 dark:group-hover:text-zinc-300'
                        }`}
                        style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
                      >
                        {link.icon}
                      </span>
                      <span>{link.name}</span>
                    </div>

                    {link.badge && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-emerald-200/80 text-emerald-900 dark:bg-emerald-900/80 dark:text-emerald-200'
                          : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400 group-hover:bg-slate-200 dark:group-hover:bg-zinc-700'
                      }`}>
                        {link.badge}
                      </span>
                    )}

                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 bg-emerald-500 rounded-r-full"></span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>

        {/* User Card & Settings / Logout Bottom Section */}
        <div className="pt-3 border-t border-slate-200/80 dark:border-zinc-800 flex flex-col gap-1.5">
          {/* User profile capsule */}
          <div 
            onClick={() => navigate('/settings')}
            className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/60 dark:border-zinc-700/50 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer transition"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs">
              {userInitial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate">{user?.name || 'User'}</p>
              <p className="text-[10px] text-slate-400 dark:text-zinc-500 truncate">{user?.email || 'user@example.com'}</p>
            </div>
            <span className="material-symbols-outlined text-slate-400 text-sm">chevron_right</span>
          </div>

          <div className="flex items-center gap-1 mt-1">
            <button 
              onClick={() => navigate('/settings')} 
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition ${
                location.pathname === '/settings'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800/70'
              }`}
            >
              <span className="material-symbols-outlined text-sm">settings</span>
              Settings
            </button>
            <button 
              onClick={handleLogout} 
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
              title="Log out"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              Exit
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col h-full overflow-hidden relative">
        {/* Mobile Top Header */}
        <header className="md:hidden flex justify-between items-center w-full px-4 h-15 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl shadow-xs border-b border-slate-200 dark:border-zinc-800 shrink-0 z-30 transition-colors">
          <div className="flex items-center gap-2" onClick={() => navigate('/dashboard')}>
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-xs">
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>psychiatry</span>
            </div>
            <span className="font-bold text-base text-slate-900 dark:text-white font-heading">LearnWise AI</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition"
            >
              <span className="material-symbols-outlined text-xl">{isDarkMode ? 'light_mode' : 'dark_mode'}</span>
            </button>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition"
            >
              <span className="material-symbols-outlined text-2xl">{mobileMenuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Menu Drawer */}
        {mobileMenuOpen && (
          <div className="absolute top-15 left-0 right-0 bg-white dark:bg-zinc-900 shadow-xl border-b border-slate-200 dark:border-zinc-800 z-40 md:hidden animate-fade-in">
            <ul className="flex flex-col p-3 gap-1">
              {links.map((link) => (
                <li key={link.path}>
                  <NavLink
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) => 
                      `px-3 py-2.5 rounded-lg flex items-center justify-between font-medium text-sm transition ${
                        isActive 
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 font-semibold' 
                          : 'text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-xl">{link.icon}</span>
                      <span>{link.name}</span>
                    </div>
                    {link.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400">
                        {link.badge}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
              <li className="border-t border-slate-100 dark:border-zinc-800 my-1"></li>
              <li>
                <NavLink
                  to="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg flex items-center gap-3 font-medium text-sm text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
                >
                  <span className="material-symbols-outlined text-xl">settings</span>
                  Settings
                </NavLink>
              </li>
              <li>
                <button
                  onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                  className="w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 font-medium text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <span className="material-symbols-outlined text-xl">logout</span>
                  Log Out
                </button>
              </li>
            </ul>
          </div>
        )}

        {/* Dynamic page router outlet */}
        <main className="flex-grow overflow-y-auto relative bg-slate-50/50 dark:bg-zinc-950">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

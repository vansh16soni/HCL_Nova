import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { API } from '../utils/api';

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!API.isLoggedIn()) {
      navigate('/login');
    } else {
      setUser(API.getUser());
    }
  }, [navigate]);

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
  };

  if (!API.isLoggedIn()) return null;

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { name: 'Learning Path', path: '/learning-path', icon: 'route' },
    { name: 'Skill Graph', path: '/skill-graph', icon: 'hub' },
    { name: 'Simulator', path: '/simulator', icon: 'monitoring' },
    { name: 'Learning Doctor', path: '/learning-doctor', icon: 'medical_services' },
    { name: 'Skill Radar', path: '/skill-radar', icon: 'radar' },
  ];

  return (
    <div className="flex h-screen bg-background dark:bg-zinc-950 text-on-background dark:text-zinc-100 font-body-md antialiased overflow-hidden transition-colors duration-200">
      {/* Sidebar - Desktop */}
      <nav className="hidden md:flex flex-col h-full py-lg px-md gap-sm bg-surface dark:bg-zinc-900 shadow-lg w-64 border-r border-outline-variant/20 dark:border-zinc-800/80 shrink-0 z-30">
        <div className="flex items-center gap-sm px-sm mb-lg">
          <span className="material-symbols-outlined text-primary dark:text-emerald-400 text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>psychiatry</span>
          <div>
            <h1 className="font-headline-md text-lg text-primary dark:text-emerald-400 font-bold leading-tight">LearnWise AI</h1>
            <p className="font-caption text-xs text-on-surface-variant dark:text-zinc-400">Adaptive Mentor</p>
          </div>
        </div>

        <button 
          onClick={() => navigate('/onboarding')} 
          className="bg-primary-container dark:bg-emerald-600 text-on-primary-container dark:text-white hover:bg-primary-container/90 dark:hover:bg-emerald-500 hover:scale-102 hover:shadow-md transition-all duration-300 font-label-md text-label-md rounded-lg py-sm px-md mb-md flex items-center justify-center gap-sm"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          New Goal
        </button>

        <ul className="flex flex-col gap-xs flex-1">
          {links.map((link) => (
            <li key={link.path}>
              <NavLink
                to={link.path}
                className={({ isActive }) => 
                  `rounded-lg font-semibold hover:scale-102 hover:shadow-sm transition-all duration-200 cursor-pointer active:scale-95 flex items-center gap-md px-md py-sm ${
                    isActive 
                      ? 'bg-primary-container text-on-primary-container shadow-md dark:bg-emerald-600 dark:text-white' 
                      : 'text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-800/60'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: location.pathname === link.path ? "'FILL' 1" : "'FILL' 0" }}>{link.icon}</span>
                {link.name}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="mt-auto border-t border-surface-variant/30 dark:border-zinc-800/80 pt-md flex flex-col gap-sm">
          <button 
            onClick={() => navigate('/settings')} 
            className={`text-left rounded-lg font-semibold hover:scale-102 transition-all duration-200 flex items-center gap-md px-md py-sm w-full ${
              location.pathname === '/settings'
                ? 'bg-primary-container text-on-primary-container shadow-md dark:bg-emerald-600 dark:text-white'
                : 'text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-800/60'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">settings</span>
            Settings
          </button>
          <button 
            onClick={handleLogout} 
            className="text-left text-error hover:bg-error-container/20 dark:hover:bg-red-950/20 rounded-lg font-semibold hover:scale-102 transition-all duration-200 flex items-center gap-md px-md py-sm w-full dark:text-red-400"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            Log Out
          </button>
        </div>
      </nav>

      {/* Main Content & Mobile View Wrapper */}
      <div className="flex-grow flex flex-col h-full overflow-hidden relative">
        {/* Mobile Header */}
        <header className="md:hidden flex justify-between items-center w-full px-gutter h-16 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl shadow-md border-b border-surface-variant dark:border-zinc-800 shrink-0 z-30 transition-colors">
          <div className="text-headline-md font-bold text-primary dark:text-emerald-400 flex items-center gap-xs">
            <span className="material-symbols-outlined text-primary dark:text-emerald-400 text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>psychiatry</span>
            LearnWise AI
          </div>
          <div className="flex items-center gap-sm">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-full hover:bg-primary-container/10 text-primary dark:text-emerald-400 dark:hover:bg-emerald-500/10"
            >
              <span className="material-symbols-outlined">{mobileMenuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="absolute top-16 left-0 right-0 bg-surface dark:bg-zinc-900 shadow-lg border-b border-surface-variant dark:border-zinc-800 z-40 md:hidden animate-in fade-in slide-in-from-top-5 duration-200">
            <ul className="flex flex-col py-sm">
              {links.map((link) => (
                <li key={link.path}>
                  <NavLink
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) => 
                      `px-gutter py-sm flex items-center gap-md font-semibold ${
                        isActive 
                          ? 'bg-primary-container/10 text-primary border-l-4 border-primary dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500' 
                          : 'text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-800/50'
                      }`
                    }
                  >
                    <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: location.pathname === link.path ? "'FILL' 1" : "'FILL' 0" }}>{link.icon}</span>
                    {link.name}
                  </NavLink>
                </li>
              ))}
              <li className="border-t border-surface-variant/30 dark:border-zinc-800 my-xs"></li>
              <li>
                <NavLink
                  to="/settings"
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) => 
                    `px-gutter py-sm flex items-center gap-md font-semibold ${
                      isActive 
                        ? 'bg-primary-container/10 text-primary border-l-4 border-primary dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500' 
                        : 'text-on-surface-variant dark:text-zinc-400 hover:bg-surface-container-high dark:hover:bg-zinc-800/50'
                    }`
                  }
                >
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: location.pathname === '/settings' ? "'FILL' 1" : "'FILL' 0" }}>settings</span>
                  Settings
                </NavLink>
              </li>
              <li>
                <button
                  onClick={() => { setMobileMenuOpen(false); navigate('/onboarding'); }}
                  className="w-full text-left px-gutter py-sm flex items-center gap-md font-semibold text-primary dark:text-emerald-400"
                >
                  <span className="material-symbols-outlined">add</span>
                  New Goal
                </button>
              </li>
              <li>
                <button
                  onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                  className="w-full text-left px-gutter py-sm flex items-center gap-md font-semibold text-error dark:text-red-400"
                >
                  <span className="material-symbols-outlined">logout</span>
                  Log Out
                </button>
              </li>
            </ul>
          </div>
        )}

        {/* Dynamic page router outlet */}
        <main className="flex-grow overflow-y-auto relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

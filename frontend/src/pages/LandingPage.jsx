import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../utils/api';

export default function LandingPage() {
  const navigate = useNavigate();
  const [goal, setGoal] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(API.isLoggedIn());
  }, []);

  const handleStart = () => {
    if (goal.trim()) {
      sessionStorage.setItem('lw_pending_goal', goal.trim());
    }
    navigate(loggedIn ? '/onboarding' : '/register');
  };

  const handleLogout = async () => {
    await API.logout();
    setLoggedIn(false);
  };

  return (
    <div className="bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 font-sans min-h-screen flex flex-col relative overflow-x-hidden transition-colors duration-200">
      {/* Background decorations */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-emerald-400/10 dark:bg-emerald-500/5 rounded-full filter blur-3xl pointer-events-none"></div>
      <div className="absolute top-20 right-1/4 w-96 h-96 bg-blue-400/10 dark:bg-blue-500/5 rounded-full filter blur-3xl pointer-events-none"></div>

      {/* Header */}
      <header className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl shadow-xs border-b border-slate-200/80 dark:border-zinc-800 sticky top-0 z-40 transition-colors duration-200">
        <div className="flex justify-between items-center w-full px-4 md:px-8 h-16 max-w-7xl mx-auto">
          <div onClick={() => navigate('/')} className="flex items-center gap-2.5 cursor-pointer">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>psychiatry</span>
            </div>
            <span className="text-xl font-bold text-slate-900 dark:text-white font-heading">LearnWise <span className="text-emerald-600 dark:text-emerald-400">AI</span></span>
          </div>
          
          <div className="flex items-center gap-2">
            {loggedIn ? (
              <>
                <button onClick={() => navigate('/dashboard')} className="text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl shadow-xs transition cursor-pointer">
                  Open Dashboard
                </button>
                <button onClick={handleLogout} className="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200 px-3 py-2 cursor-pointer">
                  Log out
                </button>
              </>
            ) : (
              <>
                <button onClick={() => navigate('/login')} className="text-sm font-semibold text-slate-700 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 px-3 py-2 transition cursor-pointer">
                  Log in
                </button>
                <button onClick={() => navigate('/register')} className="text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl shadow-xs transition cursor-pointer">
                  Sign up Free
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow flex flex-col justify-center items-center">
        <section className="relative w-full py-20 md:py-28 flex flex-col items-center justify-center hero-gradient border-b border-slate-200/60 dark:border-zinc-800">
          <div className="relative z-10 max-w-5xl mx-auto px-4 text-center flex flex-col items-center">
            
            <div className="inline-flex items-center gap-2 py-1 px-3.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-6 border border-emerald-200/80 dark:border-emerald-800 shadow-2xs">
              <span className="material-symbols-outlined text-sm">auto_awesome</span>
              Intelligent Adaptive Career Mentorship
            </div>

            <h1 className="text-4xl md:text-6xl text-slate-900 dark:text-white mb-6 max-w-4xl font-extrabold leading-tight font-heading tracking-tight">
              Master Any Tech Role With <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600 bg-clip-text text-transparent">Clinical Precision</span>
            </h1>

            <p className="text-base md:text-lg text-slate-600 dark:text-zinc-300 mb-8 max-w-2xl leading-relaxed">
              Tell us your target career goal. We analyze real job market requirements, diagnose your skill gaps, and build your personalized learning path.
            </p>

            {/* Search Input Group */}
            <div className="w-full max-w-2xl relative mb-4">
              <div className="flex flex-col sm:flex-row shadow-lg shadow-emerald-600/5 rounded-2xl overflow-hidden bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500 transition-all duration-300">
                <div className="flex-grow flex items-center px-4 py-3 sm:py-0">
                  <span className="material-symbols-outlined text-slate-400 mr-2.5 text-xl">search</span>
                  <input 
                    className="w-full bg-transparent border-none outline-none text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-0 py-3" 
                    id="hero-goal-input" 
                    placeholder="e.g. I want to become a Full-Stack Developer..." 
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleStart(); }}
                  />
                </div>
                <button 
                  onClick={handleStart}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-7 py-3.5 flex items-center justify-center gap-2 transition cursor-pointer text-sm shadow-xs"
                >
                  Get Roadmap
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </div>

              {/* Sample Target Roles Pills */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs text-slate-500 dark:text-zinc-400">
                <span>Popular Roles:</span>
                {[
                  "Full-Stack Developer",
                  "AI/ML Engineer",
                  "DevOps Engineer",
                  "Data Scientist",
                  "Cloud Architect"
                ].map((role, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => { setGoal(`I want to become a ${role}`); }}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-850 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-400 border border-slate-200/80 dark:border-zinc-700 transition cursor-pointer shadow-2xs"
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-20 bg-slate-50 dark:bg-zinc-950 w-full px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Core Capabilities</span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 mb-3 font-heading">Engineered for Maximum Retention & Speed</h2>
              <p className="text-slate-600 dark:text-zinc-400 text-sm max-w-2xl mx-auto">Our adaptive intelligence recalibrates continuously based on your learning speed, quizzes, and project execution.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Card 1 */}
              <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl p-6 hover-lift flex flex-col h-full relative overflow-hidden">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-5 border border-emerald-100 dark:border-emerald-900">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>route</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 font-heading">Backward Planning</h3>
                <p className="text-slate-600 dark:text-zinc-400 text-xs leading-relaxed flex-grow">
                  Reverse-engineer your dream job. We break down enterprise job descriptions into concrete, sequenced weekly learning milestones.
                </p>
              </div>

              {/* Card 2 */}
              <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl p-6 hover-lift flex flex-col h-full relative overflow-hidden">
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-5 border border-blue-100 dark:border-blue-900">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 font-heading">Learning Doctor</h3>
                <p className="text-slate-600 dark:text-zinc-400 text-xs leading-relaxed flex-grow">
                  Identify exact root causes of confusion. Get targeted remedial modules, code walkthroughs, and error pattern tracking.
                </p>
              </div>

              {/* Card 3 */}
              <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl p-6 hover-lift flex flex-col h-full relative overflow-hidden">
                <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-5 border border-purple-100 dark:border-purple-900">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>hub</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 font-heading">Interactive Skill Graph</h3>
                <p className="text-slate-600 dark:text-zinc-400 text-xs leading-relaxed flex-grow">
                  Navigate a multi-tier dependency web of foundational, core, and advanced topics. Unlock new capabilities systematically.
                </p>
              </div>

              {/* Card 4 */}
              <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl p-6 hover-lift flex flex-col h-full relative overflow-hidden">
                <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5 border border-amber-100 dark:border-amber-900">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>monitoring</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 font-heading">Career Simulator</h3>
                <p className="text-slate-600 dark:text-zinc-400 text-xs leading-relaxed flex-grow">
                  Simulate future career and salary trajectories based on study intensity, market demand data, and tech specializations.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 dark:bg-black py-8 px-4 md:px-8 border-t border-slate-800 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-white font-bold font-heading">
            <span className="material-symbols-outlined text-emerald-400">psychiatry</span>
            <span>LearnWise AI</span>
          </div>
          <div className="flex gap-6">
            <a className="hover:text-emerald-400 transition" href="#">Privacy Policy</a>
            <a className="hover:text-emerald-400 transition" href="#">Terms of Service</a>
            <a className="hover:text-emerald-400 transition" href="#">Architecture Guide</a>
          </div>
          <div>
            © 2026 LearnWise AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

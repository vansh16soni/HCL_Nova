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
    <div className="bg-background text-on-background font-body-md min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Background decorations */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-primary-container/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 pointer-events-none"></div>
      <div className="absolute top-10 right-10 w-64 h-64 bg-secondary-container/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 pointer-events-none"></div>
      <div className="absolute bottom-20 left-20 w-64 h-64 bg-tertiary-container/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 pointer-events-none"></div>

      {/* Header */}
      <header className="bg-white/80 dark:bg-inverse-surface/80 backdrop-blur-xl shadow-md sticky top-0 z-40 transition-colors duration-200">
        <div className="flex justify-between items-center w-full px-gutter h-16 max-w-container-max mx-auto">
          <div onClick={() => navigate('/')} className="flex items-center gap-sm cursor-pointer scale-102 active:scale-98 transition-transform">
            <span className="material-symbols-outlined text-primary-container text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>psychiatry</span>
            <span className="text-2xl font-headline-md font-bold text-primary">LearnWise AI</span>
          </div>
          <div className="flex items-center gap-sm">
            {loggedIn ? (
              <>
                <button onClick={() => navigate('/dashboard')} className="text-label-md font-semibold bg-primary text-on-primary px-4 py-2 rounded-full hover:opacity-90 transition">
                  Dashboard
                </button>
                <button onClick={handleLogout} className="text-label-md font-semibold text-on-surface-variant px-sm hover:underline ml-sm">
                  Log out
                </button>
              </>
            ) : (
              <>
                <button onClick={() => navigate('/login')} className="text-label-md font-semibold text-primary px-sm hover:underline">
                  Log in
                </button>
                <button onClick={() => navigate('/register')} className="text-label-md font-semibold bg-primary text-on-primary px-4 py-2 rounded-full hover:opacity-90 transition">
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow flex flex-col justify-center items-center">
        <section className="relative w-full py-24 md:py-32 flex flex-col items-center justify-center hero-gradient border-b border-surface-variant/40">
          <div className="relative z-10 max-w-container-max mx-auto px-gutter text-center flex flex-col items-center">
            <span className="inline-block py-1 px-3 rounded-full bg-surface-container-high text-on-surface-variant font-label-md text-sm mb-6 border border-outline-variant/50 shadow-sm">
              Intelligent Mentorship
            </span>
            <h1 className="font-display-lg text-4xl md:text-6xl text-on-background mb-6 max-w-4xl font-bold leading-tight">
              AI-Powered <span className="text-primary">Learning Mentor</span>
            </h1>
            <p className="font-body-lg text-lg text-on-surface-variant mb-10 max-w-2xl">
              Tell us what you want to become, and we'll build your personalised learning path. Clinical precision meets empathetic guidance.
            </p>
            {/* Search Input Group */}
            <div className="w-full max-w-2xl relative">
              <div className="flex flex-col sm:flex-row shadow-lg shadow-primary/10 rounded-xl overflow-hidden bg-white/70 border border-outline-variant/30 focus-within:ring-2 focus-within:ring-primary-container focus-within:border-primary-container transition-all duration-300 glass-card">
                <div className="flex-grow flex items-center px-4 py-3 sm:py-0">
                  <span className="material-symbols-outlined text-outline mr-3">search</span>
                  <input 
                    className="w-full bg-transparent border-none outline-none text-body-md font-body-md text-on-background placeholder:text-outline-variant focus:ring-0 py-3" 
                    id="hero-goal-input" 
                    placeholder="I want to become a Data Scientist..." 
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleStart(); }}
                  />
                </div>
                <button 
                  onClick={handleStart}
                  className="bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container transition-colors duration-200 font-semibold px-8 py-4 flex items-center justify-center hover:scale-102 active:scale-95"
                >
                  Get Started
                  <span className="material-symbols-outlined ml-2 text-[18px]">arrow_forward</span>
                </button>
              </div>
              <p className="text-xs text-outline mt-3 text-left pl-4 font-medium">
                Try: "UX Designer", "Python Developer", "Product Manager"
              </p>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-20 bg-surface w-full px-gutter">
          <div className="max-w-container-max mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-on-background mb-4">Your Pathway to Mastery</h2>
              <p className="text-on-surface-variant max-w-2xl mx-auto">Our adaptive system deconstructs your goals into achievable milestones, adjusting dynamically as you learn.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md md:gap-lg">
              {/* Card 1 */}
              <div className="bg-white border border-surface-variant rounded-xl p-6 shadow-md hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group flex flex-col h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-container/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-500"></div>
                <div className="w-12 h-12 bg-surface-container flex items-center justify-center rounded-lg mb-6 text-primary group-hover:bg-primary-container group-hover:text-on-primary transition-colors duration-300">
                  <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>route</span>
                </div>
                <h3 className="text-xl font-bold text-on-background mb-3">Backward Learning</h3>
                <p className="text-on-surface-variant flex-grow">
                  Start from your ultimate goal and work backwards. We identify the exact foundational skills required to reach your destination efficiently.
                </p>
              </div>
              {/* Card 2 */}
              <div className="bg-white border border-surface-variant rounded-xl p-6 shadow-md hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group flex flex-col h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-secondary-container/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-500"></div>
                <div className="w-12 h-12 bg-surface-container flex items-center justify-center rounded-lg mb-6 text-secondary group-hover:bg-secondary-container group-hover:text-on-secondary transition-colors duration-300">
                  <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>alt_route</span>
                </div>
                <h3 className="text-xl font-bold text-on-background mb-3">Adaptive Roadmap</h3>
                <p className="text-on-surface-variant flex-grow">
                  Learning isn't linear. Your roadmap recalibrates based on your progress, pacing, and comprehension levels in real-time.
                </p>
              </div>
              {/* Card 3 */}
              <div className="bg-white border border-surface-variant rounded-xl p-6 shadow-md hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group flex flex-col h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-tertiary-container/5 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-500"></div>
                <div className="w-12 h-12 bg-surface-container flex items-center justify-center rounded-lg mb-6 text-tertiary group-hover:bg-tertiary-container group-hover:text-on-tertiary transition-colors duration-300">
                  <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>hub</span>
                </div>
                <h3 className="text-xl font-bold text-on-background mb-3">Skill Graph</h3>
                <p className="text-on-surface-variant flex-grow">
                  Visualize your knowledge in an interactive map. See how concepts connect and identify gaps before they become obstacles.
                </p>
              </div>
              {/* Card 4 */}
              <div className="bg-white border border-surface-variant rounded-xl p-6 shadow-md hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group flex flex-col h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary-fixed-dim/10 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-500"></div>
                <div className="w-12 h-12 bg-surface-container flex items-center justify-center rounded-lg mb-6 text-primary-fixed-dim group-hover:bg-primary-fixed-dim group-hover:text-on-primary-fixed-variant transition-colors duration-300">
                  <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>history</span>
                </div>
                <h3 className="text-xl font-bold text-on-background mb-3">Career Time Machine</h3>
                <p className="text-on-surface-variant flex-grow">
                  Simulate future projections of your career growth based on current learning trajectories and market demand data.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-inverse-surface py-6 px-gutter border-t border-outline-variant/20">
        <div className="max-w-container-max mx-auto flex flex-col md:flex-row justify-between items-center gap-md text-inverse-on-surface">
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-primary-fixed-dim">psychiatry</span>
            <span className="font-semibold">LearnWise AI</span>
          </div>
          <div className="flex gap-md text-sm text-surface-variant">
            <a className="hover:text-primary-fixed-dim transition-colors" href="#">Privacy Policy</a>
            <a className="hover:text-primary-fixed-dim transition-colors" href="#">Terms of Service</a>
            <a className="hover:text-primary-fixed-dim transition-colors" href="#">Contact Support</a>
          </div>
          <div className="text-sm text-surface-variant">
            © 2026 LearnWise AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

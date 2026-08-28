import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { API } from '../utils/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Register account
      await API.register(email, password, name);
      
      // 2. Automatically log in after registration
      const loginRes = await API.login(email, password);
      const authData = loginRes.data;
      API.setSession(authData.token, authData.user, authData.profile, authData.refreshToken);
      
      navigate('/onboarding');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4fbf4] dark:bg-[#05050f] text-on-background dark:text-zinc-100 flex items-center justify-center p-md relative overflow-y-auto transition-colors duration-500 animate-fade-in-up">
      {/* Background decorations */}
      <div className="cosmic-background">
        <div className="starfield">
          <div className="star-group-1"></div>
          <div className="star-group-2"></div>
          <div className="star-group-3"></div>
        </div>
        <div className="cosmic-nebula-blue"></div>
        <div className="cosmic-nebula-purple"></div>
      </div>

      <main className="w-full max-w-[480px] mx-auto z-10">
        <div className="text-center mb-xl">
          <h1 className="font-display-lg text-4xl text-indigo-600 dark:text-cyan-400 font-bold flex justify-center items-center gap-xs animate-fade-in-up">
            <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>rocket</span>
            LearnWise AI
          </h1>
          <p className="text-on-surface-variant dark:text-zinc-400 font-bold mt-sm">Your Stellar Learning Mentor</p>
        </div>

        <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-xl shadow-lg backdrop-blur-md bg-white/30 dark:bg-zinc-950/40 animate-fade-in-up">
          <h2 className="text-2xl font-bold text-on-background dark:text-zinc-50 mb-sm">Create Account</h2>
          <p className="text-on-surface-variant dark:text-zinc-400 mb-lg">Start building your personalized learning roadmap.</p>

          {error && (
            <div className="mb-md p-sm bg-error-container/20 border border-error/30 dark:border-red-900/30 text-error dark:text-red-400 rounded-lg text-sm font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-md">
            <div className="flex flex-col gap-xs">
              <label className="font-semibold text-sm text-on-surface dark:text-zinc-300" htmlFor="name">Full Name</label>
              <input 
                id="name" 
                type="text" 
                required
                className="w-full rounded-lg border border-outline-variant dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-on-surface dark:text-zinc-100 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500 focus:border-transparent transition"
                placeholder="Priya Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-xs">
              <label className="font-semibold text-sm text-on-surface dark:text-zinc-300" htmlFor="email">Email Address</label>
              <input 
                id="email" 
                type="email" 
                required
                className="w-full rounded-lg border border-outline-variant dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-on-surface dark:text-zinc-100 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500 focus:border-transparent transition"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-xs">
              <label className="font-semibold text-sm text-on-surface dark:text-zinc-300" htmlFor="password">Password</label>
              <input 
                id="password" 
                type="password" 
                required
                className="w-full rounded-lg border border-outline-variant dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-on-surface dark:text-zinc-100 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500 focus:border-transparent transition"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white font-semibold py-3 rounded-lg shadow-md transition-colors mt-sm disabled:opacity-50 hover:scale-[1.01] active:scale-95 duration-200"
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-lg pt-md border-t border-surface-variant/30 dark:border-zinc-800/80 text-center">
            <p className="text-sm text-on-surface-variant dark:text-zinc-400">
              Already have an account? <Link to="/login" className="text-indigo-600 dark:text-cyan-400 font-semibold hover:underline">Log in</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { API } from '../utils/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await API.login(email, password);
      const authData = res.data;
      API.setSession(authData.token, authData.user, authData.profile, authData.refreshToken);
      
      // Route admin directly to admin panel, regular users to dashboard or onboarding
      if (authData.user && authData.user.role === 'admin') {
        navigate('/admin');
      } else if (authData.profile && authData.profile.onboardingComplete) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setLoading(true);
    setError('');

    try {
      const res = await API.login(demoEmail, demoPassword);
      const authData = res.data;
      API.setSession(authData.token, authData.user, authData.profile, authData.refreshToken);
      
      if (authData.user && authData.user.role === 'admin') {
        navigate('/admin');
      } else if (authData.profile && authData.profile.onboardingComplete) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-md relative overflow-y-auto">
      {/* Background decorations */}
      <div className="absolute top-[10%] right-[10%] w-[300px] h-[300px] rounded-full bg-primary-container/5 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[20%] left-[5%] w-[250px] h-[250px] rounded-full bg-tertiary-container/5 blur-3xl pointer-events-none"></div>

      <main className="w-full max-w-[480px] mx-auto z-10">
        <div className="text-center mb-xl">
          <h1 className="font-display-lg text-4xl text-primary font-bold flex justify-center items-center gap-xs">
            <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>psychiatry</span>
            LearnWise AI
          </h1>
          <p className="text-on-surface-variant font-medium mt-sm">Your AI-Powered Learning Mentor</p>
        </div>

        <div className="bg-white border border-surface-variant rounded-xl p-xl shadow-lg shadow-primary/5">
          <h2 className="text-2xl font-bold text-on-background mb-sm">Welcome Back</h2>
          <p className="text-on-surface-variant mb-lg">Log in to resume your learning journey.</p>

          {error && (
            <div className="mb-md p-sm bg-error-container/20 border border-error/30 text-error rounded-lg text-sm font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-md">
            <div className="flex flex-col gap-xs">
              <label className="font-semibold text-sm text-on-surface" htmlFor="email">Email Address</label>
              <input 
                id="email" 
                type="email" 
                required
                className="w-full rounded-lg border border-outline-variant bg-surface px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-xs">
              <div className="flex justify-between items-center">
                <label className="font-semibold text-sm text-on-surface" htmlFor="password">Password</label>
                <a className="text-xs text-primary hover:underline" href="#">Forgot password?</a>
              </div>
              <input 
                id="password" 
                type="password" 
                required
                className="w-full rounded-lg border border-outline-variant bg-surface px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-semibold py-3 rounded-lg shadow-md transition-colors mt-sm disabled:opacity-50"
            >
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          {/* Quick Demo Access / Dummy Accounts */}
          <div className="mt-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-primary">key</span>
                Demo / Dummy Accounts
              </span>
              <span className="text-[11px] text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-medium border border-emerald-200">
                1-Click Quick Login
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickLogin('demo@learnwise.com', 'password123')}
                disabled={loading}
                className="flex flex-col text-left p-2.5 rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 hover:border-primary/40 transition text-xs group cursor-pointer"
              >
                <div className="flex items-center justify-between font-semibold text-primary mb-1">
                  <span>🎓 Student Demo</span>
                  <span className="material-symbols-outlined text-sm group-hover:translate-x-0.5 transition-transform">login</span>
                </div>
                <div className="text-slate-600 font-mono text-[11px]">demo@learnwise.com</div>
                <div className="text-slate-400 font-mono text-[10px]">pass: password123</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin@learnwise.com', 'admin12345')}
                disabled={loading}
                className="flex flex-col text-left p-2.5 rounded-lg border border-purple-200 bg-purple-50 hover:bg-purple-100 hover:border-purple-300 transition text-xs group cursor-pointer"
              >
                <div className="flex items-center justify-between font-semibold text-purple-700 mb-1">
                  <span>🛡️ Admin Demo</span>
                  <span className="material-symbols-outlined text-sm group-hover:translate-x-0.5 transition-transform">login</span>
                </div>
                <div className="text-slate-600 font-mono text-[11px]">admin@learnwise.com</div>
                <div className="text-slate-400 font-mono text-[10px]">pass: admin12345</div>
              </button>
            </div>
          </div>

          <div className="mt-lg pt-md border-t border-surface-variant/30 text-center">
            <p className="text-sm text-on-surface-variant">
              Don't have an account? <Link to="/register" className="text-primary font-semibold hover:underline">Sign up</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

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
          <h2 className="text-2xl font-bold text-on-background mb-sm">Create Account</h2>
          <p className="text-on-surface-variant mb-lg">Start building your personalized learning roadmap.</p>

          {error && (
            <div className="mb-md p-sm bg-error-container/20 border border-error/30 text-error rounded-lg text-sm font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-md">
            <div className="flex flex-col gap-xs">
              <label className="font-semibold text-sm text-on-surface" htmlFor="name">Full Name</label>
              <input 
                id="name" 
                type="text" 
                required
                className="w-full rounded-lg border border-outline-variant bg-surface px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                placeholder="Priya Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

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
              <label className="font-semibold text-sm text-on-surface" htmlFor="password">Password</label>
              <input 
                id="password" 
                type="password" 
                required
                minLength={8}
                className="w-full rounded-lg border border-outline-variant bg-surface px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                placeholder="Min 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-semibold py-3 rounded-lg shadow-md transition-colors mt-sm disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-lg pt-md border-t border-surface-variant/30 text-center">
            <p className="text-sm text-on-surface-variant">
              Already have an account? <Link to="/login" className="text-primary font-semibold hover:underline">Log in</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

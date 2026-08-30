import React, { useEffect, useState } from 'react';
import { API } from '../utils/api';

export default function SkillRadarPage() {
  const [trends, setTrends] = useState([]);
  const [emerging, setEmerging] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRadarData();
  }, []);

  const fetchRadarData = async () => {
    try {
      setLoading(true);
      setError('');
      const trendsRes = await API.getTrends();
      const emergingRes = await API.getEmergingSkills();
      
      setTrends(trendsRes.data || []);
      setEmerging(emergingRes.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load skill demand radar data.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center h-full">
        <div className="text-center space-y-md">
          <span className="material-symbols-outlined text-primary text-5xl animate-spin">sync</span>
          <p className="text-on-surface-variant font-semibold">Fetching job market demand trends...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow p-4 md:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto h-full">
      <div className="border-b border-slate-200/80 dark:border-zinc-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>radar</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-heading">
              Real-World Job Market Radar
            </h2>
            <p className="text-slate-500 dark:text-zinc-400 text-xs">
              Live job market demand scoring, salary brackets, and trending tech skills across hiring companies.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        
        {/* Trending Skills (Market Demand) */}
        <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 font-heading">
              <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-xl">trending_up</span>
              Highest Demand Technologies
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              Active Job Posts
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Skills with the highest volume of postings and year-over-year tech job growth.
          </p>

          <div className="space-y-3">
            {trends.map((item, idx) => {
              const score = item.demandScore || (85 - idx * 5);
              return (
                <div key={idx} className="p-4 rounded-xl border border-slate-200/70 dark:border-zinc-800 bg-white/60 dark:bg-zinc-800/50 space-y-2 hover-lift">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">{item.name || item}</span>
                    <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                      {score}/100 Demand
                    </span>
                  </div>
                  {/* Horizontal progress bar */}
                  <div className="w-full bg-slate-100 dark:bg-zinc-700 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-600 h-full rounded-full transition-all duration-700" 
                      style={{ width: `${score}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-zinc-400 font-medium">
                    <span>YoY Growth: <strong className="text-slate-700 dark:text-zinc-300">+{item.growthRate || (15 - idx * 2)}%</strong></span>
                    <span>Avg Band: <strong className="text-slate-700 dark:text-zinc-300">{item.salaryRange || '₹8-16 LPA'}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emerging Skills (Growth/Future Projections) */}
        <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 font-heading">
              <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-xl">auto_awesome</span>
              Emerging High-Velocity Skills
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              Future Trajectory
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Rapidly growing capabilities in next-gen software engineering, cloud, and AI architectures.
          </p>

          <div className="space-y-3">
            {emerging.map((item, idx) => {
              const growth = item.growthRate || (48 - idx * 7);
              return (
                <div key={idx} className="p-4 rounded-xl border border-slate-200/70 dark:border-zinc-800 bg-white/60 dark:bg-zinc-800/50 space-y-2 hover-lift">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 dark:text-white">{item.name || item}</span>
                    <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
                      +{growth}% Momentum
                    </span>
                  </div>
                  {/* Horizontal progress bar */}
                  <div className="w-full bg-slate-100 dark:bg-zinc-700 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-blue-600 h-full rounded-full transition-all duration-700" 
                      style={{ width: `${Math.min(growth * 2, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-zinc-400 font-medium">
                    <span>Adoption: <strong className="text-slate-700 dark:text-zinc-300">{item.adoptionRate || 'High-Growth'}</strong></span>
                    <span>Domain: <strong className="text-slate-700 dark:text-zinc-300">{item.domain || 'Cloud & AI'}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}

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
    <div className="flex-grow p-md md:p-xl space-y-xl max-w-container-max mx-auto overflow-y-auto h-full animate-fade-in-up relative z-10">
      <div className="border-b border-surface-variant/30 dark:border-zinc-800/60 pb-md">
        <h2 className="text-2xl font-bold text-on-background dark:text-zinc-50 flex items-center gap-xs">
          <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400 text-2xl">radar</span>
          Cosmic Sector Signal Radar
        </h2>
        <p className="text-on-surface-variant dark:text-zinc-400 text-sm mt-xs">
          Deep-space telemetric demand scanners. Ground your trajectory recommendations in active galaxy sectors.
        </p>
      </div>

      {error && (
        <div className="p-sm bg-error-container/20 border border-error/30 dark:border-red-900/30 text-error dark:text-red-400 rounded-lg text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-md md:gap-lg">
        
        {/* Trending Skills (Market Demand) */}
        <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-lg space-y-md backdrop-blur-md bg-white/30 dark:bg-zinc-950/40">
          <h3 className="text-base font-bold text-on-surface dark:text-zinc-150 flex items-center gap-xs">
            <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400 text-xl">rocket_launch</span>
            High-Density Sector Signals
          </h3>
          <p className="text-xs text-on-surface-variant dark:text-zinc-400 font-semibold">
            Sectors with the highest density of active hiring spacecraft and YoY expansions.
          </p>

          <div className="space-y-sm">
            {trends.map((item, idx) => (
              <div key={idx} className="p-md rounded-lg border border-outline-variant/20 dark:border-zinc-800 bg-surface/50 dark:bg-zinc-850/40 space-y-sm animate-fade-in-up">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-on-surface dark:text-zinc-200">{item.name || item}</span>
                  <span className="text-xs text-indigo-600 dark:text-cyan-400 font-bold">
                    {item.demandScore || (80 - idx * 5)}/100 Telemetry
                  </span>
                </div>
                {/* Horizontal progress bar */}
                <div className="w-full bg-surface-variant/35 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-600 dark:bg-cyan-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${item.demandScore || (80 - idx * 5)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-on-surface-variant dark:text-zinc-400 font-bold">
                  <span>Growth: +{item.growthRate || (15 - idx * 2)}% YoY</span>
                  <span>Docking Yield: {item.salaryRange || '₹6-12 LPA'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Emerging Skills (Growth/Future Projections) */}
        <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-lg space-y-md backdrop-blur-md bg-white/30 dark:bg-zinc-950/40">
          <h3 className="text-base font-bold text-on-surface dark:text-zinc-150 flex items-center gap-xs">
            <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400 text-xl">stars</span>
            Emerging Sectors (High Momentum)
          </h3>
          <p className="text-xs text-on-surface-variant dark:text-zinc-400 font-semibold">
            Newly discovered star systems with rapid velocity shifts in tech domains.
          </p>

          <div className="space-y-sm">
            {emerging.map((item, idx) => (
              <div key={idx} className="p-md rounded-lg border border-outline-variant/20 dark:border-zinc-800 bg-surface/50 dark:bg-zinc-850/40 space-y-sm animate-fade-in-up">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-on-surface dark:text-zinc-200">{item.name || item}</span>
                  <span className="text-xs text-purple-600 dark:text-fuchsia-400 font-bold">
                    +{item.growthRate || (45 - idx * 8)}% Warp Speed
                  </span>
                </div>
                {/* Horizontal progress bar */}
                <div className="w-full bg-surface-variant/35 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-purple-600 dark:bg-fuchsia-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${item.growthRate || (45 - idx * 8)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-on-surface-variant dark:text-zinc-400 font-bold">
                  <span>Discovery: {item.adoptionRate || 'Early-Stage'}</span>
                  <span>Cosmic Sector: {item.domain || 'Generative AI'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}

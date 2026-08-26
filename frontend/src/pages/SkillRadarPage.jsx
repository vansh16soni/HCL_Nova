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
    <div className="flex-grow p-md md:p-xl space-y-xl max-w-container-max mx-auto overflow-y-auto h-full">
      <div className="border-b border-surface-variant/30 pb-md">
        <h2 className="text-2xl font-bold text-on-background flex items-center gap-xs">
          <span className="material-symbols-outlined text-primary text-2xl">radar</span>
          Real-World Skill Radar
        </h2>
        <p className="text-on-surface-variant text-sm mt-xs">
          Job market demand scoring and skill trends. Ground your learning recommendations in real placement needs.
        </p>
      </div>

      {error && (
        <div className="p-sm bg-error-container/20 border border-error/30 text-error rounded-lg text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-md md:gap-lg">
        
        {/* Trending Skills (Market Demand) */}
        <div className="glass-panel border border-outline-variant/30 rounded-xl p-lg space-y-md">
          <h3 className="text-base font-bold text-on-surface flex items-center gap-xs">
            <span className="material-symbols-outlined text-primary text-xl">trending_up</span>
            Top Trending Skills
          </h3>
          <p className="text-xs text-on-surface-variant font-semibold">
            Skills with the highest volume of postings and year-over-year job growth.
          </p>

          <div className="space-y-sm">
            {trends.map((item, idx) => (
              <div key={idx} className="p-md rounded-lg border border-outline-variant/20 bg-surface/50 space-y-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-on-surface">{item.name || item}</span>
                  <span className="text-xs text-primary font-bold">
                    {item.demandScore || (80 - idx * 5)}/100 Demand
                  </span>
                </div>
                {/* Horizontal progress bar */}
                <div className="w-full bg-surface-variant/50 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-primary h-full rounded-full transition-all duration-500" 
                    style={{ width: `${item.demandScore || (80 - idx * 5)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-on-surface-variant font-bold">
                  <span>Growth: +{item.growthRate || (15 - idx * 2)}% YoY</span>
                  <span>Avg Salary: {item.salaryRange || '₹6-12 LPA'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Emerging Skills (Growth/Future Projections) */}
        <div className="glass-panel border border-outline-variant/30 rounded-xl p-lg space-y-md">
          <h3 className="text-base font-bold text-on-surface flex items-center gap-xs">
            <span className="material-symbols-outlined text-primary text-xl">auto_awesome</span>
            Emerging Skills (High Growth)
          </h3>
          <p className="text-xs text-on-surface-variant font-semibold">
            Emerging tech domains with sharp trajectory spikes in modern startup recruitment.
          </p>

          <div className="space-y-sm">
            {emerging.map((item, idx) => (
              <div key={idx} className="p-md rounded-lg border border-outline-variant/20 bg-surface/50 space-y-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-on-surface">{item.name || item}</span>
                  <span className="text-xs text-secondary font-bold">
                    +{item.growthRate || (45 - idx * 8)}% Momentum
                  </span>
                </div>
                {/* Horizontal progress bar */}
                <div className="w-full bg-surface-variant/50 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-secondary h-full rounded-full transition-all duration-500" 
                    style={{ width: `${item.growthRate || (45 - idx * 8)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-on-surface-variant font-bold">
                  <span>Adoption Rate: {item.adoptionRate || 'Early-Stage'}</span>
                  <span>Key Domain: {item.domain || 'Generative AI'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}

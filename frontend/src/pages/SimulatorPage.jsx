import React, { useState } from 'react';
import { Line } from 'react-chartjs-2';
import { useTheme } from '../context/ThemeContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { API } from '../utils/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function SimulatorPage() {
  const [scenario, setScenario] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const { theme, isDark } = useTheme();

  const handleSimulate = async (e) => {
    e.preventDefault();
    if (!scenario.trim()) return;

    try {
      setLoading(true);
      setError('');
      setResult(null);

      const res = await API.simulateScenario(scenario.trim());
      setResult(res.data);
    } catch (err) {
      setError(err.message || 'Simulation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const chartLabels = result ? result.salaryProjection.map((_, idx) => `Month ${idx + 1}`) : [];
  const salaryData = result ? result.salaryProjection.map(p => p.amount / 100000) : [];
  const marketData = result ? result.salaryProjection.map(p => p.marketAverage / 100000) : [];

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Projected Space Sector Yield (LPA)',
        data: salaryData,
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.15)',
        tension: 0.3,
        fill: true,
      },
      {
        label: 'Market System Average (LPA)',
        data: marketData,
        borderColor: 'rgba(168, 85, 247, 0.5)',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        tension: 0.3,
      },
    ],
  };

  const gridColor = isDark ? 'rgba(168, 85, 247, 0.2)' : 'rgba(99, 102, 241, 0.15)';
  const labelColor = isDark ? '#c084fc' : '#4b5563';
  const titleColor = isDark ? '#e9d5ff' : '#374151';
  const legendColor = isDark ? '#e9d5ff' : '#1f2937';

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { 
        position: 'bottom', 
        labels: { 
          color: legendColor,
          font: { family: 'Inter', weight: '600' } 
        } 
      },
    },
    scales: {
      x: {
        grid: { color: gridColor },
        ticks: { color: labelColor },
      },
      y: {
        title: { 
          display: true, 
          text: 'Salary in Lakhs (₹ LPA)', 
          color: titleColor,
          font: { family: 'Inter', weight: 'bold' } 
        },
        grid: { color: gridColor },
        ticks: { color: labelColor },
        suggestedMin: 3,
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <div className="flex-grow p-md md:p-xl space-y-xl max-w-container-max mx-auto overflow-y-auto h-full animate-fade-in-up relative z-10">
      <div className="border-b border-surface-variant/30 dark:border-zinc-800/60 pb-md">
        <h2 className="text-2xl font-bold text-on-background dark:text-zinc-50 flex items-center gap-xs">
          <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400 text-2xl">satellite_alt</span>
          Warp Simulator Engine
        </h2>
        <p className="text-on-surface-variant dark:text-zinc-400 text-sm mt-xs">
          Run "What If?" trajectory warp simulations. Calculate warp speeds, fuel milestones, and stellar company docking ports.
        </p>
      </div>

      <div className="glass-panel border border-outline-variant/30 dark:border-zinc-850 rounded-xl p-lg backdrop-blur-md bg-white/30 dark:bg-zinc-950/40">
        <form onSubmit={handleSimulate} className="flex flex-col gap-sm">
          <label className="font-bold text-sm text-on-surface dark:text-zinc-200">Specify your hyperdrive speed and sector destination constraints</label>
          <textarea
            className="w-full h-24 rounded-lg border border-outline-variant dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-on-surface dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500 focus:border-transparent font-medium resize-none p-md placeholder:text-outline"
            placeholder="E.g., 'I want to study 15 hours/week for 9 months and focus heavily on Machine Learning Ops...'"
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !scenario.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white hover:scale-102 font-bold text-sm px-lg py-2.5 rounded-lg flex items-center gap-xs shadow-md shadow-indigo-500/20 disabled:opacity-50 transition duration-200"
            >
              <span className="material-symbols-outlined text-[18px]">timeline</span>
              {loading ? 'Powering Warp Cores...' : 'Project Trajectory'}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="p-sm bg-error-container/20 border border-error/30 dark:border-red-900/30 text-error dark:text-red-400 rounded-lg text-sm font-semibold">
          {error}
        </div>
      )}

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-md md:gap-lg animate-in fade-in duration-300">
          <div className="glass-panel border border-outline-variant/30 dark:border-zinc-850 rounded-xl p-lg flex flex-col h-[350px] lg:col-span-2">
            <h3 className="font-bold text-on-surface dark:text-zinc-100 text-base mb-sm flex items-center gap-xs">
              <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400">rocket_launch</span>
              Projected Orbit Velocity (₹ LPA Trajectory)
            </h3>
            <div className="flex-grow relative min-h-[250px]">
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>

          <div className="glass-panel border border-outline-variant/30 dark:border-zinc-850 rounded-xl p-lg space-y-md lg:col-span-1">
            <h3 className="font-bold text-on-surface dark:text-zinc-100 text-base flex items-center gap-xs">
              <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400">explore</span>
              Warp Destination Prospects
            </h3>

            <div className="space-y-sm">
              {result.matchingJobs.map((item, idx) => (
                <div key={idx} className="p-md rounded-lg border border-outline-variant/20 dark:border-zinc-800 bg-surface/50 dark:bg-zinc-800/40 flex items-center justify-between gap-md">
                  <div>
                    <div className="text-xs bg-indigo-500/10 text-indigo-600 dark:bg-cyan-500/10 dark:text-cyan-400 font-bold px-2 py-0.5 rounded-full inline-block mb-xs">
                      {item.role}
                    </div>
                    <div className="text-sm font-bold text-on-surface dark:text-zinc-200">{item.company}</div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-indigo-600 dark:text-cyan-400 block">{item.salary}</span>
                    <span className="text-[10px] text-on-surface-variant dark:text-zinc-400 font-bold">Match: {item.matchPercentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel border border-outline-variant/30 dark:border-zinc-850 rounded-xl p-lg lg:col-span-3 space-y-md">
            <h3 className="font-bold text-on-surface dark:text-zinc-100 text-base flex items-center gap-xs">
              <span className="material-symbols-outlined text-purple-600 dark:text-fuchsia-450">navigation</span>
              Trajectory Warp Checkpoints
            </h3>

            <div className="relative pl-6 space-y-md pt-xs">
              <div className="absolute left-2.5 top-0 bottom-2 w-0.5 border-l-2 border-dashed border-outline-variant/40 dark:border-zinc-800/80"></div>

              {result.roadmapCheckpoints.map((cp, idx) => (
                <div key={idx} className="relative">
                  <div className="absolute -left-[27px] top-1.5 w-3.5 h-3.5 rounded-full bg-indigo-600 dark:bg-cyan-500 border-2 border-white dark:border-zinc-950 shadow-sm flex items-center justify-center"></div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-sm pl-sm">
                    <div>
                      <h4 className="font-bold text-sm text-on-surface dark:text-zinc-200">{cp.milestone}</h4>
                      <p className="text-xs text-on-surface-variant dark:text-zinc-400 mt-0.5 leading-relaxed">{cp.skillsUnlocked}</p>
                    </div>
                    <span className="px-sm py-0.5 bg-indigo-500/10 border border-indigo-500/20 dark:bg-cyan-500/10 dark:border-cyan-500/20 rounded text-[10px] font-bold text-indigo-600 dark:text-cyan-400 self-start sm:self-center">
                      Unlock: Month {cp.unlockedAtMonth}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

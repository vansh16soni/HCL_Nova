import React, { useState } from 'react';
import { API } from '../utils/api';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function SimulatorPage() {
  const [scenario, setScenario] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSimulate = async (e) => {
    e.preventDefault();
    if (!scenario.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await API.runSimulation(scenario.trim());
      setResult(res.data);
    } catch (err) {
      setError(err.message || 'Simulation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Chart data setup if results are loaded
  const chartLabels = result ? result.salaryProjection.map((_, idx) => `Month ${idx + 1}`) : [];
  const salaryData = result ? result.salaryProjection.map(p => p.amount / 100000) : []; // in LPA (Lakhs Per Annum)
  const marketData = result ? result.salaryProjection.map(p => p.marketAverage / 100000) : [];

  const chartData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'Your Projected Salary (LPA)',
        data: salaryData,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.3,
        fill: true,
      },
      {
        label: 'Market Average (LPA)',
        data: marketData,
        borderColor: 'rgba(109, 59, 215, 0.5)',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        tension: 0.3,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom', labels: { font: { family: 'Inter', weight: '600' } } },
    },
    scales: {
      y: {
        title: { display: true, text: 'Salary in Lakhs (₹ LPA)', font: { family: 'Inter', weight: 'bold' } },
        suggestedMin: 3,
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <div className="flex-grow p-4 md:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto h-full">
      <div className="border-b border-slate-200/80 dark:border-zinc-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>monitoring</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-heading">
              Career Time Machine Simulator
            </h2>
            <p className="text-slate-500 dark:text-zinc-400 text-xs">
              Simulate "What If?" scenarios on your study timeframe, predict salary jumps (₹ LPA), and preview job qualification milestones.
            </p>
          </div>
        </div>
      </div>

      {/* Input Box & Presets */}
      <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl p-6 shadow-xs border border-slate-200/80">
        <form onSubmit={handleSimulate} className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-zinc-400">Define Simulation Scenario</label>
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              Monte Carlo Model
            </span>
          </div>

          {/* Quick Scenario Chips */}
          <div className="flex flex-wrap gap-1.5 mb-1">
            {[
              "Study 15 hours/week for 6 months focusing on Full-Stack Next.js and Node APIs",
              "Dedicate 25 hours/week to Machine Learning, PyTorch and MLOps deployments",
              "Study 8 hours/week on DevOps, Docker, Kubernetes and AWS Cloud Practitioner"
            ].map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setScenario(chip)}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-400 border border-slate-200 dark:border-zinc-700 transition cursor-pointer"
              >
                + {chip.slice(0, 48)}...
              </button>
            ))}
          </div>

          <textarea
            className="w-full h-24 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/80 focus:bg-white dark:focus:bg-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-xs p-3 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 resize-none transition"
            placeholder="E.g., 'I want to study 15 hours/week for 9 months and focus heavily on Machine Learning Ops...'"
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !scenario.trim()}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-xs disabled:opacity-50 transition cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">auto_awesome</span>
              {loading ? 'Running AI Simulation...' : 'Generate Career Projection'}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Simulation Output */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 animate-fade-in">
          
          {/* Salary Projections Line Chart */}
          <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-6 flex flex-col h-[400px] shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 font-heading">
                <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-xl">trending_up</span>
                Projected Compensation (₹ LPA)
              </h3>
              <span className="text-xs text-slate-400 dark:text-zinc-500">Market Baseline vs You</span>
            </div>
            <div className="flex-1 relative min-h-[300px]">
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>

          {/* Job Prospects Matching */}
          <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-6 flex flex-col shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 font-heading">
                <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 text-xl">work</span>
                Matched Target Roles
              </h3>
              <span className="text-xs text-slate-400 dark:text-zinc-500">Placement Probability</span>
            </div>
            <div className="space-y-2.5 flex-grow overflow-y-auto">
              {result.jobProspects.map((job, idx) => (
                <div key={idx} className="p-3.5 rounded-xl border border-slate-200/70 dark:border-zinc-800 bg-white/60 dark:bg-zinc-800/50 flex items-center justify-between gap-3 hover-lift">
                  <div>
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white">{job.title}</h4>
                    <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">Salary Band: <strong className="text-slate-700 dark:text-zinc-300">{job.salary}</strong> | Growth: +{job.growthRate}%</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full inline-block border border-emerald-200 dark:border-emerald-800">
                      {job.matchScore}% Match
                    </div>
                    <div className="text-[10px] text-slate-400 dark:text-zinc-500 font-medium mt-0.5">Demand: {job.demand}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Milestones Timeline */}
          <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-6 col-span-1 lg:col-span-2 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2 font-heading">
              <span className="material-symbols-outlined text-purple-600 dark:text-purple-400 text-xl">timeline</span>
              Simulated Skill Milestones Timeline
            </h3>
            <div className="relative pl-6 space-y-4 border-l border-slate-200 dark:border-zinc-800 ml-4">
              {result.timeline.map((month) => (
                <div key={month.month} className="relative">
                  {/* Circle node */}
                  <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-emerald-600 border-2 border-white dark:border-zinc-900 shadow-xs flex items-center justify-center"></div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/60 dark:border-zinc-700/60">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white">Month {month.month}: {month.description}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        {month.skillLevel}% Competency
                      </span>
                    </div>
                    {month.milestones && month.milestones.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {month.milestones.map((m, mIdx) => (
                          <span key={mIdx} className="px-2 py-0.5 bg-white dark:bg-zinc-750 border border-slate-200 dark:border-zinc-700 rounded-md text-[10px] font-semibold text-slate-700 dark:text-zinc-300 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[11px] text-emerald-600">check</span>
                            {m}
                          </span>
                        ))}
                      </div>
                    )}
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

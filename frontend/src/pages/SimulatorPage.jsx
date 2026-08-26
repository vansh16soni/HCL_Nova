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
    <div className="flex-grow p-md md:p-xl space-y-xl max-w-container-max mx-auto overflow-y-auto h-full">
      <div className="border-b border-surface-variant/30 pb-md">
        <h2 className="text-2xl font-bold text-on-background flex items-center gap-xs">
          <span className="material-symbols-outlined text-primary text-2xl">monitoring</span>
          Career Time Machine
        </h2>
        <p className="text-on-surface-variant text-sm mt-xs">
          Run "What If?" simulations on your learning roadmap. Predict salary growth, matching job prospects, and milestones.
        </p>
      </div>

      {/* Input Box */}
      <div className="glass-panel border border-outline-variant/30 rounded-xl p-lg bg-gradient-to-r from-surface to-surface-container-low">
        <form onSubmit={handleSimulate} className="flex flex-col gap-sm">
          <label className="font-bold text-sm text-on-surface">Enter your study timeframe and target conditions</label>
          <textarea
            className="w-full h-24 rounded-lg border border-outline-variant bg-white focus:ring-2 focus:ring-primary focus:border-transparent font-medium resize-none p-md placeholder:text-outline"
            placeholder="E.g., 'I want to study 15 hours/week for 9 months and focus heavily on Machine Learning Ops...'"
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
          />
          <div className="flex justify-end mt-xs">
            <button
              type="submit"
              disabled={loading || !scenario.trim()}
              className="bg-primary text-on-primary hover:bg-primary/95 hover:scale-102 font-bold text-sm px-lg py-2.5 rounded-lg flex items-center gap-xs shadow-md shadow-primary/10 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              {loading ? 'Running Simulation...' : 'Simulate Projections'}
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="p-sm bg-error-container/20 border border-error/30 text-error rounded-lg text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Simulation Output */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-md md:gap-lg animate-in fade-in zoom-in-98 duration-300">
          
          {/* Salary Projections Line Chart */}
          <div className="glass-panel border border-outline-variant/30 rounded-xl p-lg flex flex-col h-[400px]">
            <h3 className="text-base font-bold text-on-surface mb-md flex items-center gap-xs">
              <span className="material-symbols-outlined text-primary text-xl">trending_up</span>
              Projected Salary Growth
            </h3>
            <div className="flex-1 relative min-h-[300px]">
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>

          {/* Job Prospects Matching */}
          <div className="glass-panel border border-outline-variant/30 rounded-xl p-lg flex flex-col">
            <h3 className="text-base font-bold text-on-surface mb-md flex items-center gap-xs">
              <span className="material-symbols-outlined text-primary text-xl">work</span>
              Matched Job Prospects
            </h3>
            <div className="space-y-sm flex-grow overflow-y-auto">
              {result.jobProspects.map((job, idx) => (
                <div key={idx} className="p-md rounded-lg border border-outline-variant/20 bg-surface/50 flex items-center justify-between gap-md">
                  <div>
                    <h4 className="font-bold text-sm text-on-surface">{job.title}</h4>
                    <p className="text-xs text-on-surface-variant font-semibold">Salary Range: {job.salary} | Growth Rate: +{job.growthRate}%</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full inline-block mb-xs">
                      {job.matchScore}% Match
                    </div>
                    <div className="text-[10px] text-outline font-bold">Demand: {job.demand}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Milestones Timeline */}
          <div className="glass-panel border border-outline-variant/30 rounded-xl p-lg col-span-1 lg:col-span-2">
            <h3 className="text-base font-bold text-on-surface mb-md flex items-center gap-xs">
              <span className="material-symbols-outlined text-primary text-xl">timeline</span>
              Simulated Skill Milestones Timeline
            </h3>
            <div className="relative pl-6 space-y-md border-l border-dashed border-outline-variant/30 ml-4">
              {result.timeline.map((month) => (
                <div key={month.month} className="relative">
                  {/* Circle node */}
                  <div className="absolute -left-[31px] top-1.5 w-4.5 h-4.5 rounded-full bg-primary border-2 border-white shadow-sm flex items-center justify-center"></div>
                  <div>
                    <h4 className="font-bold text-sm text-on-surface">Month {month.month}: {month.description}</h4>
                    <div className="text-xs text-on-surface-variant font-semibold mt-xs">Projected Competency Level: {month.skillLevel}%</div>
                    {month.milestones && month.milestones.length > 0 && (
                      <div className="flex flex-wrap gap-xs mt-sm">
                        {month.milestones.map((m, mIdx) => (
                          <span key={mIdx} className="px-sm py-0.5 bg-primary-container/10 border border-primary/20 rounded text-[10px] font-bold text-primary">
                            ✓ {m}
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

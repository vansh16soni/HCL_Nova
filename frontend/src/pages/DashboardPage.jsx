import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../utils/api';
import { Radar } from 'react-chartjs-2';
import { useTheme } from '../context/ThemeContext';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

export default function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [struggle, setStruggle] = useState('');
  const [diagnosing, setDiagnosing] = useState(false);
  const { theme, isDark } = useTheme();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await API.getDashboard();
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDiagnose = async (e) => {
    e.preventDefault();
    if (!struggle.trim()) return;
    setDiagnosing(true);
    try {
      // Store the struggle in session storage and redirect to the Learning Doctor page
      sessionStorage.setItem('lw_pending_struggle', struggle.trim());
      navigate('/learning-doctor');
    } catch (err) {
      alert('Diagnosis failed: ' + err.message);
    } finally {
      setDiagnosing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full">
        <div className="text-center space-y-md">
          <span className="material-symbols-outlined text-primary text-5xl animate-spin">sync</span>
          <p className="text-on-surface-variant font-semibold">Loading your live dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex-1 flex items-center justify-center h-full p-md">
        <div className="bg-white dark:bg-zinc-900 border border-surface-variant dark:border-zinc-800 rounded-xl p-xl max-w-md text-center shadow-lg text-on-background dark:text-zinc-100">
          <span className="material-symbols-outlined text-error text-5xl mb-md">error</span>
          <h3 className="text-xl font-bold mb-xs">Failed to load data</h3>
          <p className="text-on-surface-variant dark:text-zinc-400 mb-md">{error || 'Please make sure onboarding is complete.'}</p>
          <button 
            onClick={() => navigate('/onboarding')} 
            className="bg-primary dark:bg-emerald-600 text-on-primary dark:text-white font-semibold px-md py-sm rounded-lg hover:opacity-95"
          >
            Go to Onboarding
          </button>
        </div>
      </div>
    );
  }

  const { metrics, dontLearn, skills = [] } = data;
  const user = API.getUser();
  const profile = data.profile || API.getProfileData();

  const gridColor = isDark ? 'rgba(168, 85, 247, 0.2)' : 'rgba(99, 102, 241, 0.15)';
  const labelColor = isDark ? '#c084fc' : '#4f46e5'; // violet vs indigo
  const legendColor = isDark ? '#e9d5ff' : '#4338ca'; // light purple vs deep indigo

  // Radar chart config using real skills
  const radarLabels = skills.length > 0 ? skills.map(s => s.name) : ['Python', 'SQL', 'Stats', 'ML Basics', 'Data Viz'];
  const currentSkillsData = skills.length > 0 ? skills.map(s => s.level) : [50, 40, 30, 20, 60];
  const targetSkillsData = Array(radarLabels.length).fill(100);

  const radarData = {
    labels: radarLabels,
    datasets: [
      {
        label: 'Current Skill Level',
        data: currentSkillsData,
        backgroundColor: 'rgba(6, 182, 212, 0.2)',
        borderColor: '#06b6d4',
        borderWidth: 2,
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: isDark ? '#0b0a1a' : '#fff',
        pointHoverBackgroundColor: isDark ? '#0b0a1a' : '#fff',
        pointHoverBorderColor: '#06b6d4',
      },
      {
        label: 'Target Job Requirement',
        data: targetSkillsData,
        backgroundColor: 'rgba(168, 85, 247, 0.05)',
        borderColor: 'rgba(168, 85, 247, 0.4)',
        borderWidth: 1.5,
        borderDash: [4, 4],
        pointBackgroundColor: 'transparent',
        pointBorderColor: 'transparent',
      },
    ],
  };

  const radarOptions = {
    scales: {
      r: {
        angleLines: { display: true, color: gridColor },
        grid: { color: gridColor },
        pointLabels: { color: labelColor, font: { family: 'Inter', size: 11, weight: '500' } },
        suggestedMin: 0,
        suggestedMax: 100,
        ticks: { stepSize: 20, display: false },
      },
    },
    plugins: {
      legend: { 
        display: true, 
        position: 'bottom', 
        labels: { 
          color: legendColor,
          boxWidth: 12, 
          font: { family: 'Inter', weight: '600' } 
        } 
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <div className="flex-grow p-md md:p-xl space-y-xl max-w-container-max mx-auto overflow-y-auto h-full animate-fade-in-up relative z-10">
      
      {/* Welcome & Top Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-md md:gap-lg">
        {/* Progress Gauge */}
        <div className="glass-panel rounded-xl p-lg flex items-center gap-lg hover-lift col-span-1 border border-outline-variant/30 dark:border-zinc-800/80">
          <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
            {/* Circular SVG Progress */}
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="56" cy="56" r="48" stroke={isDark ? 'rgba(6, 182, 212, 0.15)' : '#e2e8f0'} strokeWidth="8" fill="transparent" />
              <circle 
                cx="56" 
                cy="56" 
                r="48" 
                stroke={isDark ? '#06b6d4' : '#6366f1'} 
                strokeWidth="8" 
                fill="transparent" 
                strokeDasharray={2 * Math.PI * 48}
                strokeDashoffset={2 * Math.PI * 48 * (1 - (metrics.overallProgress || 0) / 100)}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-2xl font-bold text-indigo-600 dark:text-cyan-400">
              {metrics.overallProgress || 0}%
            </span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-on-surface dark:text-zinc-100 mb-xs">Command Center</h2>
            <p className="text-on-surface-variant dark:text-zinc-400 font-medium">{user?.name || 'Priya'}, system status operational!</p>
            <div className="mt-sm inline-flex items-center gap-xs px-2.5 py-1 rounded-full bg-indigo-500/10 dark:bg-cyan-500/10 text-indigo-600 dark:text-cyan-400 font-bold text-xs">
              <span className="material-symbols-outlined text-sm font-bold">explore</span>
              Vector: {profile?.targetJob || 'Web Developer'}
            </div>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="col-span-1 lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-sm md:gap-md">
          <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-md flex flex-col justify-center hover-lift">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 dark:bg-cyan-500/10 flex items-center justify-center mb-sm text-indigo-600 dark:text-cyan-400">
              <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
            </div>
            <span className="text-2xl font-bold text-on-surface dark:text-zinc-100 leading-tight">
              {metrics.completedCourses || 0} / {metrics.totalCourses || 0}
            </span>
            <span className="text-xs text-on-surface-variant dark:text-zinc-400 font-semibold">Waypoints Traversed</span>
          </div>

          <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-md flex flex-col justify-center hover-lift">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 dark:bg-fuchsia-500/10 flex items-center justify-center mb-sm text-purple-600 dark:text-fuchsia-400">
              <span className="material-symbols-outlined text-[20px]">stars</span>
            </div>
            <span className="text-2xl font-bold text-on-surface dark:text-zinc-100 leading-tight">
              {metrics.skillsLearned || 0}
            </span>
            <span className="text-xs text-on-surface-variant dark:text-zinc-400 font-semibold">Stellar Skills Mastered</span>
          </div>
        </div>
      </div>

      {/* Middle Section: Radar & Doctor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-md md:gap-lg">
        {/* Interactive Radar */}
        <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-lg flex flex-col h-[400px]">
          <h3 className="text-lg font-bold text-on-surface dark:text-zinc-100 mb-sm flex items-center gap-xs">
            <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400 text-xl">radar</span>
            Sector Skill Radar
          </h3>
          <div className="flex-1 relative min-h-[300px]">
            <Radar data={radarData} options={radarOptions} />
          </div>
        </div>

        {/* Learning Doctor Widget */}
        <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-lg flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-surface/40 to-surface-container-low/40 dark:from-zinc-900/40 dark:to-zinc-900/20 backdrop-blur-md">
          <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div>
            <div className="flex items-center gap-sm mb-md">
              <div className="w-10 h-10 rounded-full bg-indigo-600 dark:bg-cyan-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 dark:shadow-cyan-500/20">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
              </div>
              <h3 className="text-lg font-bold text-on-surface dark:text-zinc-100">Hull Integrity Doctor</h3>
            </div>
            <p className="text-on-surface-variant dark:text-zinc-400 font-medium text-sm mb-md">
              Encountering a spatial anomaly or blockage? Describe it in plain text. We will run system diagnostics and adapt your trajectory instantly.
            </p>
            <form onSubmit={handleQuickDiagnose} className="flex flex-col gap-sm">
              <textarea 
                className="w-full h-32 rounded-lg border border-outline-variant dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-on-surface dark:text-zinc-100 focus:bg-white dark:focus:bg-zinc-800/85 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500 focus:border-transparent font-medium resize-none p-md placeholder:text-outline" 
                placeholder="E.g., 'I am trying to navigate graphs but keep crashing on depth-first search tracing...'"
                value={struggle}
                onChange={(e) => setStruggle(e.target.value)}
              />
              <div className="flex justify-end mt-xs">
                <button 
                  type="submit"
                  disabled={diagnosing || !struggle.trim()}
                  className="bg-indigo-600 hover:bg-indigo-500 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white hover:scale-102 transition px-lg py-2 rounded-lg font-bold text-sm flex items-center gap-xs shadow-md shadow-indigo-500/10 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  {diagnosing ? 'Analyzing...' : 'Scan & Fix'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Don't Learn This / Live Panel */}
      <section className="w-full">
        <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-lg shadow-md transition-colors backdrop-blur-md">
          <h3 className="text-lg font-bold text-on-surface dark:text-zinc-100 mb-md flex items-center gap-sm">
            <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400">filter_alt</span>
            AI Superfluous Debris Filter
          </h3>
          <p className="text-on-surface-variant dark:text-zinc-400 text-sm mb-md">
            Based on your trajectory vector, study timeframe, and cargo details, the AI filter recommends bypassing these low-priority sectors:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
            {dontLearn && dontLearn.length > 0 ? (
              dontLearn.map((item, idx) => (
                <div key={idx} className="p-md rounded-lg border border-outline-variant/20 dark:border-zinc-800 bg-surface/50 dark:bg-zinc-850/40 flex flex-col gap-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-600 dark:text-cyan-400">{item.skill}</span>
                    <span className="text-xs bg-error/10 text-error font-semibold px-2 py-0.5 rounded-full">Bypassed</span>
                  </div>
                  <span className="text-on-surface-variant dark:text-zinc-400 text-xs font-semibold leading-relaxed">{item.reason}</span>
                  {item.alternative && (
                    <span className="text-secondary dark:text-blue-400 text-[11px] font-bold mt-xs">Alternative Focus: {item.alternative}</span>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-2 text-on-surface-variant dark:text-zinc-450 text-sm py-sm">
                No sectors filtered. All basics are required for this trajectory.
              </div>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}

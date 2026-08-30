import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../utils/api';
import { Radar } from 'react-chartjs-2';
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
        <div className="bg-white border border-surface-variant rounded-xl p-xl max-w-md text-center shadow-lg">
          <span className="material-symbols-outlined text-error text-5xl mb-md">error</span>
          <h3 className="text-xl font-bold mb-xs">Failed to load data</h3>
          <p className="text-on-surface-variant mb-md">{error || 'Please make sure onboarding is complete.'}</p>
          <button 
            onClick={() => navigate('/onboarding')} 
            className="bg-primary text-on-primary font-semibold px-md py-sm rounded-lg hover:opacity-95"
          >
            Go to Onboarding
          </button>
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || { overallProgress: 0, completedCourses: 0, totalCourses: 0, skillsLearned: 0, hoursSpent: 0, streak: 12 };
  const user = API.getUser();
  const profile = data?.profile || API.getProfileData() || {};
  const dontLearn = data?.dontLearn || [];
  const skills = data?.skills || [];

  // Radar chart config using real skills
  const radarLabels = (data?.skillRadar?.labels && data.skillRadar.labels.length > 0)
    ? data.skillRadar.labels
    : (skills.length > 0 ? skills.map(s => s.name) : ['Python', 'SQL', 'Stats', 'ML Basics', 'Data Viz']);
  const currentSkillsData = (data?.skillRadar?.currentSkills && data.skillRadar.currentSkills.length > 0)
    ? data.skillRadar.currentSkills
    : (skills.length > 0 ? skills.map(s => s.level) : [50, 40, 30, 20, 60]);
  const targetSkillsData = Array(radarLabels.length).fill(100);

  const radarData = {
    labels: radarLabels,
    datasets: [
      {
        label: 'Current Skill Level',
        data: currentSkillsData,
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        borderColor: '#10b981',
        borderWidth: 2,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#10b981',
      },
      {
        label: 'Target Job Requirement',
        data: targetSkillsData,
        backgroundColor: 'rgba(109, 59, 215, 0.05)',
        borderColor: 'rgba(109, 59, 215, 0.4)',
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
        angleLines: { display: true },
        suggestedMin: 0,
        suggestedMax: 100,
        ticks: { stepSize: 20, display: false },
      },
    },
    plugins: {
      legend: { display: true, position: 'bottom', labels: { boxWidth: 12, font: { family: 'Inter', weight: '600' } } },
    },
    maintainAspectRatio: false,
  };

  return (
    <div className="flex-grow p-4 md:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto h-full">
      
      {/* Welcome & Top Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Progress Gauge Card */}
        <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl p-6 flex items-center gap-6 hover-lift col-span-1 border border-slate-200/80 shadow-xs">
          <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="48" cy="48" r="40" stroke="#e2e8f0" className="dark:stroke-zinc-800" strokeWidth="8" fill="transparent" />
              <circle 
                cx="48" 
                cy="48" 
                r="40" 
                stroke="#10b981" 
                strokeWidth="8" 
                fill="transparent" 
                strokeDasharray={2 * Math.PI * 40}
                strokeDashoffset={2 * Math.PI * 40 * (1 - (metrics.overallProgress || 0) / 100)}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <span className="absolute text-xl font-black text-emerald-600 dark:text-emerald-400 font-heading">
              {metrics.overallProgress || 0}%
            </span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-0.5 font-heading">Welcome back!</h2>
            <p className="text-slate-500 dark:text-zinc-400 text-xs font-medium">{user?.name || 'Learner'}, you are on track.</p>
            <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-xs border border-emerald-200 dark:border-emerald-800/60">
              <span className="material-symbols-outlined text-xs">target</span>
              {profile?.targetJob || 'Full-Stack Developer'}
            </div>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="col-span-1 lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between hover-lift shadow-xs">
            <div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold mb-1 uppercase tracking-wider">Courses Finished</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-heading">
                  {metrics.completedCourses || 0}
                </span>
                <span className="text-sm font-semibold text-slate-400 dark:text-zinc-500">
                  / {metrics.totalCourses || 0} total
                </span>
              </div>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">check_circle</span>
                Roadmap Active
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-900">
              <span className="material-symbols-outlined text-2xl">auto_stories</span>
            </div>
          </div>

          <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between hover-lift shadow-xs">
            <div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold mb-1 uppercase tracking-wider">Skills Diagnosed</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-heading">
                  {metrics.skillsLearned || skills.length || 0}
                </span>
                <span className="text-sm font-semibold text-slate-400 dark:text-zinc-500">
                  mastered
                </span>
              </div>
              <p className="text-[11px] text-purple-600 dark:text-purple-400 font-medium mt-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">psychology</span>
                Adaptive Model
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center border border-purple-100 dark:border-purple-900">
              <span className="material-symbols-outlined text-2xl">hub</span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Section: Radar & Doctor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Interactive Radar */}
        <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-6 flex flex-col h-[400px] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 font-heading">
              <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-xl">radar</span>
              Skill Matrix Radar
            </h3>
            <span className="text-xs text-slate-400 dark:text-zinc-500">Live Assessment</span>
          </div>
          <div className="flex-1 relative min-h-[300px]">
            <Radar data={radarData} options={radarOptions} />
          </div>
        </div>

        {/* Learning Doctor Quick Widget */}
        <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden shadow-xs">
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
                <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">Learning Doctor</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">Instant Root-Cause Diagnostic & Remedial Fix</p>
              </div>
            </div>

            <p className="text-slate-600 dark:text-zinc-300 text-xs leading-relaxed mb-3">
              Stuck on a topic? Describe your struggle and the AI Doctor will generate a tailored recovery module.
            </p>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {[
                "Struggling with React useEffect cleanup",
                "Failing binary search tree traversal",
                "Confused by SQL JOINs vs subqueries"
              ].map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStruggle(chip)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-600 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-400 border border-slate-200 dark:border-zinc-700 transition cursor-pointer"
                >
                  + {chip}
                </button>
              ))}
            </div>

            <form onSubmit={handleQuickDiagnose} className="flex flex-col gap-2.5">
              <textarea 
                className="w-full h-24 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/80 focus:bg-white dark:focus:bg-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-xs p-3 text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 resize-none transition" 
                placeholder="E.g., 'I keep getting infinite loops when using async/await inside React useEffect...'"
                value={struggle}
                onChange={(e) => setStruggle(e.target.value)}
              />
              <div className="flex justify-end">
                <button 
                  type="submit"
                  disabled={diagnosing || !struggle.trim()}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white transition px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">send</span>
                  {diagnosing ? 'Analyzing...' : 'Run Quick Diagnosis'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Don't Learn This / Live Panel */}
      <section className="w-full">
        <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 font-heading">
              <span className="material-symbols-outlined text-rose-500 text-xl">do_not_disturb_on</span>
              "Don't Learn This" AI Advisory
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60">
              High Efficiency Filter
            </span>
          </div>

          <p className="text-slate-500 dark:text-zinc-400 text-xs mb-4">
            To accelerate your progress towards <strong className="text-slate-700 dark:text-zinc-200">{profile?.targetJob || 'your target role'}</strong>, the AI mentor recommends skipping or postponing these low-ROI topics:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dontLearn && dontLearn.length > 0 ? (
              dontLearn.map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white/50 dark:bg-zinc-800/50 flex flex-col gap-1.5 hover-lift">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-rose-500 text-sm">block</span>
                      {item.skill}
                    </span>
                    <span className="text-[10px] uppercase font-extrabold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded-full">
                      Bypass
                    </span>
                  </div>
                  <span className="text-slate-600 dark:text-zinc-400 text-xs leading-relaxed">{item.reason}</span>
                  {item.alternative && (
                    <div className="text-emerald-700 dark:text-emerald-400 text-xs font-semibold mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">arrow_right_alt</span>
                      Alternative Focus: {item.alternative}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-2 text-slate-500 dark:text-zinc-400 text-xs py-3 text-center bg-slate-50 dark:bg-zinc-850 rounded-xl border border-slate-200/60 dark:border-zinc-800">
                All foundational skills are relevant to your current experience level. No bypasses required.
              </div>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}

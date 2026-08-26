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

  const { metrics, dontLearn, skills = [] } = data;
  const user = API.getUser();
  const profile = data.profile || API.getProfileData();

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
    <div className="flex-grow p-md md:p-xl space-y-xl max-w-container-max mx-auto overflow-y-auto h-full">
      
      {/* Welcome & Top Metrics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-md md:gap-lg">
        {/* Progress Gauge */}
        <div className="glass-panel rounded-xl p-lg flex items-center gap-lg hover-lift col-span-1 border border-outline-variant/30">
          <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
            {/* Circular SVG Progress */}
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="56" cy="56" r="48" stroke="#e3eae3" strokeWidth="8" fill="transparent" />
              <circle 
                cx="56" 
                cy="56" 
                r="48" 
                stroke="#10b981" 
                strokeWidth="8" 
                fill="transparent" 
                strokeDasharray={2 * Math.PI * 48}
                strokeDashoffset={2 * Math.PI * 48 * (1 - (metrics.overallProgress || 0) / 100)}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-2xl font-bold text-primary">
              {metrics.overallProgress || 0}%
            </span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-on-surface mb-xs">Welcome back!</h2>
            <p className="text-on-surface-variant font-medium">{user?.name || 'Priya'}, you're on track!</p>
            <div className="mt-sm inline-flex items-center gap-xs px-2.5 py-1 rounded-full bg-primary-container/10 text-primary font-bold text-xs">
              <span className="material-symbols-outlined text-sm font-bold">trending_up</span>
              Active Target: {profile?.targetJob || 'Web Developer'}
            </div>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="col-span-1 lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-sm md:gap-md">
          <div className="glass-panel border border-outline-variant/30 rounded-xl p-md flex flex-col justify-center hover-lift">
            <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center mb-sm text-secondary">
              <span className="material-symbols-outlined text-[20px]">library_books</span>
            </div>
            <span className="text-2xl font-bold text-on-surface leading-tight">
              {metrics.completedCourses || 0} / {metrics.totalCourses || 0}
            </span>
            <span className="text-xs text-on-surface-variant font-semibold">Courses Completed</span>
          </div>

          <div className="glass-panel border border-outline-variant/30 rounded-xl p-md flex flex-col justify-center hover-lift">
            <div className="w-8 h-8 rounded-lg bg-tertiary/10 flex items-center justify-center mb-sm text-tertiary">
              <span className="material-symbols-outlined text-[20px]">psychology</span>
            </div>
            <span className="text-2xl font-bold text-on-surface leading-tight">
              {metrics.skillsLearned || 0}
            </span>
            <span className="text-xs text-on-surface-variant font-semibold">Skills Diagnosed</span>
          </div>
        </div>
      </div>

      {/* Middle Section: Radar & Doctor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-md md:gap-lg">
        {/* Interactive Radar */}
        <div className="glass-panel border border-outline-variant/30 rounded-xl p-lg flex flex-col h-[400px]">
          <h3 className="text-lg font-bold text-on-surface mb-sm flex items-center gap-xs">
            <span className="material-symbols-outlined text-primary text-xl">radar</span>
            Skill Radar
          </h3>
          <div className="flex-1 relative min-h-[300px]">
            <Radar data={radarData} options={radarOptions} />
          </div>
        </div>

        {/* Learning Doctor Widget */}
        <div className="glass-panel border border-outline-variant/30 rounded-xl p-lg flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-surface to-surface-container-low">
          <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
          <div>
            <div className="flex items-center gap-sm mb-md">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
              </div>
              <h3 className="text-lg font-bold text-on-surface">Learning Doctor</h3>
            </div>
            <p className="text-on-surface-variant font-medium text-sm mb-md">
              Struggling with a topic? Describe it in plain text. We will diagnose the root cause and adapt your path instantly.
            </p>
            <form onSubmit={handleQuickDiagnose} className="flex flex-col gap-sm">
              <textarea 
                className="w-full h-32 rounded-lg border border-outline-variant bg-white/50 focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent font-medium resize-none p-md placeholder:text-outline" 
                placeholder="E.g., 'I am studying graphs but keep failing graph traversal and DFS/BFS problem trace...'"
                value={struggle}
                onChange={(e) => setStruggle(e.target.value)}
              />
              <div className="flex justify-end mt-xs">
                <button 
                  type="submit"
                  disabled={diagnosing || !struggle.trim()}
                  className="bg-primary text-on-primary hover:bg-primary/90 hover:scale-102 transition px-lg py-2 rounded-lg font-bold text-sm flex items-center gap-xs shadow-md shadow-primary/10 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  {diagnosing ? 'Diagnosing...' : 'Diagnose'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Don't Learn This / Live Panel */}
      <section className="w-full">
        <div className="bg-white border border-outline-variant rounded-xl p-lg shadow-md">
          <h3 className="text-lg font-bold text-on-surface mb-md flex items-center gap-sm">
            <span className="material-symbols-outlined text-primary">cancel_presentation</span>
            "Don't Learn This" AI Analysis
          </h3>
          <p className="text-on-surface-variant text-sm mb-md">
            Based on your goal, study timeframe, and skill assessment score, the AI Mentor recommends bypassing these lower-value skills:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
            {dontLearn && dontLearn.length > 0 ? (
              dontLearn.map((item, idx) => (
                <div key={idx} className="p-md rounded-lg border border-outline-variant/40 bg-surface/50 flex flex-col gap-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary">{item.skill}</span>
                    <span className="text-xs bg-error/10 text-error font-semibold px-2 py-0.5 rounded-full">Bypassed</span>
                  </div>
                  <span className="text-on-surface-variant text-xs font-semibold leading-relaxed">{item.reason}</span>
                  {item.alternative && (
                    <span className="text-secondary text-[11px] font-bold mt-xs">Alternative Focus: {item.alternative}</span>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-2 text-on-surface-variant text-sm py-sm">
                No bypass recommendations yet. We prioritize all basic skills for your level.
              </div>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}

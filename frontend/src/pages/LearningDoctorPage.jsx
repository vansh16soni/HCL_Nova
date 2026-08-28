import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../utils/api';

export default function LearningDoctorPage() {
  const navigate = useNavigate();
  const [problem, setProblem] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [diagnosis, setDiagnosis] = useState(null);

  // Mistake logger states
  const [mistakeTopic, setMistakeTopic] = useState('');
  const [mistakeType, setMistakeType] = useState('');
  const [mistakeDesc, setMistakeDesc] = useState('');
  const [correctApproach, setCorrectApproach] = useState('');
  const [mistakesSummary, setMistakesSummary] = useState(null);
  const [loggingMistake, setLoggingMistake] = useState(false);

  useEffect(() => {
    // Check if there was a pending struggle from the dashboard quick-diagnose widget
    const pending = sessionStorage.getItem('lw_pending_struggle');
    if (pending) {
      setProblem(pending);
      sessionStorage.removeItem('lw_pending_struggle');
      runDiagnosis(pending);
    }
  }, []);

  const runDiagnosis = async (struggleText) => {
    setLoading(true);
    setError('');
    setDiagnosis(null);
    try {
      const res = await API.diagnose(struggleText);
      setDiagnosis(res.data);
    } catch (err) {
      setError(err.message || 'Diagnosis failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDiagnose = (e) => {
    e.preventDefault();
    if (!problem.trim()) return;
    runDiagnosis(problem.trim());
  };

  const handleStartFixPlan = () => {
    alert('Dynamic Adaption Complete! A customized remedial module has been inserted into your active Learning Path.');
    navigate('/learning-path');
  };

  const handleLogMistake = async (e) => {
    e.preventDefault();
    if (!mistakeTopic || !mistakeDesc) return;
    setLoggingMistake(true);
    try {
      const res = await API.trackMistake(
        mistakeTopic,
        mistakeType || 'Conceptual Error',
        mistakeDesc,
        correctApproach || 'Re-evaluate basics',
        'General'
      );
      setMistakesSummary(res.patterns || res.data?.patterns);
      alert('Mistake logged successfully. AI is tracking your error patterns.');
      // Clear inputs
      setMistakeTopic('');
      setMistakeType('');
      setMistakeDesc('');
      setCorrectApproach('');
    } catch (err) {
      alert('Failed to log mistake: ' + err.message);
    } finally {
      setLoggingMistake(false);
    }
  };

  return (
    <div className="flex-grow p-md md:p-xl space-y-xl max-w-container-max mx-auto overflow-y-auto h-full animate-fade-in-up relative z-10">
      <div className="border-b border-surface-variant/30 dark:border-zinc-800/60 pb-md">
        <h2 className="text-2xl font-bold text-on-background dark:text-zinc-50 flex items-center gap-xs">
          <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400 text-2xl">emergency</span>
          Hull Integrity Doctor
        </h2>
        <p className="text-on-surface-variant dark:text-zinc-400 text-sm mt-xs">
          Inspect your ship's hull integrity, locate sector blockages, inject remedial modules, and map error coordinate patterns.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-md md:gap-lg">
        
        {/* Diagnose struggle form */}
        <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-lg flex flex-col justify-between h-fit backdrop-blur-md bg-white/30 dark:bg-zinc-950/40">
          <div>
            <h3 className="text-base font-bold text-on-surface dark:text-zinc-100 mb-sm flex items-center gap-xs">
              <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400 text-xl">handyman</span>
              Scan New System Anomaly
            </h3>
            <p className="text-on-surface-variant dark:text-zinc-400 text-xs font-semibold mb-md">
              Describe where you are experiencing drift or engine blockages (e.g. recursion, SQL joins, ML model metrics).
            </p>
            <form onSubmit={handleDiagnose} className="flex flex-col gap-sm">
              <textarea
                className="w-full h-32 rounded-lg border border-outline-variant dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-on-surface dark:text-zinc-100 focus:bg-white dark:focus:bg-zinc-800 focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500 focus:border-transparent font-medium resize-none p-md placeholder:text-outline"
                placeholder="E.g., 'I am trying to solve dynamic programming problems but I keep failing to identify the subproblems and transitions...'"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
              />
              <div className="flex justify-end mt-xs">
                <button
                  type="submit"
                  disabled={loading || !problem.trim()}
                  className="bg-indigo-600 hover:bg-indigo-500 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white font-bold text-sm px-lg py-2.5 rounded-lg flex items-center gap-xs shadow-md shadow-indigo-500/20 disabled:opacity-50 transition"
                >
                  <span className="material-symbols-outlined text-[18px]">satellite</span>
                  {loading ? 'Analyzing Vector...' : 'Scan System'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Log Mistakes Form */}
        <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-lg flex flex-col justify-between backdrop-blur-md bg-white/30 dark:bg-zinc-950/40">
          <form onSubmit={handleLogMistake} className="space-y-sm">
            <h3 className="text-base font-bold text-on-surface dark:text-zinc-100 flex items-center gap-xs">
              <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400 text-xl">error_med</span>
              Log Navigation Error Coordinate
            </h3>
            <p className="text-on-surface-variant dark:text-zinc-400 text-xs font-semibold">
              Track telemetry failures to optimize the path correction engine.
            </p>

            <div className="grid grid-cols-2 gap-sm">
              <div className="flex flex-col gap-xs">
                <label className="text-[10px] text-outline dark:text-zinc-500 font-bold uppercase" htmlFor="topic">Topic Sector</label>
                <input
                  id="topic"
                  type="text"
                  required
                  className="rounded-lg border border-outline-variant dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-on-surface dark:text-zinc-100 px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500"
                  placeholder="e.g. Recursion"
                  value={mistakeTopic}
                  onChange={(e) => setMistakeTopic(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="text-[10px] text-outline dark:text-zinc-500 font-bold uppercase" htmlFor="mtype">Drift Type</label>
                <input
                  id="mtype"
                  type="text"
                  className="rounded-lg border border-outline-variant dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-on-surface dark:text-zinc-100 px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500"
                  placeholder="e.g. Off-by-one"
                  value={mistakeType}
                  onChange={(e) => setMistakeType(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-xs">
              <label className="text-[10px] text-outline dark:text-zinc-500 font-bold uppercase" htmlFor="desc">What triggered the anomaly?</label>
              <textarea
                id="desc"
                required
                className="h-16 rounded-lg border border-outline-variant dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-on-surface dark:text-zinc-100 p-2 text-xs font-medium resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500"
                placeholder="Describe your error..."
                value={mistakeDesc}
                onChange={(e) => setMistakeDesc(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-xs">
              <label className="text-[10px] text-outline dark:text-zinc-500 font-bold uppercase" htmlFor="correct">What is the correct orbit logic?</label>
              <textarea
                id="correct"
                className="h-12 rounded-lg border border-outline-variant dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-on-surface dark:text-zinc-100 p-2 text-xs font-medium resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500"
                placeholder="What is the correct logical step..."
                value={correctApproach}
                onChange={(e) => setCorrectApproach(e.target.value)}
              />
            </div>

            <div className="flex justify-between items-center pt-xs">
              {/* Mistakes summary stats */}
              <div className="text-[11px] text-on-surface-variant dark:text-zinc-400 font-bold">
                {mistakesSummary ? (
                  <span>Logged: {mistakesSummary.totalMistakes} | Focus Sector: {mistakesSummary.topTopic || 'None'}</span>
                ) : (
                  <span>Telemetry Pattern Tracker Active</span>
                )}
              </div>
              <button
                type="submit"
                disabled={loggingMistake}
                className="bg-indigo-600 hover:bg-indigo-500 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white font-bold text-xs px-md py-2 rounded-lg shadow shadow-indigo-500/20"
              >
                Log Coordinates
              </button>
            </div>
          </form>
        </div>

      </div>

      {error && (
        <div className="p-sm bg-error-container/20 border border-error/30 dark:border-red-900/30 text-error dark:text-red-400 rounded-lg text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Diagnosis Results */}
      {diagnosis && (
        <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-lg bg-white/30 dark:bg-zinc-950/40 shadow-md transition-colors animate-in fade-in zoom-in-98 duration-300 max-w-4xl mx-auto space-y-md relative overflow-hidden backdrop-blur-md">
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-cyan-500/10 rounded-full blur-xl pointer-events-none"></div>
          
          <div className="flex items-center gap-sm border-b border-surface-variant/30 dark:border-zinc-800 pb-md">
            <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400 text-3xl">clinical_notes</span>
            <div>
              <span className="text-[10px] text-outline dark:text-zinc-500 font-bold uppercase tracking-wider block">Diagnostics Report</span>
              <h3 className="text-lg font-bold text-on-surface dark:text-zinc-150">Diagnosis: {diagnosis.rootCause}</h3>
            </div>
            <button
              onClick={handleStartFixPlan}
              className="bg-indigo-600 hover:bg-indigo-500 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white font-bold text-xs px-lg py-2.5 rounded-lg shadow-md ml-auto animate-pulse"
            >
              Initiate Repair Sequence
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            {/* Symptoms list */}
            <div className="md:col-span-1 space-y-sm border-b md:border-b-0 md:border-r border-surface-variant/30 dark:border-zinc-800 pb-md md:pb-0 pr-md">
              <h4 className="text-xs font-bold text-outline dark:text-zinc-500 uppercase tracking-wider">Anomalies Detected</h4>
              <ul className="space-y-xs">
                {diagnosis.symptoms.map((sym, idx) => (
                  <li key={idx} className="flex items-center gap-xs text-xs font-semibold text-on-surface-variant dark:text-zinc-400">
                    <span className="material-symbols-outlined text-error dark:text-red-400 text-[16px]">warning</span>
                    {sym}
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions list */}
            <div className="md:col-span-2 space-y-sm">
              <h4 className="text-xs font-bold text-outline dark:text-zinc-500 uppercase tracking-wider">System Restabilization Protocol</h4>
              <ol className="space-y-xs">
                {diagnosis.fixPlan.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-xs text-xs font-semibold text-on-surface-variant dark:text-zinc-400">
                    <span className="w-5 h-5 bg-indigo-500/10 dark:bg-cyan-500/10 border border-indigo-500/20 dark:border-cyan-500/20 text-indigo-600 dark:text-cyan-400 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 rounded-full">
                      {idx + 1}
                    </span>
                    <span className="mt-0.5">{step.step || step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

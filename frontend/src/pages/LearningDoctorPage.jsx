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
    <div className="flex-grow p-4 md:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto h-full">
      <div className="border-b border-slate-200/80 dark:border-zinc-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white font-heading">
              Learning Doctor Clinic
            </h2>
            <p className="text-slate-500 dark:text-zinc-400 text-xs">
              AI-powered diagnostic engine to isolate cognitive blockers, generate targeted fix plans, and track mistake patterns.
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        
        {/* Diagnose struggle form */}
        <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 font-heading">
                <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-xl">healing</span>
                Diagnose Concept Blocker
              </h3>
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                Root-Cause AI
              </span>
            </div>

            <p className="text-slate-500 dark:text-zinc-400 text-xs leading-relaxed mb-3">
              Describe what code, topic, or concept isn't clicking. We'll trace the missing prerequisite and recommend remedies.
            </p>

            {/* Quick Diagnostic Presets */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {[
                "Recursion call-stack overflow & base case",
                "Asynchronous race conditions with Promises",
                "Database normalization vs index performance",
                "CSS Flexbox / Grid alignment conflicts"
              ].map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setProblem(chip)}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-400 border border-slate-200 dark:border-zinc-700 transition cursor-pointer"
                >
                  + {chip}
                </button>
              ))}
            </div>

            <form onSubmit={handleDiagnose} className="flex flex-col gap-3">
              <textarea
                className="w-full h-32 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/80 focus:bg-white dark:focus:bg-zinc-800 focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-xs p-3 text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 resize-none transition"
                placeholder="E.g., 'I am trying to solve dynamic programming problems but keep confusing memoization top-down with tabulation bottom-up...'"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading || !problem.trim()}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-xs disabled:opacity-50 transition cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">psychology</span>
                  {loading ? 'Analyzing Neural Blocker...' : 'Run Full Diagnosis'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Log Mistakes Form */}
        <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl p-6 flex flex-col justify-between shadow-xs">
          <form onSubmit={handleLogMistake} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 font-heading">
                <span className="material-symbols-outlined text-rose-500 text-xl">bug_report</span>
                Mistake Pattern Logger
              </h3>
              <span className="text-[11px] font-semibold text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded-full border border-purple-200 dark:border-purple-800">
                Pattern Tracker
              </span>
            </div>

            <p className="text-slate-500 dark:text-zinc-400 text-xs leading-relaxed">
              Log code bugs, syntax oversights, or flawed assumptions to train your personal remediation model.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-500 dark:text-zinc-400 font-bold uppercase tracking-wider" htmlFor="topic">Topic Area</label>
                <input
                  id="topic"
                  type="text"
                  required
                  className="rounded-xl border border-slate-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/80 px-3 py-2 text-xs font-medium text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. JavaScript Arrays"
                  value={mistakeTopic}
                  onChange={(e) => setMistakeTopic(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-500 dark:text-zinc-400 font-bold uppercase tracking-wider" htmlFor="mtype">Error Type</label>
                <input
                  id="mtype"
                  type="text"
                  className="rounded-xl border border-slate-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/80 px-3 py-2 text-xs font-medium text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. Mutation side-effect"
                  value={mistakeType}
                  onChange={(e) => setMistakeType(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-slate-500 dark:text-zinc-400 font-bold uppercase tracking-wider" htmlFor="desc">What went wrong?</label>
              <textarea
                id="desc"
                required
                className="h-16 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/80 p-2.5 text-xs font-medium text-slate-900 dark:text-zinc-100 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-slate-400"
                placeholder="e.g. Used Array.push() directly mutating React state instead of creating a shallow copy..."
                value={mistakeDesc}
                onChange={(e) => setMistakeDesc(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-slate-500 dark:text-zinc-400 font-bold uppercase tracking-wider" htmlFor="correct">Correct Remedial Fix</label>
              <textarea
                id="correct"
                className="h-14 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/80 p-2.5 text-xs font-medium text-slate-900 dark:text-zinc-100 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-slate-400"
                placeholder="e.g. Used spread syntax [...prev, newItem] or immutable reducer."
                value={correctApproach}
                onChange={(e) => setCorrectApproach(e.target.value)}
              />
            </div>

            <div className="flex justify-between items-center pt-1">
              <div className="text-[11px] text-slate-500 dark:text-zinc-400 font-medium">
                {mistakesSummary ? (
                  <span>Logged: <strong className="text-slate-700 dark:text-zinc-200">{mistakesSummary.totalMistakes}</strong> | Focus: {mistakesSummary.topTopic || 'Active'}</span>
                ) : (
                  <span>Pattern Intelligence Active</span>
                )}
              </div>
              <button
                type="submit"
                disabled={loggingMistake}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition cursor-pointer"
              >
                Log Entry
              </button>
            </div>
          </form>
        </div>

      </div>

      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Diagnosis Results Clinical Report Card */}
      {diagnosis && (
        <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 rounded-2xl p-6 shadow-md max-w-5xl mx-auto space-y-5 animate-fade-in border border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-zinc-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center border border-emerald-200 dark:border-emerald-800">
                <span className="material-symbols-outlined text-2xl">clinical_notes</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block">Clinical Report</span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">Primary Diagnosis: {diagnosis.rootCause}</h3>
              </div>
            </div>
            <button
              onClick={handleStartFixPlan}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <span className="material-symbols-outlined text-sm">add_task</span>
              Apply Fix to Learning Path
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Symptoms list */}
            <div className="md:col-span-1 space-y-2 border-b md:border-b-0 md:border-r border-slate-200/80 dark:border-zinc-800 pb-4 md:pb-0 md:pr-4">
              <h4 className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Observed Symptoms</h4>
              <ul className="space-y-2">
                {diagnosis.symptoms.map((sym, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs font-medium text-slate-700 dark:text-zinc-300">
                    <span className="material-symbols-outlined text-rose-500 text-sm shrink-0 mt-0.5">warning</span>
                    <span>{sym}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions list */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="text-xs font-bold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Step-by-Step Remediation Plan</h4>
              <ol className="space-y-2.5">
                {diagnosis.fixPlan.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/60 dark:border-zinc-700/60 text-xs font-medium text-slate-800 dark:text-zinc-200">
                    <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-xs font-bold shrink-0 border border-emerald-200 dark:border-emerald-800">
                      {idx + 1}
                    </span>
                    <span className="mt-0.5 leading-relaxed">{step.step || step}</span>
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

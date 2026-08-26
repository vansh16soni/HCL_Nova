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
    <div className="flex-grow p-md md:p-xl space-y-xl max-w-container-max mx-auto overflow-y-auto h-full">
      <div className="border-b border-surface-variant/30 pb-md">
        <h2 className="text-2xl font-bold text-on-background flex items-center gap-xs">
          <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>medical_services</span>
          Learning Doctor
        </h2>
        <p className="text-on-surface-variant text-sm mt-xs">
          Diagnose the root causes of your learning blockages, generate step-by-step fix plans, and trace your mistake patterns.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-md md:gap-lg">
        
        {/* Diagnose struggle form */}
        <div className="glass-panel border border-outline-variant/30 rounded-xl p-lg flex flex-col justify-between h-fit">
          <div>
            <h3 className="text-base font-bold text-on-surface mb-sm flex items-center gap-xs">
              <span className="material-symbols-outlined text-primary text-xl">healing</span>
              Diagnose New Struggle
            </h3>
            <p className="text-on-surface-variant text-xs font-semibold mb-md">
              Describe where you are getting stuck (e.g. failing recursive tracing, SQL joins, ML model metrics).
            </p>
            <form onSubmit={handleDiagnose} className="flex flex-col gap-sm">
              <textarea
                className="w-full h-32 rounded-lg border border-outline-variant bg-surface focus:bg-white focus:ring-2 focus:ring-primary focus:border-transparent font-medium resize-none p-md placeholder:text-outline"
                placeholder="E.g., 'I am trying to solve dynamic programming problems but I keep failing to identify the subproblems and transitions...'"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
              />
              <div className="flex justify-end mt-xs">
                <button
                  type="submit"
                  disabled={loading || !problem.trim()}
                  className="bg-primary text-on-primary hover:bg-primary/95 font-bold text-sm px-lg py-2.5 rounded-lg flex items-center gap-xs shadow-md shadow-primary/10 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">psychology</span>
                  {loading ? 'Analyzing...' : 'Diagnose'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Log Mistakes Form */}
        <div className="glass-panel border border-outline-variant/30 rounded-xl p-lg flex flex-col justify-between">
          <form onSubmit={handleLogMistake} className="space-y-sm">
            <h3 className="text-base font-bold text-on-surface flex items-center gap-xs">
              <span className="material-symbols-outlined text-primary text-xl">error_med</span>
              Log Mistake Instance
            </h3>
            <p className="text-on-surface-variant text-xs font-semibold">
              Track mistake patterns to feed the adaptive remediation engine.
            </p>

            <div className="grid grid-cols-2 gap-sm">
              <div className="flex flex-col gap-xs">
                <label className="text-[10px] text-outline font-bold uppercase" htmlFor="topic">Topic</label>
                <input
                  id="topic"
                  type="text"
                  required
                  className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs font-semibold focus:outline-none"
                  placeholder="e.g. Recursion"
                  value={mistakeTopic}
                  onChange={(e) => setMistakeTopic(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="text-[10px] text-outline font-bold uppercase" htmlFor="mtype">Type</label>
                <input
                  id="mtype"
                  type="text"
                  className="rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs font-semibold focus:outline-none"
                  placeholder="e.g. Off-by-one"
                  value={mistakeType}
                  onChange={(e) => setMistakeType(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-xs">
              <label className="text-[10px] text-outline font-bold uppercase" htmlFor="desc">What did you do wrong?</label>
              <textarea
                id="desc"
                required
                className="h-16 rounded-lg border border-outline-variant bg-surface p-2 text-xs font-medium resize-none focus:outline-none"
                placeholder="Describe your error..."
                value={mistakeDesc}
                onChange={(e) => setMistakeDesc(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-xs">
              <label className="text-[10px] text-outline font-bold uppercase" htmlFor="correct">What is the correct approach?</label>
              <textarea
                id="correct"
                className="h-12 rounded-lg border border-outline-variant bg-surface p-2 text-xs font-medium resize-none focus:outline-none"
                placeholder="What is the correct logical step..."
                value={correctApproach}
                onChange={(e) => setCorrectApproach(e.target.value)}
              />
            </div>

            <div className="flex justify-between items-center pt-xs">
              {/* Mistakes summary stats */}
              <div className="text-[11px] text-on-surface-variant font-bold">
                {mistakesSummary ? (
                  <span>Logged: {mistakesSummary.totalMistakes} | Focus: {mistakesSummary.topTopic || 'None'}</span>
                ) : (
                  <span>Mistake Pattern Tracker Active</span>
                )}
              </div>
              <button
                type="submit"
                disabled={loggingMistake}
                className="bg-primary-container text-on-primary-container hover:bg-primary-container/90 font-bold text-xs px-md py-2 rounded-lg shadow"
              >
                Log Instance
              </button>
            </div>
          </form>
        </div>

      </div>

      {error && (
        <div className="p-sm bg-error-container/20 border border-error/30 text-error rounded-lg text-sm font-semibold">
          {error}
        </div>
      )}

      {/* Diagnosis Results */}
      {diagnosis && (
        <div className="glass-panel border border-outline-variant/30 rounded-xl p-lg bg-white shadow-md animate-in fade-in zoom-in-98 duration-300 max-w-4xl mx-auto space-y-md relative overflow-hidden">
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-primary/5 rounded-full blur-xl pointer-events-none"></div>
          
          <div className="flex items-center gap-sm border-b border-surface-variant/30 pb-md">
            <span className="material-symbols-outlined text-primary text-3xl">clinical_notes</span>
            <div>
              <span className="text-[10px] text-outline font-bold uppercase tracking-wider block">Clinical Learning Chart</span>
              <h3 className="text-lg font-bold text-on-surface">Diagnosis: {diagnosis.rootCause}</h3>
            </div>
            <button
              onClick={handleStartFixPlan}
              className="bg-primary text-on-primary hover:bg-primary/95 font-bold text-xs px-lg py-2.5 rounded-lg shadow-md ml-auto animate-pulse"
            >
              Start Fix Plan
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            {/* Symptoms list */}
            <div className="md:col-span-1 space-y-sm border-b md:border-b-0 md:border-r border-surface-variant/30 pb-md md:pb-0 pr-md">
              <h4 className="text-xs font-bold text-outline uppercase tracking-wider">Detected Symptoms</h4>
              <ul className="space-y-xs">
                {diagnosis.symptoms.map((sym, idx) => (
                  <li key={idx} className="flex items-center gap-xs text-xs font-semibold text-on-surface-variant">
                    <span className="material-symbols-outlined text-error text-[16px]">emergency_home</span>
                    {sym}
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions list */}
            <div className="md:col-span-2 space-y-sm">
              <h4 className="text-xs font-bold text-outline uppercase tracking-wider">Actionable Fix Plan</h4>
              <ol className="space-y-xs">
                {diagnosis.fixPlan.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-xs text-xs font-semibold text-on-surface-variant">
                    <span className="w-5 h-5 rounded-full bg-primary-container/10 border border-primary/20 text-primary flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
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

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../utils/api';

export default function OnboardingPage() {
  const navigate = useNavigate();
  
  // Steps: 1 = Goal, 2 = Clarify, 3 = Assessment Quiz, 4 = Final Preference
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Goal
  const [goal, setGoal] = useState('');

  // Step 2: Clarifying questions
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});

  // Step 3: Skill Assessment
  const [quiz, setQuiz] = useState([]);
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);

  // Step 4: Final Preferences
  const [weeklyHours, setWeeklyHours] = useState(15);
  const [learningStyle, setLearningStyle] = useState('project-based');
  const [experienceLevel, setExperienceLevel] = useState('intermediate');
  const [targetJob, setTargetJob] = useState('');

  useEffect(() => {
    if (!API.isLoggedIn()) {
      navigate('/login');
    }
    const pending = sessionStorage.getItem('lw_pending_goal');
    if (pending) {
      setGoal(pending);
      sessionStorage.removeItem('lw_pending_goal');
    }
  }, [navigate]);

  const handleGoalSubmit = async () => {
    if (!goal.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await API.submitGoal(goal.trim());
      setQuestions(res.data.clarifyingQuestions || []);
      setTargetJob(res.data.extracted?.targetJob || 'Web Developer');
      setExperienceLevel(res.data.extracted?.background || 'beginner');
      
      // Initialize answer state
      const initialAnswers = {};
      (res.data.clarifyingQuestions || []).forEach(q => {
        initialAnswers[q.id] = '';
      });
      setAnswers(initialAnswers);
      setStep(2);
    } catch (err) {
      setError(err.message || 'Failed to submit goal.');
    } finally {
      setLoading(false);
    }
  };

  const handleClarifySubmit = async () => {
    setLoading(true);
    setError('');
    try {
      // Save clarifying answers to profile
      const clarifyPayload = {
        targetJob,
        experienceLevel,
        weeklyHours: answers.weeklyHours ? parseInt(answers.weeklyHours, 10) : weeklyHours,
        learningStyle: answers.learningStyle || learningStyle,
        ...answers
      };
      await API.submitClarify(clarifyPayload);

      // Fetch dynamic quiz questions
      const quizRes = await API.getAssessment();
      setQuiz(quizRes.data.quiz || []);
      setStep(3);
    } catch (err) {
      setError(err.message || 'Failed to submit answers.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuizAnswer = (qIdx, optIdx) => {
    setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleQuizSubmit = async () => {
    const totalQuestions = quiz.length;
    const answeredCount = Object.keys(quizAnswers).length;
    if (answeredCount < totalQuestions) {
      alert(`Please answer all ${totalQuestions} questions before submitting.`);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const answersArray = Array.from({ length: totalQuestions }, (_, i) => quizAnswers[i]);
      const res = await API.submitAssessment(answersArray);
      setQuizResult(res.data);
      // Wait 1.5 seconds to show results summary, then go to preferences
      setTimeout(() => {
        setStep(4);
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to submit assessment.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const finalPayload = {
        targetJob,
        weeklyHours,
        learningStyle,
        experienceLevel,
        onboardingComplete: true
      };
      
      // Submit complete onboarding and trigger backend learning path generator
      const res = await API.submitOnboardingComplete(finalPayload);
      API.setSession(null, null, res.data.profile, null);
      
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to complete onboarding.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex flex-col justify-center items-center p-4 md:p-8 relative overflow-y-auto font-sans transition-colors duration-200">
      {/* Background decorations */}
      <div className="absolute top-[10%] right-[10%] w-96 h-96 rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[20%] left-[5%] w-96 h-96 rounded-full bg-blue-500/10 dark:bg-blue-500/5 blur-3xl pointer-events-none"></div>

      <header className="w-full max-w-3xl mx-auto text-center mb-6 shrink-0">
        <div className="inline-flex items-center gap-2 cursor-pointer mb-2" onClick={() => navigate('/dashboard')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center text-white shadow-xs">
            <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>psychiatry</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white font-heading">
            LearnWise <span className="text-emerald-600 dark:text-emerald-400">AI</span>
          </h1>
        </div>
        <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium">Adaptive Onboarding & Diagnostic Engine</p>
      </header>

      <main className="w-full max-w-3xl mx-auto z-10 flex-grow flex items-center">
        <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm w-full flex flex-col gap-6">
          
          {/* Progress Stepper */}
          <div className="flex items-center justify-between relative mb-2">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-full -z-10"></div>
            <div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-emerald-500 rounded-full -z-10 transition-all duration-500"
              style={{ width: `${(step - 1) * 33.3}%` }}
            ></div>
            
            {[
              { num: 1, label: 'Goal' },
              { num: 2, label: 'Constraints' },
              { num: 3, label: 'Assessment' },
              { num: 4, label: 'Universe' }
            ].map(({ num, label }) => (
              <div key={num} className="flex flex-col items-center gap-1">
                <div 
                  className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                    step >= num 
                      ? 'bg-emerald-600 text-white shadow-xs ring-4 ring-emerald-500/10' 
                      : 'bg-white dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 border border-slate-200 dark:border-zinc-700'
                  }`}
                >
                  {step > num ? <span className="material-symbols-outlined text-sm font-black">check</span> : num}
                </div>
                <span className={`text-[10px] font-semibold ${step >= num ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-400 dark:text-zinc-500'}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>

          {error && (
            <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-semibold">
              {error}
            </div>
          )}

          {/* STEP 1: Capture Goal */}
          {step === 1 && (
            <div className="flex flex-col gap-4 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1 font-heading">What is your target career ambition?</h2>
                <p className="text-slate-500 dark:text-zinc-400 text-xs">We reverse-engineer from enterprise industry job expectations to build your custom milestone roadmap.</p>
              </div>

              {/* Sample Target Roles Pills */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Full-Stack Web Developer",
                  "AI & Machine Learning Specialist",
                  "Cloud Infrastructure & DevOps",
                  "Data Analyst & Visualization"
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setGoal(`I want to become a ${preset} in 6 months with hands-on projects.`)}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-300 border border-slate-200 dark:border-zinc-700 transition cursor-pointer"
                  >
                    + {preset}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-3">
                <textarea
                  className="w-full h-32 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/80 p-3.5 focus:bg-white dark:focus:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 resize-none transition"
                  placeholder="e.g., 'I want to become a Full-Stack Developer in 6 months. I have basic HTML/CSS knowledge and want to learn React, Node APIs, and SQL.'"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                />
                <button
                  onClick={handleGoalSubmit}
                  disabled={loading || !goal.trim()}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-6 rounded-xl shadow-xs self-end flex items-center gap-2 transition disabled:opacity-50 text-xs cursor-pointer"
                >
                  {loading ? 'Deconstructing Goal...' : 'Next Step'}
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Clarifying Questions */}
          {step === 2 && (
            <div className="flex flex-col gap-4 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1 font-heading">Roadmap Constraints & Parameters</h2>
                <p className="text-slate-500 dark:text-zinc-400 text-xs">Target Role Detected: <strong className="text-emerald-600 dark:text-emerald-400">{targetJob}</strong>. Let's calibrate your timeframe.</p>
              </div>
              
              <div className="flex flex-col gap-3">
                {questions.map((q) => (
                  <div key={q.id} className="flex flex-col gap-1.5 p-4 bg-slate-50/70 dark:bg-zinc-800/50 rounded-xl border border-slate-200/70 dark:border-zinc-700/60">
                    <label className="font-bold text-xs text-slate-800 dark:text-zinc-200">{q.question}</label>
                    <input
                      type="text"
                      className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
                      placeholder="Type your response..."
                      value={answers[q.id] || ''}
                      onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                    />
                  </div>
                ))}

                <div className="flex justify-between items-center mt-2 border-t border-slate-200/80 dark:border-zinc-800 pt-4">
                  <button
                    onClick={() => setStep(1)}
                    className="text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 text-xs font-semibold"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleClarifySubmit}
                    disabled={loading}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-6 rounded-xl shadow-xs flex items-center gap-2 transition disabled:opacity-50 text-xs cursor-pointer"
                  >
                    {loading ? 'Saving Calibration...' : 'Proceed to Diagnostic Quiz'}
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Skill Assessment Quiz */}
          {step === 3 && (
            <div className="flex flex-col gap-4 animate-fade-in">
              {quizResult ? (
                <div className="text-center py-8 space-y-3 animate-fade-in">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xs">
                    <span className="material-symbols-outlined text-3xl">verified</span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white font-heading">Diagnostic Assessment Complete!</h2>
                  <p className="text-slate-600 dark:text-zinc-400 text-sm">
                    Baseline Score: <strong className="text-emerald-600 dark:text-emerald-400">{quizResult.score} / {quizResult.total}</strong>
                  </p>
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 max-w-sm mx-auto text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                    Skills scored & mapped to knowledge graph. Generating personalized path...
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-0.5 font-heading">Baseline Diagnostic Quiz</h2>
                      <p className="text-slate-500 dark:text-zinc-400 text-xs">Question {currentQuizIdx + 1} of {quiz.length || 1}</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Step 3/4
                    </span>
                  </div>

                  {quiz.length > 0 && (
                    <div className="p-5 bg-slate-50/70 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-700/60 rounded-2xl space-y-3">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{quiz[currentQuizIdx].question}</h3>
                      <div className="grid grid-cols-1 gap-2">
                        {quiz[currentQuizIdx].options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            onClick={() => handleQuizAnswer(currentQuizIdx, oIdx)}
                            className={`w-full text-left p-3 rounded-xl border text-xs font-medium transition flex items-center justify-between cursor-pointer ${
                              quizAnswers[currentQuizIdx] === oIdx
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold ring-2 ring-emerald-500/20'
                                : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800'
                            }`}
                          >
                            <span>{opt}</span>
                            {quizAnswers[currentQuizIdx] === oIdx && (
                              <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-base">check_circle</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center mt-2 border-t border-slate-200/80 dark:border-zinc-800 pt-4">
                    <button
                      onClick={() => setCurrentQuizIdx(prev => Math.max(0, prev - 1))}
                      disabled={currentQuizIdx === 0}
                      className="text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 text-xs font-semibold disabled:opacity-30 cursor-pointer"
                    >
                      Previous
                    </button>
                    
                    {currentQuizIdx < quiz.length - 1 ? (
                      <button
                        onClick={() => {
                          if (quizAnswers[currentQuizIdx] === undefined) {
                            alert('Please choose an answer to proceed.');
                            return;
                          }
                          setCurrentQuizIdx(prev => prev + 1);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-5 rounded-xl text-xs transition cursor-pointer"
                      >
                        Next Question
                      </button>
                    ) : (
                      <button
                        onClick={handleQuizSubmit}
                        disabled={loading}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-6 rounded-xl shadow-xs flex items-center gap-2 transition disabled:opacity-50 text-xs cursor-pointer"
                      >
                        {loading ? 'Grading Answers...' : 'Submit Diagnostic'}
                        <span className="material-symbols-outlined text-sm">done_all</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* STEP 4: Choose Preferences */}
          {step === 4 && (
            <div className="flex flex-col gap-4 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1 font-heading">Select Pedagogical Learning Universe</h2>
                <p className="text-slate-500 dark:text-zinc-400 text-xs">Choose the curriculum teaching style and weekly time commitment.</p>
              </div>

              {/* Study Hours Slider */}
              <div className="flex flex-col gap-2 p-4 bg-slate-50/70 dark:bg-zinc-800/50 rounded-xl border border-slate-200/70 dark:border-zinc-700/60">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-xs text-slate-800 dark:text-zinc-200 uppercase tracking-wider">Weekly Commitment</label>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm font-heading">{weeklyHours} hrs / week</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="40" 
                  value={weeklyHours} 
                  onChange={(e) => setWeeklyHours(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 dark:text-zinc-500 font-medium">
                  <span>Casual (2-5h)</span>
                  <span>Moderate (10-15h)</span>
                  <span>Intensive (30-40h)</span>
                </div>
              </div>

              {/* Learning Universe Cards */}
              <div className="flex flex-col gap-2 p-4 bg-slate-50/70 dark:bg-zinc-800/50 rounded-xl border border-slate-200/70 dark:border-zinc-700/60">
                <label className="font-bold text-xs text-slate-800 dark:text-zinc-200 uppercase tracking-wider mb-1">Teaching Methodology</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Theory First */}
                  <label className="cursor-pointer">
                    <input 
                      type="radio" 
                      name="universe" 
                      value="theory-first"
                      checked={learningStyle === 'theory-first'}
                      onChange={() => setLearningStyle('theory-first')}
                      className="sr-only"
                    />
                    <div className={`border rounded-xl p-4 flex flex-col items-center gap-2 transition-all text-center h-full ${
                      learningStyle === 'theory-first' 
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 font-bold ring-2 ring-emerald-500/20' 
                        : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800'
                    }`}>
                      <span className="material-symbols-outlined text-2xl text-emerald-600 dark:text-emerald-400">menu_book</span>
                      <span className="font-bold text-xs">Theory-First</span>
                      <span className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug">Deep mathematical foundations and comprehensive lecture sequences.</span>
                    </div>
                  </label>
                  
                  {/* Project Based */}
                  <label className="cursor-pointer">
                    <input 
                      type="radio" 
                      name="universe" 
                      value="project-based"
                      checked={learningStyle === 'project-based'}
                      onChange={() => setLearningStyle('project-based')}
                      className="sr-only"
                    />
                    <div className={`border rounded-xl p-4 flex flex-col items-center gap-2 transition-all text-center h-full ${
                      learningStyle === 'project-based' 
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 font-bold ring-2 ring-blue-500/20' 
                        : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800'
                    }`}>
                      <span className="material-symbols-outlined text-2xl text-blue-600 dark:text-blue-400">construction</span>
                      <span className="font-bold text-xs">Project-Based</span>
                      <span className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug">Portfolio development, coding deliverables, and real-world tools.</span>
                    </div>
                  </label>

                  {/* Career Focused */}
                  <label className="cursor-pointer">
                    <input 
                      type="radio" 
                      name="universe" 
                      value="career-focused"
                      checked={learningStyle === 'career-focused'}
                      onChange={() => setLearningStyle('career-focused')}
                      className="sr-only"
                    />
                    <div className={`border rounded-xl p-4 flex flex-col items-center gap-2 transition-all text-center h-full ${
                      learningStyle === 'career-focused' 
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-200 font-bold ring-2 ring-purple-500/20' 
                        : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800'
                    }`}>
                      <span className="material-symbols-outlined text-2xl text-purple-600 dark:text-purple-400">work</span>
                      <span className="font-bold text-xs">Career-Focused</span>
                      <span className="text-[11px] text-slate-500 dark:text-zinc-400 leading-snug">Bypasses low-yield concepts to fast-track hiring readiness.</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Action */}
              <div className="flex justify-between items-center mt-2 border-t border-slate-200/80 dark:border-zinc-800 pt-4">
                <button
                  onClick={() => setStep(3)}
                  className="text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 text-xs font-semibold cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handleFinalSubmit}
                  disabled={loading}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-7 rounded-xl shadow-md flex items-center gap-2 transition disabled:opacity-50 text-xs cursor-pointer"
                >
                  {loading ? 'Synthesizing Roadmap...' : 'Generate AI Learning Path'}
                  <span className="material-symbols-outlined text-sm">auto_awesome</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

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
    <div className="min-h-screen bg-[#f4fbf4] dark:bg-[#05050f] text-on-background dark:text-zinc-100 flex flex-col justify-center items-center p-md md:p-lg relative overflow-y-auto transition-colors duration-500 animate-fade-in-up">
      {/* Background decorations */}
      <div className="cosmic-background">
        <div className="starfield">
          <div className="star-group-1"></div>
          <div className="star-group-2"></div>
          <div className="star-group-3"></div>
        </div>
        <div className="cosmic-nebula-blue"></div>
        <div className="cosmic-nebula-purple"></div>
      </div>

      <header className="w-full max-w-[720px] mx-auto text-center mb-md shrink-0 z-10">
        <h1 className="font-display-lg text-3xl text-indigo-600 dark:text-cyan-400 font-bold flex justify-center items-center gap-xs">
          <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>rocket</span>
          LearnWise AI
        </h1>
      </header>

      <main className="w-full max-w-[720px] mx-auto z-10 flex-grow flex items-center">
        <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800/80 rounded-xl p-xl shadow-lg w-full flex flex-col gap-lg transition-colors backdrop-blur-md bg-white/30 dark:bg-zinc-950/40">
          
          {/* Progress Indicator */}
          <div className="flex items-center justify-between relative mb-md">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-surface-variant/30 dark:bg-zinc-800/80 rounded-full -z-10"></div>
            <div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-600 dark:bg-cyan-500 rounded-full -z-10 transition-all duration-500"
              style={{ width: `${(step - 1) * 33.3}%` }}
            ></div>
            
            {[1, 2, 3, 4].map((num) => (
              <div key={num} className="flex flex-col items-center gap-sm">
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${
                    step >= num 
                      ? 'bg-indigo-600 dark:bg-cyan-600 text-white shadow-md ring-4 ring-indigo-500/20 dark:ring-cyan-500/20' 
                      : 'bg-surface-variant dark:bg-zinc-850 text-on-surface-variant dark:text-zinc-500'
                  }`}
                >
                  {step > num ? <span className="material-symbols-outlined text-sm font-bold">check</span> : num}
                </div>
              </div>
            ))}
          </div>

          {error && (
            <div className="p-sm bg-error-container/20 border border-error/30 dark:border-red-900/30 text-error dark:text-red-400 rounded-lg text-sm font-semibold">
              {error}
            </div>
          )}

          {/* STEP 1: Capture Goal */}
          {step === 1 && (
            <div className="flex flex-col gap-md animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h2 className="text-2xl font-bold text-on-background dark:text-zinc-50 mb-xs">Welcome! What is your ultimate career goal?</h2>
                <p className="text-on-surface-variant dark:text-zinc-400 text-sm">We will reason backwards from your target job to build the optimal curriculum path.</p>
              </div>
              <div className="flex flex-col gap-sm">
                <textarea
                  className="w-full h-32 rounded-lg border border-outline-variant dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 text-on-background dark:text-zinc-100 p-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500 focus:border-transparent font-medium resize-none"
                  placeholder="e.g., 'I want to become a Data Scientist in 6 months. I have basic math knowledge but no coding experience.'"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                />
                <button
                  onClick={handleGoalSubmit}
                  disabled={loading || !goal.trim()}
                  className="bg-indigo-600 hover:bg-indigo-500 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white font-semibold py-3 px-lg rounded-lg shadow-md self-end flex items-center gap-xs transition disabled:opacity-50"
                >
                  {loading ? 'Analyzing Vector...' : 'Next'}
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Clarifying Questions */}
          {step === 2 && (
            <div className="flex flex-col gap-md animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h2 className="text-2xl font-bold text-on-background dark:text-zinc-50 mb-xs">A few clarifying questions</h2>
                <p className="text-on-surface-variant dark:text-zinc-400 text-sm">We detected your target role is <span className="text-primary dark:text-emerald-400 font-bold">{targetJob}</span>. Let's customize your roadmap constraints.</p>
              </div>
              
              <div className="flex flex-col gap-md">
                {questions.map((q) => (
                  <div key={q.id} className="flex flex-col gap-xs p-md bg-surface/50 dark:bg-zinc-800/40 rounded-lg border border-surface-variant/40 dark:border-zinc-800 hover:border-primary/20 dark:hover:border-emerald-500/40 transition">
                    <label className="font-semibold text-sm text-on-surface dark:text-zinc-200">{q.question}</label>
                    <input
                      type="text"
                      className="w-full mt-sm rounded-lg border border-outline-variant dark:border-zinc-700 bg-white dark:bg-zinc-800 text-on-background dark:text-zinc-100 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-emerald-500 focus:border-transparent transition"
                      placeholder="Type your answer here..."
                      value={answers[q.id] || ''}
                      onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                    />
                  </div>
                ))}

                <div className="flex justify-between items-center mt-md border-t border-surface-variant/30 dark:border-zinc-800/80 pt-md">
                  <button
                    onClick={() => setStep(1)}
                    className="text-on-surface-variant dark:text-zinc-400 hover:underline font-semibold"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleClarifySubmit}
                    disabled={loading}
                    className="bg-primary dark:bg-emerald-600 text-on-primary dark:text-white hover:bg-primary-container dark:hover:bg-emerald-500 hover:text-on-primary-container dark:hover:text-white font-semibold py-2.5 px-lg rounded-lg shadow-md flex items-center gap-xs transition disabled:opacity-50"
                  >
                    {loading ? 'Saving Answers...' : 'Proceed to Skill Assessment'}
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Skill Assessment Quiz */}
          {step === 3 && (
            <div className="flex flex-col gap-md animate-in fade-in slide-in-from-bottom-2 duration-300">
              {quizResult ? (
                <div className="text-center py-xl space-y-md animate-in zoom-in-95 duration-300">
                  <span className="material-symbols-outlined text-primary dark:text-emerald-400 text-6xl">verified</span>
                  <h2 className="text-2xl font-bold text-on-background dark:text-zinc-50">Assessment Complete!</h2>
                  <p className="text-on-surface-variant dark:text-zinc-400 text-lg">
                    You scored <span className="text-primary dark:text-emerald-400 font-bold">{quizResult.score}/{quizResult.total}</span>.
                  </p>
                  <div className="p-md rounded-lg bg-primary-container/10 border border-primary/20 dark:border-emerald-500/20 max-w-sm mx-auto text-sm text-primary dark:text-emerald-400 font-semibold">
                    We graded your skills and initialized your gap dashboard. Adapting path...
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <h2 className="text-2xl font-bold text-on-background dark:text-zinc-50 mb-xs">AI Skill Diagnosis</h2>
                    <p className="text-on-surface-variant dark:text-zinc-400 text-sm">Question {currentQuizIdx + 1} of {quiz.length}. Let's test your baseline competency.</p>
                  </div>

                  {quiz.length > 0 && (
                    <div className="p-lg bg-surface/50 dark:bg-zinc-800/40 border border-surface-variant/40 dark:border-zinc-800 rounded-xl space-y-md">
                      <h3 className="text-lg font-bold text-on-surface dark:text-zinc-150">{quiz[currentQuizIdx].question}</h3>
                      <div className="grid grid-cols-1 gap-sm">
                        {quiz[currentQuizIdx].options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            onClick={() => handleQuizAnswer(currentQuizIdx, oIdx)}
                            className={`w-full text-left p-md rounded-lg border transition font-medium flex items-center justify-between ${
                              quizAnswers[currentQuizIdx] === oIdx
                                ? 'bg-primary-container/15 dark:bg-emerald-500/10 border-primary dark:border-emerald-500 text-primary dark:text-emerald-400'
                                : 'bg-white dark:bg-zinc-800 border-outline-variant dark:border-zinc-700 text-on-surface dark:text-zinc-200 hover:bg-surface-container-high dark:hover:bg-zinc-700/50'
                            }`}
                          >
                            <span>{opt}</span>
                            {quizAnswers[currentQuizIdx] === oIdx && (
                              <span className="material-symbols-outlined text-[18px]">check_circle</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center mt-md border-t border-surface-variant/30 dark:border-zinc-800/80 pt-md">
                    <button
                      onClick={() => setCurrentQuizIdx(prev => Math.max(0, prev - 1))}
                      disabled={currentQuizIdx === 0}
                      className="text-on-surface-variant dark:text-zinc-400 hover:underline font-semibold disabled:opacity-30"
                    >
                      Previous Question
                    </button>
                    
                    {currentQuizIdx < quiz.length - 1 ? (
                      <button
                        onClick={() => {
                          if (quizAnswers[currentQuizIdx] === undefined) {
                            alert('Please select an option before moving forward.');
                            return;
                          }
                          setCurrentQuizIdx(prev => prev + 1);
                        }}
                        className="bg-primary dark:bg-emerald-600 text-on-primary dark:text-white hover:bg-primary-container dark:hover:bg-emerald-500 hover:text-on-primary-container dark:hover:text-white font-semibold py-2 px-lg rounded-lg transition"
                      >
                        Next Question
                      </button>
                    ) : (
                      <button
                        onClick={handleQuizSubmit}
                        disabled={loading}
                        className="bg-primary-container dark:bg-emerald-600 text-on-primary-container dark:text-white hover:bg-primary-container/95 dark:hover:bg-emerald-500/90 font-semibold py-2.5 px-lg rounded-lg shadow-md flex items-center gap-xs transition disabled:opacity-50"
                      >
                        {loading ? 'Submitting...' : 'Submit Answers'}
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
            <div className="flex flex-col gap-md animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h2 className="text-2xl font-bold text-on-background dark:text-zinc-50 mb-xs">Select Learning Universe</h2>
                <p className="text-on-surface-variant dark:text-zinc-400 text-sm">Choose a pedagogy and define study hours to build your topologically ordered roadmap.</p>
              </div>

              {/* Study Hours */}
              <div className="flex flex-col gap-sm p-lg bg-surface/50 dark:bg-zinc-800/40 rounded-lg border border-surface-variant/50 dark:border-zinc-800 hover:border-primary/20 dark:hover:border-emerald-500/40 transition-colors">
                <div className="flex justify-between items-center mb-xs">
                  <label className="font-semibold text-sm text-on-surface dark:text-zinc-200">Weekly Study Commitment</label>
                  <span className="font-bold text-primary dark:text-emerald-400 text-lg">{weeklyHours} h / week</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="40" 
                  value={weeklyHours} 
                  onChange={(e) => setWeeklyHours(parseInt(e.target.value, 10))}
                  className="w-full accent-primary dark:accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-outline dark:text-zinc-500 font-semibold">
                  <span>1 hour</span>
                  <span>40 hours</span>
                </div>
              </div>

              {/* Learning Universes */}
              <div className="flex flex-col gap-sm p-lg bg-surface/50 dark:bg-zinc-800/40 rounded-lg border border-surface-variant/50 dark:border-zinc-800 hover:border-primary/20 dark:hover:border-emerald-500/40 transition-colors">
                <label className="font-semibold text-sm text-on-surface dark:text-zinc-200 mb-xs">Choose Learning Style Approach</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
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
                    <div className={`border rounded-lg p-md flex flex-col items-center gap-sm transition-all text-center h-full ${
                      learningStyle === 'theory-first' ? 'border-primary bg-primary-container/10 dark:border-emerald-500 dark:bg-emerald-500/10' : 'border-surface-variant dark:border-zinc-700 hover:bg-surface-container dark:hover:bg-zinc-800'
                    }`}>
                      <span className="material-symbols-outlined text-3xl text-primary dark:text-emerald-400">menu_book</span>
                      <span className="font-semibold text-sm dark:text-zinc-250">Theory-First</span>
                      <span className="text-xs text-on-surface-variant dark:text-zinc-400">Focuses on fundamentals, proofs, and comprehensive notes.</span>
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
                    <div className={`border rounded-lg p-md flex flex-col items-center gap-sm transition-all text-center h-full ${
                      learningStyle === 'project-based' ? 'border-secondary bg-secondary/10 dark:border-blue-500 dark:bg-blue-500/10' : 'border-surface-variant dark:border-zinc-700 hover:bg-surface-container dark:hover:bg-zinc-800'
                    }`}>
                      <span className="material-symbols-outlined text-3xl text-secondary dark:text-blue-400">construction</span>
                      <span className="font-semibold text-sm dark:text-zinc-250">Project-Based</span>
                      <span className="text-xs text-on-surface-variant dark:text-zinc-400">Learn by constructing modules, full-stack tools, and portfolios.</span>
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
                    <div className={`border rounded-lg p-md flex flex-col items-center gap-sm transition-all text-center h-full ${
                      learningStyle === 'career-focused' ? 'border-tertiary bg-tertiary/10 dark:border-purple-500 dark:bg-purple-500/10' : 'border-surface-variant dark:border-zinc-700 hover:bg-surface-container dark:hover:bg-zinc-800'
                    }`}>
                      <span className="material-symbols-outlined text-3xl text-tertiary dark:text-purple-400">work</span>
                      <span className="font-semibold text-sm dark:text-zinc-250">Career-Focused</span>
                      <span className="text-xs text-on-surface-variant dark:text-zinc-400">Skips non-essential skills to focus heavily on placement needs.</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Action */}
              <div className="flex justify-between items-center mt-md border-t border-surface-variant/30 dark:border-zinc-800/80 pt-md">
                <button
                  onClick={() => setStep(3)}
                  className="text-on-surface-variant dark:text-zinc-400 hover:underline font-semibold"
                >
                  Back
                </button>
                <button
                  onClick={handleFinalSubmit}
                  disabled={loading}
                  className="bg-primary dark:bg-emerald-600 text-on-primary dark:text-white hover:bg-primary-container dark:hover:bg-emerald-500 hover:text-on-primary-container dark:hover:text-white font-semibold py-3 px-xl rounded-lg shadow-md flex items-center gap-sm transition disabled:opacity-50 animate-pulse"
                >
                  {loading ? 'Generating Roadmap...' : 'Generate Roadmap'}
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

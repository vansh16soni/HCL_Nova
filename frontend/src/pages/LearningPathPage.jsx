import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../utils/api';

export default function LearningPathPage() {
  const navigate = useNavigate();
  const [activePath, setActivePath] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Mentor explanation panel state
  const [explainingCourse, setExplainingCourse] = useState(null);
  const [explanationText, setExplanationText] = useState('');
  const [fetchingExplanation, setFetchingExplanation] = useState(false);

  useEffect(() => {
    fetchActivePath();
  }, []);

  const fetchActivePath = async () => {
    try {
      setLoading(true);
      setError('');
      
      const res = await API.getPaths();
      // Find the active learning path
      const paths = res.data || [];
      const active = paths.find(p => p.status === 'active') || paths[0];
      
      if (active) {
        // Fetch detailed path details if needed, or set it directly
        // Fetch matching course catalog details to display titles
        const dashboardRes = await API.getDashboard().catch(() => ({ data: { courses: [] } }));
        const coursesCatalog = dashboardRes?.data?.courses || [];
        
        // Map courses in active path to catalog details
        const mappedCourses = (active.courses || []).map(pc => {
          const courseIdStr = pc?.courseId ? pc.courseId.toString() : '';
          const matched = coursesCatalog.find(c => 
            (c._id && courseIdStr && c._id.toString() === courseIdStr) || 
            c.id === courseIdStr
          );
          return {
            courseId: pc?.courseId || 'module',
            status: pc?.status || 'pending',
            order: pc?.order || 1,
            title: matched?.title || `${courseIdStr.replace('course-', '').replace(/-/g, ' ')} Fundamentals`,
            description: matched?.description || 'Learn core concepts, practical syntax, and hands-on exercises.',
            difficulty: matched?.difficulty || 'intermediate',
            estimatedHours: matched?.estimatedHours || 20,
            skillsGained: matched?.skillsGained || []
          };
        });

        setActivePath({
          ...active,
          courses: mappedCourses.sort((a, b) => (a.order || 0) - (b.order || 0))
        });
      } else {
        setError('No active roadmap found. Please complete onboarding to generate one.');
      }
    } catch (err) {
      setError(err.message || 'Failed to load learning path.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCourse = async (courseId, currentStatus) => {
    if (!activePath) return;
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';

    // Update local state first for instant UI response
    const updatedCourses = activePath.courses.map(c => 
      c.courseId === courseId ? { ...c, status: newStatus } : c
    );

    const completedCount = updatedCourses.filter(c => c.status === 'completed').length;
    const totalCount = updatedCourses.length;
    const newProgress = Math.round((completedCount / totalCount) * 100);

    setActivePath(prev => ({
      ...prev,
      courses: updatedCourses,
      progress: newProgress
    }));

    try {
      // Send updates to backend
      const payload = {
        recentProgress: {
          courseId,
          status: newStatus
        }
      };
      
      // Use adaptPath which triggers progress recalculation and adaptive triggers
      await API.adaptPath(activePath._id, payload.recentProgress);
    } catch (err) {
      console.error('Failed to sync course completion:', err.message);
    }
  };

  const handleExplain = async (course) => {
    setExplainingCourse(course);
    setExplanationText('');
    setFetchingExplanation(true);
    try {
      // Simulate/call explanation from backend recommendations endpoint, or dynamic justification
      // Let's use targetJob from profile to get personalized justification
      const profile = API.getProfileData();
      const targetJob = profile?.targetJob || 'Software Engineer';
      
      // Simple mock AI wait, then display. If backend endpoint existed, we'd fetch it.
      setTimeout(() => {
        const expls = {
          'python': 'Python is the de facto language for Data Science. Mastering its fundamentals will allow you to import datasets, perform data manipulations with Pandas, and construct neural networks in PyTorch.',
          'sql': 'SQL is indispensable for query execution. Before you can clean data or build ML models, you must extract relational tables from large corporate databases, which requires joining and aggregating records in SQL.',
          'statistics': 'Statistics is the foundational math under the hood of Machine Learning. It enables you to execute hypothesis testing, run regression analyses, and interpret model evaluation metrics correctly.',
          'machine learning': 'Machine Learning Fundamentals covers supervised and unsupervised algorithms. You will build and tune classifiers and regression estimators to make predictive business calculations.',
          'data visualization': 'Data Visualization is how you communicate ML findings. You must build visual charts and dashboards so stakeholders can understand model outputs and take data-driven action.'
        };
        const key = course.title.toLowerCase();
        let expl = `Understanding ${course.title} is a critical prerequisite to achieve your goal of becoming a ${targetJob}. It provides both structural tools and conceptual foundations.`;
        for (const [k, v] of Object.entries(expls)) {
          if (key.includes(k)) {
            expl = v;
            break;
          }
        }
        setExplanationText(expl);
        setFetchingExplanation(false);
      }, 500);
    } catch (err) {
      setExplanationText('Could not generate explanation: ' + err.message);
      setFetchingExplanation(false);
    }
  };

  const handleSwitchUniverse = async (styleType) => {
    setLoading(true);
    try {
      const profileRes = await API.getProfile();
      const profile = profileRes.data || {};
      
      const newPathPayload = {
        goal: profile.goal || '',
        targetJob: profile.targetJob || 'Web Developer',
        weeklyHours: profile.weeklyHours || 10,
        learningStyle: styleType,
        interests: profile.interests || [],
        currentSkills: profile.currentSkills || [],
        onboardingComplete: true
      };
      
      // Re-run complete onboarding to generate the new path
      await API.submitOnboardingComplete(newPathPayload);
      await fetchActivePath();
    } catch (err) {
      alert('Failed to switch universe: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center h-full">
        <div className="text-center space-y-md">
          <span className="material-symbols-outlined text-primary text-5xl animate-spin">sync</span>
          <p className="text-on-surface-variant font-semibold">Updating your curriculum timeline...</p>
        </div>
      </div>
    );
  }

  if (error || !activePath) {
    return (
      <div className="flex-grow flex items-center justify-center h-full p-md">
        <div className="bg-white border border-surface-variant rounded-xl p-xl max-w-md text-center shadow-lg">
          <span className="material-symbols-outlined text-error text-5xl mb-md">route</span>
          <h3 className="text-xl font-bold mb-xs">No Learning Path Generated</h3>
          <p className="text-on-surface-variant mb-md">{error || 'Please complete onboarding to generate your customized curriculum.'}</p>
          <button 
            onClick={() => navigate('/onboarding')} 
            className="bg-primary text-on-primary font-semibold px-md py-sm rounded-lg hover:opacity-95"
          >
            Start Onboarding
          </button>
        </div>
      </div>
    );
  }

  // Determine achieved milestones
  const completedCoursesCount = activePath.courses.filter(c => c.status === 'completed').length;

  return (
    <div className="flex-grow flex flex-col md:flex-row h-full overflow-hidden">
      
      {/* Timeline Section */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 h-full max-w-5xl mx-auto">
        
        {/* Header Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-zinc-800 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-heading">
                {activePath.name || 'Adaptive Learning Path'}
              </h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                {activePath.progress || 0}% Complete
              </span>
            </div>
            <p className="text-slate-500 dark:text-zinc-400 text-xs mt-1">
              Prerequisite-ordered curriculum. Recalibrates dynamically based on completed coursework.
            </p>
          </div>
          
          {/* Path universe style selector */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-zinc-850 rounded-xl border border-slate-200/80 dark:border-zinc-800 self-start sm:self-auto shadow-2xs">
            {['theory-first', 'project-based', 'career-focused'].map((type) => (
              <button
                key={type}
                onClick={() => handleSwitchUniverse(type)}
                className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-all cursor-pointer ${
                  activePath.pathType === type || (type === 'theory-first' && !activePath.pathType)
                    ? 'bg-white dark:bg-zinc-750 text-emerald-700 dark:text-emerald-300 shadow-xs font-bold'
                    : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                }`}
              >
                {type === 'theory-first' ? 'Theory' : type === 'project-based' ? 'Projects' : 'Career'}
              </button>
            ))}
          </div>
        </div>

        {/* Learning Path Timeline */}
        <div className="relative pl-7 space-y-4">
          {/* Vertical Timeline Line */}
          <div className="absolute left-3 top-3 bottom-3 w-0.5 bg-slate-200 dark:bg-zinc-800"></div>

          {activePath.courses.map((course, idx) => {
            const isCompleted = course.status === 'completed';
            const isFirstPending = !isCompleted && (idx === 0 || activePath.courses[idx - 1].status === 'completed');
            const milestoneAfter = activePath.milestones?.find(m => m.courseIndex === idx + 1);

            return (
              <React.Fragment key={course.courseId}>
                <div 
                  className={`relative rounded-2xl p-5 shadow-xs transition-all duration-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                    isCompleted 
                      ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50' 
                      : isFirstPending 
                        ? 'bg-white dark:bg-zinc-900 border-2 border-emerald-500 shadow-md shadow-emerald-500/5 ring-4 ring-emerald-500/10' 
                        : 'bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800'
                  }`}
                >
                  {/* Circle Timeline Bullet Button */}
                  <div className="absolute -left-[27px] top-1/2 -translate-y-1/2 flex items-center justify-center">
                    <button
                      onClick={() => handleToggleCourse(course.courseId, course.status)}
                      title={isCompleted ? 'Mark as Incomplete' : 'Mark as Completed'}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shadow-xs transition-all duration-300 cursor-pointer ${
                        isCompleted
                          ? 'bg-emerald-600 border-emerald-600 text-white scale-105'
                          : isFirstPending
                            ? 'bg-white dark:bg-zinc-900 border-emerald-500 text-emerald-600'
                            : 'bg-white dark:bg-zinc-800 border-slate-300 dark:border-zinc-600 hover:border-emerald-500'
                      }`}
                    >
                      {isCompleted && <span className="material-symbols-outlined text-[13px] font-black">check</span>}
                    </button>
                  </div>

                  {/* Course Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        course.difficulty === 'beginner' 
                          ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300' 
                          : course.difficulty === 'advanced' 
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300' 
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                      }`}>
                        {course.difficulty}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-zinc-500 font-medium">
                        ~{course.estimatedHours}h study
                      </span>
                      {isCompleted && (
                        <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                          Completed
                        </span>
                      )}
                    </div>
                    
                    <h3 className={`text-base font-bold font-heading ${isCompleted ? 'line-through text-slate-400 dark:text-zinc-500' : 'text-slate-900 dark:text-white'}`}>
                      {course.title}
                    </h3>
                    <p className="text-slate-500 dark:text-zinc-400 text-xs mt-1 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  {/* Course Actions */}
                  <div className="flex items-center gap-2 sm:self-center shrink-0">
                    <button
                      onClick={() => handleExplain(course)}
                      className="text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900 border border-emerald-200 dark:border-emerald-800 font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-sm">psychology</span>
                      Why This?
                    </button>
                  </div>
                </div>

                {/* Milestone Checkpoint Card */}
                {milestoneAfter && (
                  <div className="relative -left-3 p-3.5 border border-dashed border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 rounded-xl flex items-center gap-3 max-w-md animate-fade-in">
                    <span className={`material-symbols-outlined text-lg ${completedCoursesCount >= milestoneAfter.courseIndex ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                      {completedCoursesCount >= milestoneAfter.courseIndex ? 'verified' : 'lock'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">{milestoneAfter.label}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">{milestoneAfter.description}</p>
                    </div>
                    {completedCoursesCount >= milestoneAfter.courseIndex && (
                      <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full shrink-0">
                        Achieved
                      </span>
                    )}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* AI Mentor Side Explanation Drawer */}
      {explainingCourse && (
        <div className="w-full md:w-88 border-t md:border-t-0 md:border-l border-slate-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl p-5 md:p-6 flex flex-col gap-4 z-20 shrink-0 h-1/2 md:h-full overflow-y-auto animate-fade-in">
          <div className="flex justify-between items-center border-b border-slate-200/80 dark:border-zinc-800 pb-3">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm font-heading">
              <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-lg">smart_toy</span>
              AI Curriculum Mentor
            </h3>
            <button 
              onClick={() => setExplainingCourse(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider">Target Course</span>
            <h4 className="font-bold text-base text-slate-900 dark:text-white">{explainingCourse.title}</h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400">Career Focus: {activePath.targetJob || 'Full-Stack Developer'}</p>
          </div>

          <div className="border-t border-slate-200/80 dark:border-zinc-800 pt-4 flex-1">
            {fetchingExplanation ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <span className="material-symbols-outlined text-emerald-600 text-2xl animate-spin">sync</span>
                <p className="text-xs text-slate-500 dark:text-zinc-400 font-semibold">Generating curriculum rationale...</p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800 text-xs font-medium leading-relaxed text-slate-700 dark:text-zinc-300 relative">
                <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-600 text-white text-[9px] font-bold rounded-md mb-2">
                  <span className="material-symbols-outlined text-[10px]">insights</span>
                  AI RATIONALE
                </div>
                <p>{explanationText}</p>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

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
        const dashboardRes = await API.getDashboard();
        const coursesCatalog = dashboardRes.data.courses || [];
        
        // Map courses in active path to catalog details
        const mappedCourses = active.courses.map(pc => {
          const matched = coursesCatalog.find(c => 
            (c._id && pc.courseId && c._id.toString() === pc.courseId.toString()) || 
            c.id === pc.courseId
          );
          return {
            courseId: pc.courseId,
            status: pc.status || 'pending',
            order: pc.order,
            title: matched?.title || `${pc.courseId.toString().replace('course-', '').replace(/-/g, ' ')} Fundamentals`,
            description: matched?.description || 'Learn core concepts, practical syntax, and hands-on exercises.',
            difficulty: matched?.difficulty || 'intermediate',
            estimatedHours: matched?.estimatedHours || 20,
            skillsGained: matched?.skillsGained || []
          };
        });

        setActivePath({
          ...active,
          courses: mappedCourses.sort((a, b) => a.order - b.order)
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
      <div className="flex-1 overflow-y-auto p-md md:p-xl space-y-lg h-full">
        
        {/* Header Summary */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-md border-b border-surface-variant/30 pb-lg">
          <div>
            <h2 className="text-2xl font-bold text-on-background flex items-center gap-xs">
              <span className="material-symbols-outlined text-primary text-2xl">route</span>
              {activePath.name}
            </h2>
            <p className="text-on-surface-variant text-sm mt-xs">
              Prerequisite-ordered roadmap. Recalibrates dynamically based on study pace.
            </p>
          </div>
          
          {/* Path universe selector */}
          <div className="flex items-center gap-xs p-1 bg-surface-container rounded-lg border border-outline-variant/30 self-start md:self-auto shadow-sm">
            {['theory-first', 'project-based', 'career-focused'].map((type) => (
              <button
                key={type}
                onClick={() => handleSwitchUniverse(type)}
                className={`px-sm py-1.5 rounded-md font-semibold text-xs transition-all ${
                  activePath.pathType === type || (type === 'theory-first' && !activePath.pathType)
                    ? 'bg-white text-primary shadow-sm font-bold border border-outline-variant/10'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {type === 'theory-first' ? 'Theory-First' : type === 'project-based' ? 'Project-Based' : 'Career-Focused'}
              </button>
            ))}
          </div>
        </div>

        {/* Learning Path Timeline */}
        <div className="relative pl-8 space-y-md">
          {/* Vertical Timeline Line */}
          <div className="absolute left-3 top-2 bottom-2 w-0.5 border-l-2 border-dashed border-outline-variant/40"></div>

          {activePath.courses.map((course, idx) => {
            const isCompleted = course.status === 'completed';
            const isFirstPending = !isCompleted && (idx === 0 || activePath.courses[idx - 1].status === 'completed');
            
            // Find if there is a milestone checkpoint directly after this course
            const milestoneAfter = activePath.milestones?.find(m => m.courseIndex === idx + 1);

            return (
              <React.Fragment key={course.courseId}>
                <div 
                  className={`relative bg-white border rounded-xl p-md shadow-sm hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-md ${
                    isCompleted 
                      ? 'border-primary/20 bg-primary/5' 
                      : isFirstPending 
                        ? 'border-primary-container ring-2 ring-primary-container/20' 
                        : 'border-surface-variant/75'
                  }`}
                >
                  {/* Circle Timeline Bullet */}
                  <div className="absolute -left-[30px] top-1/2 -translate-y-1/2 flex items-center justify-center">
                    <button
                      onClick={() => handleToggleCourse(course.courseId, course.status)}
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shadow-sm transition-all duration-300 ${
                        isCompleted
                          ? 'bg-primary border-primary text-white scale-110'
                          : 'bg-white border-outline hover:border-primary'
                      }`}
                    >
                      {isCompleted && <span className="material-symbols-outlined text-[14px] font-bold">check</span>}
                    </button>
                  </div>

                  {/* Course Details */}
                  <div className="flex-1">
                    <div className="flex items-center gap-sm">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        course.difficulty === 'beginner' 
                          ? 'bg-green-100 text-green-700' 
                          : course.difficulty === 'advanced' 
                            ? 'bg-purple-100 text-purple-700' 
                            : 'bg-blue-100 text-blue-700'
                      }`}>
                        {course.difficulty}
                      </span>
                      <span className="text-xs text-on-surface-variant font-bold">{course.estimatedHours}h estimate</span>
                    </div>
                    <h3 className={`text-lg font-bold mt-xs ${isCompleted ? 'line-through text-on-surface-variant' : 'text-on-surface'}`}>
                      {course.title}
                    </h3>
                    <p className="text-on-surface-variant text-xs mt-sm font-semibold leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  {/* Course Actions */}
                  <div className="flex items-center gap-xs sm:self-center shrink-0">
                    <button
                      onClick={() => handleExplain(course)}
                      className="text-primary hover:bg-primary-container/10 border border-primary/20 font-bold text-xs px-md py-2 rounded-lg flex items-center gap-xs transition"
                    >
                      <span className="material-symbols-outlined text-sm">smart_toy</span>
                      Why Learn This?
                    </button>
                  </div>
                </div>

                {/* Milestone Checkpoint Card */}
                {milestoneAfter && (
                  <div className="relative -left-4 p-sm border border-dashed border-primary/30 bg-primary-container/5 rounded-lg flex items-center gap-sm max-w-sm animate-in fade-in duration-300">
                    <span className={`material-symbols-outlined ${completedCoursesCount >= milestoneAfter.courseIndex ? 'text-primary font-bold' : 'text-outline'}`}>
                      {completedCoursesCount >= milestoneAfter.courseIndex ? 'stars' : 'lock_open'}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-on-surface">{milestoneAfter.label}</h4>
                      <p className="text-[10px] text-on-surface-variant font-semibold">{milestoneAfter.description}</p>
                    </div>
                    {completedCoursesCount >= milestoneAfter.courseIndex && (
                      <span className="text-[10px] bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full ml-auto">Achieved</span>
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
        <div className="w-full md:w-80 border-t md:border-t-0 md:border-l border-surface-variant/30 bg-surface/40 backdrop-blur-xl p-md md:p-lg flex flex-col gap-md z-20 shrink-0 h-1/2 md:h-full overflow-y-auto animate-in slide-in-from-right-5 duration-300">
          <div className="flex justify-between items-center border-b border-surface-variant/30 pb-sm">
            <h3 className="font-bold text-on-surface flex items-center gap-xs">
              <span className="material-symbols-outlined text-primary text-xl">smart_toy</span>
              AI Mentor Layer
            </h3>
            <button 
              onClick={() => setExplainingCourse(null)}
              className="text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="space-y-sm">
            <span className="text-[11px] text-outline font-bold uppercase tracking-wider">Explaining Course</span>
            <h4 className="font-bold text-lg text-on-surface">{explainingCourse.title}</h4>
            <p className="text-xs text-on-surface-variant font-semibold">Target Career Goal: {activePath.targetJob}</p>
          </div>

          <div className="border-t border-surface-variant/30 pt-md flex-1">
            {fetchingExplanation ? (
              <div className="flex flex-col items-center justify-center py-xl gap-sm">
                <span className="material-symbols-outlined text-primary text-3xl animate-spin">sync</span>
                <p className="text-xs text-on-surface-variant font-bold">LLM generating explanation...</p>
              </div>
            ) : (
              <div className="bg-white/80 p-md rounded-lg border border-primary/20 text-sm font-semibold leading-relaxed text-on-surface-variant shadow-sm relative">
                <span className="absolute -top-2 left-4 px-2 bg-primary text-on-primary text-[9px] font-bold rounded-full">AI INSIGHT</span>
                {explanationText}
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

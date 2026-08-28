import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../utils/api';

export default function SettingsPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(API.getUser());
  const [profile, setProfile] = useState(null);
  const [paths, setPaths] = useState([]);
  
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState(
    localStorage.getItem('lw_theme') === 'dark' ||
    (!('lw_theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );

  // Form states
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [targetJob, setTargetJob] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('beginner');
  const [weeklyHours, setWeeklyHours] = useState(10);
  const [learningStyle, setLearningStyle] = useState('visual');
  const [interests, setInterests] = useState('');

  // UI Status states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchSettingsData();
  }, []);

  const fetchSettingsData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      
      // Fetch profile & paths
      const profileRes = await API.getProfile();
      const pathsRes = await API.getPaths();
      
      const prof = profileRes.data || {};
      setProfile(prof);
      setPaths(pathsRes.data || []);

      // Set form fields
      setName(user?.name || '');
      setGoal(prof.goal || '');
      setTargetJob(prof.targetJob || '');
      setExperienceLevel(prof.experienceLevel || 'beginner');
      setWeeklyHours(prof.weeklyHours || 10);
      setLearningStyle(prof.learningStyle || 'visual');
      setInterests(prof.interests ? prof.interests.join(', ') : '');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load settings data.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTheme = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('lw_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('lw_theme', 'light');
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      // Update Name in User if changed
      if (name !== user?.name) {
        await API.updateProfile({ name });
        // Update local session info
        const updatedUser = { ...user, name };
        API.setSession(localStorage.getItem('lw_token'), updatedUser);
      }

      // Update Profile settings
      const interestsArray = interests
        ? interests.split(',').map((s) => s.trim()).filter(Boolean)
        : [];

      await API.updateProfile({
        goal,
        targetJob,
        experienceLevel,
        weeklyHours,
        learningStyle,
        interests: interestsArray,
      });

      setSuccessMsg('Settings saved successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    setShowDeleteModal(true);
  };

  const confirmDeleteAccount = async () => {
    setDeleting(true);
    setErrorMsg('');
    try {
      await API.deleteAccount();
      setShowDeleteModal(false);
      alert('Your account and profile have been successfully deleted.');
      API.clearSession();
      navigate('/');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete account.');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center min-h-[500px]">
        <div className="text-center space-y-md">
          <span className="material-symbols-outlined text-primary text-5xl animate-spin">sync</span>
          <p className="text-on-surface-variant dark:text-zinc-400 font-semibold">Loading your preferences...</p>
        </div>
      </div>
    );
  }

  // Calculate stats
  const completedPaths = paths.filter(p => p.status === 'completed' || p.progress === 100);
  const activePaths = paths.filter(p => p.status === 'active' && p.progress < 100);

  return (
    <div className="flex-grow p-4 md:p-8 space-y-6 max-w-7xl mx-auto overflow-y-auto h-full text-slate-800 dark:text-zinc-100 transition-colors duration-200">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/80 dark:border-zinc-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-700 to-slate-900 dark:from-zinc-700 dark:to-zinc-800 flex items-center justify-center text-white shadow-xs">
            <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>settings</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-heading">Account & System Settings</h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400">Manage profile data, learning universe preferences, and display modes.</p>
          </div>
        </div>

        {/* Theme Button */}
        <button
          onClick={handleToggleTheme}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 transition shadow-2xs border border-slate-200/80 dark:border-zinc-750 text-slate-700 dark:text-zinc-200 font-semibold text-xs cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">
            {isDarkMode ? 'light_mode' : 'dark_mode'}
          </span>
          <span>Toggle {isDarkMode ? 'Light' : 'Dark'} Mode</span>
        </button>
      </div>

      {/* Success and Error Banners */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl p-3.5 text-xs font-semibold animate-fade-in">
          <span className="material-symbols-outlined text-base">check_circle</span>
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 rounded-xl p-3.5 text-xs font-semibold animate-fade-in">
          <span className="material-symbols-outlined text-base">error</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Account Details & Goals Completed */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* User Account Card */}
          <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <span className="material-symbols-outlined text-2xl">account_circle</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-heading">Account Profile</h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">Authenticated user identity</p>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-200/80 dark:border-zinc-800 text-xs">
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-zinc-400 font-medium">Email</span>
                <span className="text-slate-900 dark:text-zinc-100 font-semibold truncate max-w-[180px]">{user?.email || 'demo@learnwise.com'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-zinc-400 font-medium">Role</span>
                <span className="capitalize px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {user?.role || 'student'}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500 dark:text-zinc-400 font-medium">Status</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Active
                </span>
              </div>
            </div>
          </div>

          {/* Goals / Learning Paths Card */}
          <div className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-purple-100 dark:bg-purple-950 flex items-center justify-center text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                <span className="material-symbols-outlined text-2xl">emoji_events</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-heading">Curriculum Records</h3>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">Generated roadmaps & history</p>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-zinc-800">
              {paths.length === 0 ? (
                <div className="text-center py-4 text-slate-400 dark:text-zinc-500 text-xs">
                  No learning paths generated yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Completed List */}
                  {completedPaths.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Completed</span>
                      <ul className="space-y-1.5">
                        {completedPaths.map(p => (
                          <li key={p._id || p.id} className="flex items-center justify-between p-2.5 bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">{p.name}</p>
                              <p className="text-[10px] text-slate-500 dark:text-zinc-400 capitalize">{p.pathType?.replace('-', ' ')}</p>
                            </div>
                            <span className="material-symbols-outlined text-emerald-600 text-base font-bold">check_circle</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Active/In-Progress List */}
                  {activePaths.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider">In Progress</span>
                      <ul className="space-y-2">
                        {activePaths.map(p => (
                          <li key={p._id || p.id} className="p-3 bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-700 rounded-xl space-y-1.5">
                            <div className="flex justify-between items-center text-xs">
                              <p className="font-bold text-slate-900 dark:text-zinc-100 truncate max-w-[150px]">{p.name}</p>
                              <span className="font-bold text-emerald-600 dark:text-emerald-400 text-[11px]">{p.progress || 0}%</span>
                            </div>
                            {/* Simple Progress Bar */}
                            <div className="w-full bg-slate-200 dark:bg-zinc-700 rounded-full h-1.5 overflow-hidden">
                              <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: `${p.progress || 0}%` }}></div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: User Details Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSaveSettings} className="glass-panel dark:bg-zinc-900 dark:border-zinc-800 border border-slate-200/80 rounded-2xl p-6 space-y-5 shadow-xs">
            <div className="flex items-center gap-2.5 border-b border-slate-200/80 dark:border-zinc-800 pb-3">
              <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-xl">manage_accounts</span>
              <h2 className="text-base font-bold text-slate-900 dark:text-white font-heading">Curriculum & Profile Parameters</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Account Name */}
              <div className="space-y-1 col-span-2 md:col-span-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400" htmlFor="settings-name">
                  Full Name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/80 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 focus:ring-2 focus:ring-emerald-500 text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-none dark:text-zinc-100"
                />
              </div>

              {/* Target Job */}
              <div className="space-y-1 col-span-2 md:col-span-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400" htmlFor="settings-job">
                  Target Ambition / Job
                </label>
                <input
                  id="settings-job"
                  type="text"
                  required
                  value={targetJob}
                  onChange={(e) => setTargetJob(e.target.value)}
                  className="w-full bg-white/80 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 focus:ring-2 focus:ring-emerald-500 text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-none dark:text-zinc-100"
                />
              </div>

              {/* Goal */}
              <div className="space-y-1 col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400" htmlFor="settings-goal">
                  Primary Learning Objective
                </label>
                <textarea
                  id="settings-goal"
                  rows={2}
                  required
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full bg-white/80 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 focus:ring-2 focus:ring-emerald-500 text-xs font-semibold rounded-xl p-3 focus:outline-none dark:text-zinc-100 resize-none"
                  placeholder="Explain exactly what you wish to master..."
                />
              </div>

              {/* Experience Level */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400" htmlFor="settings-level">
                  Experience Tier
                </label>
                <select
                  id="settings-level"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full bg-white/80 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 focus:ring-2 focus:ring-emerald-500 text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-none dark:text-zinc-100 cursor-pointer"
                >
                  <option value="beginner">Beginner (Foundational)</option>
                  <option value="intermediate">Intermediate (Practitioner)</option>
                  <option value="advanced">Advanced (Senior)</option>
                </select>
              </div>

              {/* Weekly Hours */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400" htmlFor="settings-hours">
                  Weekly Study Hours ({weeklyHours}h)
                </label>
                <input
                  id="settings-hours"
                  type="number"
                  min={1}
                  max={168}
                  required
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(e.target.value)}
                  className="w-full bg-white/80 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 focus:ring-2 focus:ring-emerald-500 text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-none dark:text-zinc-100"
                />
              </div>

              {/* Learning Style */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400" htmlFor="settings-style">
                  Pedagogical Universe
                </label>
                <select
                  id="settings-style"
                  value={learningStyle}
                  onChange={(e) => setLearningStyle(e.target.value)}
                  className="w-full bg-white/80 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 focus:ring-2 focus:ring-emerald-500 text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-none dark:text-zinc-100 cursor-pointer"
                >
                  <option value="theory-first">Theory-First (Proofs & Foundations)</option>
                  <option value="project-based">Project-Based (Code deliverables)</option>
                  <option value="career-focused">Career-Focused (High-Yield Interview Prep)</option>
                </select>
              </div>

              {/* Interests */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400" htmlFor="settings-interests">
                  Interests & Domains
                </label>
                <input
                  id="settings-interests"
                  type="text"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="e.g. React, Node, AI/ML, Cloud"
                  className="w-full bg-white/80 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 focus:ring-2 focus:ring-emerald-500 text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-none dark:text-zinc-100"
                />
              </div>

            </div>

            {/* Form Action Button */}
            <div className="pt-3 border-t border-slate-200/80 dark:border-zinc-800 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl px-5 py-2.5 flex items-center gap-2 shadow-xs transition cursor-pointer disabled:opacity-50"
              >
                {saving && <span className="material-symbols-outlined text-sm animate-spin">sync</span>}
                {saving ? 'Saving Changes...' : 'Save Settings'}
              </button>
            </div>
          </form>

          {/* Danger Zone / GDPR */}
          <div className="glass-panel border border-rose-200 dark:border-rose-950 bg-rose-50/40 dark:bg-rose-950/10 rounded-2xl p-5 space-y-3 shadow-xs">
            <div>
              <h3 className="text-sm font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2 font-heading">
                <span className="material-symbols-outlined text-base">warning</span>
                Danger Zone (Data Privacy & Deletion)
              </h3>
              <p className="text-slate-500 dark:text-zinc-400 text-xs">
                Permanent deletion of account credentials, generated curves, and curriculum history.
              </p>
            </div>

            <div className="pt-2 border-t border-rose-200/60 dark:border-rose-900/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">Delete Account & Stored Data</p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                  This action is irreversible and purges all records.
                </p>
              </div>

              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl px-4 py-2 shadow-xs transition cursor-pointer disabled:opacity-50 shrink-0"
              >
                {deleting ? 'Deleting Account...' : 'Delete Account'}
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Delete Modal Overlay */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-scale-up">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950 flex items-center justify-center text-rose-600 dark:text-rose-400">
                <span className="material-symbols-outlined text-2xl">warning</span>
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-heading">Delete Account?</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400">This action cannot be undone.</p>
              </div>
            </div>
            
            <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
              Are you sure you want to delete your account? All progress, learning paths, and mistake logbook entries will be permanently removed.
            </p>
            
            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border border-slate-200 dark:border-zinc-700 rounded-xl text-xs font-bold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteAccount}
                disabled={deleting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

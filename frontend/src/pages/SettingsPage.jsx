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
    <div className="flex-grow p-md md:p-xl space-y-xl max-w-container-max mx-auto overflow-y-auto h-full dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-200">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-md border-b border-surface-variant/40 dark:border-zinc-800 pb-md">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-on-surface dark:text-zinc-50">Settings</h1>
          <p className="text-sm text-on-surface-variant dark:text-zinc-400">Manage your profile, theme, and goal configurations</p>
        </div>

        {/* Theme Button */}
        <button
          onClick={handleToggleTheme}
          className="flex items-center gap-sm px-md py-sm rounded-lg bg-surface-container-high dark:bg-zinc-800 hover:scale-102 transition-all duration-200 shadow-sm border border-outline-variant/30 dark:border-zinc-700 active:scale-95 text-on-surface dark:text-zinc-200 font-semibold"
        >
          <span className="material-symbols-outlined">
            {isDarkMode ? 'light_mode' : 'dark_mode'}
          </span>
          Toggle {isDarkMode ? 'Light' : 'Dark'} Mode
        </button>
      </div>

      {/* Success and Error Banners */}
      {successMsg && (
        <div className="flex items-center gap-sm bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-xl p-md text-sm animate-in fade-in duration-200">
          <span className="material-symbols-outlined text-xl">check_circle</span>
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-sm bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-xl p-md text-sm animate-in fade-in duration-200">
          <span className="material-symbols-outlined text-xl">error</span>
          <span className="font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        
        {/* Left Column: Account Details & Goals Completed */}
        <div className="lg:col-span-1 space-y-lg">
          
          {/* User Account Card */}
          <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800 dark:bg-zinc-900/60 rounded-xl p-lg space-y-md shadow-md">
            <div className="flex items-center gap-md">
              <div className="w-12 h-12 rounded-full bg-primary/10 dark:bg-emerald-500/15 flex items-center justify-center text-primary dark:text-emerald-400">
                <span className="material-symbols-outlined text-2xl">account_circle</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-on-surface dark:text-zinc-100">Account</h3>
                <p className="text-xs text-on-surface-variant dark:text-zinc-400">Registered account details</p>
              </div>
            </div>

            <div className="space-y-sm pt-sm border-t border-surface-variant/20 dark:border-zinc-800 text-sm">
              <div className="flex justify-between py-xs">
                <span className="text-on-surface-variant dark:text-zinc-400 font-semibold">Email</span>
                <span className="text-on-surface dark:text-zinc-200 font-medium truncate max-w-[180px]">{user?.email || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-xs">
                <span className="text-on-surface-variant dark:text-zinc-400 font-semibold">Role</span>
                <span className="capitalize px-2 py-0.5 rounded-full text-xs font-bold bg-secondary/15 text-secondary dark:text-blue-400">
                  {user?.role || 'user'}
                </span>
              </div>
              <div className="flex justify-between py-xs">
                <span className="text-on-surface-variant dark:text-zinc-400 font-semibold">Status</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-primary-container/10 text-primary dark:text-emerald-400">
                  Active
                </span>
              </div>
            </div>
          </div>

          {/* Goals / Learning Paths Card */}
          <div className="glass-panel border border-outline-variant/30 dark:border-zinc-800 dark:bg-zinc-900/60 rounded-xl p-lg space-y-md shadow-md">
            <div className="flex items-center gap-md">
              <div className="w-12 h-12 rounded-full bg-tertiary/10 dark:bg-purple-500/15 flex items-center justify-center text-tertiary dark:text-purple-400">
                <span className="material-symbols-outlined text-2xl">emoji_events</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-on-surface dark:text-zinc-100">Completed Goals</h3>
                <p className="text-xs text-on-surface-variant dark:text-zinc-400">Your achieved milestones</p>
              </div>
            </div>

            <div className="space-y-md pt-sm border-t border-surface-variant/20 dark:border-zinc-800">
              {paths.length === 0 ? (
                <div className="text-center py-md text-on-surface-variant dark:text-zinc-400 text-sm">
                  No learning paths generated yet.
                </div>
              ) : (
                <div className="space-y-md">
                  {/* Completed List */}
                  {completedPaths.length > 0 && (
                    <div className="space-y-sm">
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Completed</span>
                      <ul className="space-y-sm">
                        {completedPaths.map(p => (
                          <li key={p._id || p.id} className="flex items-center justify-between p-sm bg-emerald-500/5 border border-emerald-500/20 rounded-lg">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold truncate dark:text-zinc-200">{p.name}</p>
                              <p className="text-xs text-on-surface-variant dark:text-zinc-400 capitalize">{p.pathType.replace('-', ' ')}</p>
                            </div>
                            <span className="material-symbols-outlined text-emerald-500 font-bold">check_circle</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Active/In-Progress List */}
                  {activePaths.length > 0 && (
                    <div className="space-y-sm">
                      <span className="text-xs font-bold text-secondary dark:text-blue-400 uppercase tracking-wider">In Progress</span>
                      <ul className="space-y-sm">
                        {activePaths.map(p => (
                          <li key={p._id || p.id} className="p-sm bg-surface-container-high/50 dark:bg-zinc-800/40 border border-surface-variant/30 dark:border-zinc-800 rounded-lg space-y-xs">
                            <div className="flex justify-between items-center">
                              <p className="text-sm font-semibold truncate max-w-[150px] dark:text-zinc-200">{p.name}</p>
                              <span className="text-xs font-bold text-primary dark:text-emerald-400">{p.progress}%</span>
                            </div>
                            {/* Simple Progress Bar */}
                            <div className="w-full bg-surface-container dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                              <div className="bg-primary dark:bg-emerald-500 h-1.5" style={{ width: `${p.progress}%` }}></div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Drafts List */}
                  {paths.filter(p => p.status === 'draft').length > 0 && (
                    <div className="space-y-sm">
                      <span className="text-xs font-bold text-on-surface-variant dark:text-zinc-400 uppercase tracking-wider">Drafts</span>
                      <ul className="space-y-sm">
                        {paths.filter(p => p.status === 'draft').map(p => (
                          <li key={p._id || p.id} className="flex justify-between items-center p-sm bg-surface-container/30 dark:bg-zinc-800/10 border border-surface-variant/20 dark:border-zinc-900 rounded-lg">
                            <span className="text-sm text-on-surface dark:text-zinc-300 font-medium truncate max-w-[170px]">{p.name}</span>
                            <span className="text-xs font-bold bg-surface-container dark:bg-zinc-800 px-2 py-0.5 rounded text-on-surface-variant dark:text-zinc-400">Draft</span>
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
        <div className="lg:col-span-2 space-y-lg">
          <form onSubmit={handleSaveSettings} className="glass-panel border border-outline-variant/30 dark:border-zinc-800 dark:bg-zinc-900/60 rounded-xl p-lg space-y-lg shadow-md">
            <div className="flex items-center gap-md border-b border-surface-variant/20 dark:border-zinc-800 pb-sm">
              <span className="material-symbols-outlined text-primary text-2xl">manage_accounts</span>
              <h2 className="text-xl font-bold text-on-surface dark:text-zinc-100">User Details</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              
              {/* Account Name */}
              <div className="space-y-xs col-span-2 md:col-span-1">
                <label className="text-xs font-bold text-on-surface-variant dark:text-zinc-400" htmlFor="settings-name">
                  Full Name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-800 border border-outline-variant/40 dark:border-zinc-700 focus:ring-primary focus:border-primary text-sm font-semibold rounded-lg px-md py-sm focus:outline-none dark:text-zinc-200"
                />
              </div>

              {/* Target Job */}
              <div className="space-y-xs col-span-2 md:col-span-1">
                <label className="text-xs font-bold text-on-surface-variant dark:text-zinc-400" htmlFor="settings-job">
                  Target Role / Job
                </label>
                <input
                  id="settings-job"
                  type="text"
                  required
                  value={targetJob}
                  onChange={(e) => setTargetJob(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-800 border border-outline-variant/40 dark:border-zinc-700 focus:ring-primary focus:border-primary text-sm font-semibold rounded-lg px-md py-sm focus:outline-none dark:text-zinc-200"
                />
              </div>

              {/* Goal */}
              <div className="space-y-xs col-span-2">
                <label className="text-xs font-bold text-on-surface-variant dark:text-zinc-400" htmlFor="settings-goal">
                  Primary Learning Goal
                </label>
                <textarea
                  id="settings-goal"
                  rows={2}
                  required
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-800 border border-outline-variant/40 dark:border-zinc-700 focus:ring-primary focus:border-primary text-sm font-semibold rounded-lg px-md py-sm focus:outline-none dark:text-zinc-200 resize-none"
                  placeholder="Explain exactly what you wish to master..."
                />
              </div>

              {/* Experience Level */}
              <div className="space-y-xs">
                <label className="text-xs font-bold text-on-surface-variant dark:text-zinc-400" htmlFor="settings-level">
                  Experience Level
                </label>
                <select
                  id="settings-level"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-800 border border-outline-variant/40 dark:border-zinc-700 focus:ring-primary focus:border-primary text-sm font-semibold rounded-lg px-md py-sm focus:outline-none dark:text-zinc-200"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              {/* Weekly Hours */}
              <div className="space-y-xs">
                <label className="text-xs font-bold text-on-surface-variant dark:text-zinc-400" htmlFor="settings-hours">
                  Weekly Study Hours
                </label>
                <input
                  id="settings-hours"
                  type="number"
                  min={1}
                  max={168}
                  required
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-800 border border-outline-variant/40 dark:border-zinc-700 focus:ring-primary focus:border-primary text-sm font-semibold rounded-lg px-md py-sm focus:outline-none dark:text-zinc-200"
                />
              </div>

              {/* Learning Style */}
              <div className="space-y-xs">
                <label className="text-xs font-bold text-on-surface-variant dark:text-zinc-400" htmlFor="settings-style">
                  Learning Style
                </label>
                <select
                  id="settings-style"
                  value={learningStyle}
                  onChange={(e) => setLearningStyle(e.target.value)}
                  className="w-full bg-white dark:bg-zinc-800 border border-outline-variant/40 dark:border-zinc-700 focus:ring-primary focus:border-primary text-sm font-semibold rounded-lg px-md py-sm focus:outline-none dark:text-zinc-200"
                >
                  <option value="visual">Visual</option>
                  <option value="reading">Reading/Writing</option>
                  <option value="hands-on">Hands-On Practice</option>
                  <option value="auditory">Auditory</option>
                  <option value="theory-first">Theory-First</option>
                  <option value="project-based">Project-Based</option>
                  <option value="career-focused">Career-Focused</option>
                </select>
              </div>

              {/* Interests */}
              <div className="space-y-xs">
                <label className="text-xs font-bold text-on-surface-variant dark:text-zinc-400" htmlFor="settings-interests">
                  Interests (comma separated)
                </label>
                <input
                  id="settings-interests"
                  type="text"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="e.g. backend, deep learning, python, cloud"
                  className="w-full bg-white dark:bg-zinc-800 border border-outline-variant/40 dark:border-zinc-700 focus:ring-primary focus:border-primary text-sm font-semibold rounded-lg px-md py-sm focus:outline-none dark:text-zinc-200"
                />
              </div>

            </div>

            {/* Form Action Button */}
            <div className="pt-sm border-t border-surface-variant/20 dark:border-zinc-800 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="bg-primary text-on-primary hover:bg-primary/95 hover:scale-102 hover:shadow-md active:scale-98 transition-all duration-200 text-sm font-bold rounded-lg px-lg py-sm flex items-center gap-sm disabled:opacity-50"
              >
                {saving && <span className="material-symbols-outlined text-sm animate-spin">sync</span>}
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>

          {/* Danger Zone / GDPR */}
          <div className="glass-panel border border-red-500/20 dark:border-red-950 bg-red-500/5 dark:bg-red-950/10 rounded-xl p-lg space-y-md shadow-md">
            <div>
              <h3 className="text-lg font-bold text-red-600 dark:text-red-400 flex items-center gap-sm">
                <span className="material-symbols-outlined">danger</span>
                Danger Zone
              </h3>
              <p className="text-xs text-on-surface-variant dark:text-zinc-400">
                Manage options that can permanently impact your profile or data (GDPR Compliance)
              </p>
            </div>

            <div className="pt-sm border-t border-red-500/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-md">
              <div>
                <p className="text-sm font-bold text-on-surface dark:text-zinc-200">Delete Account Permanently</p>
                <p className="text-xs text-on-surface-variant dark:text-zinc-400 max-w-md">
                  This will completely clear your login credentials, personal history, and active learning courses.
                </p>
              </div>

              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="bg-red-600 text-white hover:bg-red-700 hover:scale-102 hover:shadow-md active:scale-98 transition-all duration-200 text-sm font-bold rounded-lg px-md py-sm disabled:opacity-50"
              >
                {deleting ? 'Deleting Account...' : 'Delete Account'}
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Premium GDPR Custom Delete Modal Overlay */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-md bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 border border-surface-variant/30 dark:border-zinc-800 rounded-2xl max-w-md w-full p-xl shadow-2xl space-y-lg animate-scale-up">
            <div className="flex items-center gap-md">
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/30 flex items-center justify-center text-red-600 dark:text-red-400">
                <span className="material-symbols-outlined text-3xl">warning</span>
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-on-surface dark:text-zinc-100">Delete Account?</h3>
                <p className="text-xs text-on-surface-variant dark:text-zinc-400">This action is irreversible</p>
              </div>
            </div>
            
            <p className="text-sm text-on-surface-variant dark:text-zinc-300 leading-relaxed">
              Are you absolutely sure you want to delete your account? All progress, learning paths, and personal details will be permanently removed.
            </p>
            
            <div className="flex gap-md justify-end pt-sm">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-md py-sm border border-outline/30 dark:border-zinc-700 rounded-lg text-sm font-bold text-on-surface-variant hover:bg-surface-variant/10 dark:text-zinc-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteAccount}
                disabled={deleting}
                className="px-md py-sm bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold shadow-md hover:shadow-lg transition-all"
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

import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { API } from '../utils/api';

export default function AdminPage() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'courses'
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all'); // 'all' | 'user' | 'admin'
  const [selectedUser, setSelectedUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  // Authentication & Admin Authorization check
  useEffect(() => {
    if (!API.isLoggedIn()) {
      navigate('/login');
      return;
    }
    const user = API.getUser();
    if (!user || user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    setCurrentUser(user);
    loadAdminData();
  }, [navigate]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  const loadAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      const [usersRes, analyticsRes, coursesRes] = await Promise.allSettled([
        API.getAdminUsers(),
        API.getAdminAnalytics(),
        API.getAdminCourses()
      ]);

      if (usersRes.status === 'fulfilled' && usersRes.value?.data) {
        setUsers(usersRes.value.data);
      }
      if (analyticsRes.status === 'fulfilled' && analyticsRes.value?.data) {
        setAnalytics(analyticsRes.value.data);
      }
      if (coursesRes.status === 'fulfilled' && coursesRes.value?.data) {
        setCourses(coursesRes.value.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  // Handle User Deletion
  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await API.deleteAdminUser(userToDelete._id);
      showToast(`User ${userToDelete.name} (${userToDelete.email}) was deleted successfully.`);
      setUserToDelete(null);
      if (selectedUser?._id === userToDelete._id) {
        setSelectedUser(null);
      }
      await loadAdminData();
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete user');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleLogout = async () => {
    await API.logout();
    navigate('/login');
  };

  // Filtered Users list
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.profile?.targetJob?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.learningSummary?.activePath?.name?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, searchQuery, roleFilter]);

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans flex flex-col antialiased">
      {/* Top Admin Header */}
      <header className="bg-slate-950/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-purple-500/20">
            <span className="material-symbols-outlined text-2xl">admin_panel_settings</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg text-white font-heading tracking-tight">LearnWise Admin Console</h1>
              <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800">
                Super Admin
              </span>
            </div>
            <p className="text-xs text-slate-400">User Progress & Curriculum Monitoring System</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="w-7 h-7 rounded-lg bg-purple-600/30 text-purple-400 font-bold text-xs flex items-center justify-center">
              {currentUser.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="text-left">
              <div className="text-xs font-semibold text-slate-200">{currentUser.name}</div>
              <div className="text-[10px] text-slate-400 font-mono">{currentUser.email}</div>
            </div>
          </div>

          <button
            onClick={loadAdminData}
            title="Refresh Data"
            disabled={loading}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white transition disabled:opacity-50"
          >
            <span className={`material-symbols-outlined text-lg ${loading ? 'animate-spin' : ''}`}>sync</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-950/50 hover:bg-rose-900/70 text-rose-300 border border-rose-800/60 transition"
          >
            <span className="material-symbols-outlined text-base">logout</span>
            <span>Exit</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="p-3 bg-emerald-950 border border-emerald-700 text-emerald-300 rounded-xl text-sm flex items-center gap-2 shadow-lg animate-fade-in">
            <span className="material-symbols-outlined text-lg text-emerald-400">check_circle</span>
            {toastMessage}
          </div>
        )}

        {error && (
          <div className="p-4 bg-rose-950 border border-rose-800 text-rose-300 rounded-xl text-sm flex items-center gap-3">
            <span className="material-symbols-outlined text-xl text-rose-400">error</span>
            {error}
          </div>
        )}

        {/* Analytics Key Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition"></div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Users</span>
              <span className="material-symbols-outlined text-purple-400 text-xl">group</span>
            </div>
            <div className="text-3xl font-bold text-white font-heading">
              {analytics?.userCount ?? users.length}
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
              <span className="text-purple-400 font-semibold">{analytics?.studentCount ?? users.filter(u => u.role === 'user').length} Learners</span>
              <span>•</span>
              <span className="text-indigo-400 font-semibold">{analytics?.adminCount ?? users.filter(u => u.role === 'admin').length} Admins</span>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition"></div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Learning Paths</span>
              <span className="material-symbols-outlined text-emerald-400 text-xl">alt_route</span>
            </div>
            <div className="text-3xl font-bold text-white font-heading">
              {analytics?.pathCount ?? users.reduce((acc, u) => acc + (u.learningSummary?.totalPaths || 0), 0)}
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
              <span className="text-emerald-400 font-semibold">{analytics?.completedPathCount ?? 0} Completed</span>
              <span>•</span>
              <span className="text-slate-400">{analytics?.completionRate ?? 0}% Rate</span>
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition"></div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Courses Active</span>
              <span className="material-symbols-outlined text-amber-400 text-xl">menu_book</span>
            </div>
            <div className="text-3xl font-bold text-white font-heading">
              {courses.length}
            </div>
            <div className="text-xs text-amber-400/90 mt-1 font-medium">
              Curriculum database items
            </div>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition"></div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Hours Learned</span>
              <span className="material-symbols-outlined text-blue-400 text-xl">schedule</span>
            </div>
            <div className="text-3xl font-bold text-white font-heading">
              {users.reduce((acc, u) => acc + (u.learningSummary?.coursesCount?.totalHoursLearned || 0), 0)}h
            </div>
            <div className="text-xs text-blue-400/90 mt-1 font-medium">
              Logged by active learners
            </div>
          </div>
        </div>

        {/* Tab Navigation & Search Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-950/40 p-2 rounded-2xl border border-slate-800/60">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <span className="material-symbols-outlined text-base">manage_accounts</span>
              <span>Learners & Path Tracking ({users.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('courses')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'courses'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <span className="material-symbols-outlined text-base">library_books</span>
              <span>Course Catalog ({courses.length})</span>
            </button>
          </div>

          {activeTab === 'users' && (
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <span className="material-symbols-outlined absolute left-3 top-2.5 text-slate-500 text-sm">search</span>
                <input
                  type="text"
                  placeholder="Search user, career, path..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-purple-500 transition"
              >
                <option value="all">All Roles</option>
                <option value="user">Learners</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          )}
        </div>

        {/* Tab 1: Learners & Detailed Path Tracking Table */}
        {activeTab === 'users' && (
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span>Registered Users & Learning Progress</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-900 text-slate-400 border border-slate-800">
                    {filteredUsers.length} shown
                  </span>
                </h2>
                <p className="text-xs text-slate-400">Track target careers, courses studied, and milestone achievement rates for every user</p>
              </div>
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-400">
                <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-3"></div>
                <p className="text-xs">Loading user tracking records from database...</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <span className="material-symbols-outlined text-4xl text-slate-600 mb-2">person_off</span>
                <p className="text-sm font-semibold">No users matching filter criteria</p>
                <p className="text-xs text-slate-500 mt-1">Try changing your search keywords or role filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800 tracking-wider">
                    <tr>
                      <th className="py-3.5 px-4">User Details</th>
                      <th className="py-3.5 px-4">Target Career & Goal</th>
                      <th className="py-3.5 px-4">Active Learning Path</th>
                      <th className="py-3.5 px-4">Milestone Progress</th>
                      <th className="py-3.5 px-4">Courses Learned</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredUsers.map((user) => {
                      const activePath = user.learningSummary?.activePath;
                      const courseStats = user.learningSummary?.coursesCount;
                      const isSelf = currentUser._id === user._id;

                      return (
                        <tr key={user._id} className="hover:bg-slate-900/40 transition group">
                          {/* 1. User Info */}
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-700 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                                {user.name?.charAt(0).toUpperCase() || 'U'}
                              </div>
                              <div>
                                <div className="font-bold text-white text-sm flex items-center gap-1.5">
                                  <span>{user.name}</span>
                                  {user.role === 'admin' ? (
                                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800 font-semibold">
                                      Admin
                                    </span>
                                  ) : (
                                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-semibold">
                                      Student
                                    </span>
                                  )}
                                  {isSelf && (
                                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-medium">
                                      (You)
                                    </span>
                                  )}
                                </div>
                                <div className="text-slate-400 font-mono text-[11px]">{user.email}</div>
                                <div className="text-[10px] text-slate-500 mt-0.5">
                                  Joined: {new Date(user.createdAt).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* 2. Target Career & Goal */}
                          <td className="py-4 px-4 max-w-[200px]">
                            <div className="font-semibold text-slate-200 truncate">
                              {user.profile?.targetJob || 'Goal not set'}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate mt-0.5" title={user.profile?.goal}>
                              {user.profile?.goal || 'No goal statement'}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-medium capitalize">
                                {user.profile?.experienceLevel || 'Beginner'}
                              </span>
                              <span className="text-[10px] text-slate-500">
                                {user.profile?.weeklyHours || 10}h/wk
                              </span>
                            </div>
                          </td>

                          {/* 3. Active Learning Path */}
                          <td className="py-4 px-4 max-w-[220px]">
                            {activePath ? (
                              <div>
                                <div className="font-semibold text-purple-300 truncate text-xs" title={activePath.name}>
                                  {activePath.name}
                                </div>
                                <div className="flex items-center gap-2 mt-1.5">
                                  <div className="flex-1 bg-slate-800 h-2 rounded-full overflow-hidden">
                                    <div
                                      className="bg-gradient-to-r from-purple-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                                      style={{ width: `${Math.min(100, Math.max(5, activePath.progress || 0))}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-[11px] font-bold text-slate-200 font-mono">
                                    {activePath.progress || 0}%
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400 mt-1 capitalize flex items-center justify-between">
                                  <span>Type: {activePath.pathType?.replace('-', ' ')}</span>
                                  <span className="text-emerald-400 font-medium">
                                    {activePath.status === 'completed' ? 'Completed' : 'In Progress'}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-500 italic text-xs">No path generated yet</span>
                            )}
                          </td>

                          {/* 4. Milestone Progress */}
                          <td className="py-4 px-4">
                            {activePath && activePath.milestonesTotal > 0 ? (
                              <div>
                                <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                                  <span className="material-symbols-outlined text-emerald-400 text-sm">verified</span>
                                  <span>{activePath.milestonesAchieved} / {activePath.milestonesTotal} Milestones</span>
                                </div>
                                <div className="text-[11px] text-slate-400 mt-0.5">
                                  {activePath.milestonesAchieved === activePath.milestonesTotal ? (
                                    <span className="text-emerald-400 font-bold">100% Milestones Cleared 🎉</span>
                                  ) : (
                                    <span>Current: Milestone #{activePath.currentMilestone + 1}</span>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-500 text-xs">0 Milestones</span>
                            )}
                          </td>

                          {/* 5. Courses Learned */}
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <div className="px-2 py-1 rounded-lg bg-emerald-950/60 border border-emerald-800/80 text-emerald-300 font-semibold text-[11px]">
                                {courseStats?.completed || 0} Finished
                              </div>
                              <div className="px-2 py-1 rounded-lg bg-amber-950/60 border border-amber-800/80 text-amber-300 font-semibold text-[11px]">
                                {courseStats?.inProgress || 0} In Progress
                              </div>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1">
                              Time studied: <strong className="text-slate-300">{courseStats?.totalHoursLearned || 0} hrs</strong>
                            </div>
                          </td>

                          {/* 6. Actions */}
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setSelectedUser(user)}
                                className="px-2.5 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/30 text-xs font-semibold transition flex items-center gap-1 cursor-pointer"
                                title="View Full User Details & Milestones"
                              >
                                <span className="material-symbols-outlined text-sm">visibility</span>
                                <span>Inspect</span>
                              </button>

                              <button
                                onClick={() => setUserToDelete(user)}
                                disabled={isSelf}
                                className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
                                  isSelf
                                    ? 'bg-slate-800/40 text-slate-600 border border-slate-800 cursor-not-allowed'
                                    : 'bg-rose-950/40 hover:bg-rose-900/80 text-rose-300 border border-rose-800/60 cursor-pointer'
                                }`}
                                title={isSelf ? 'Cannot delete your own active account' : 'Delete user and all data'}
                              >
                                <span className="material-symbols-outlined text-sm">delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Course Catalog & Management */}
        {activeTab === 'courses' && (
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-white">Course Curriculum Catalog</h2>
                <p className="text-xs text-slate-400">Total available platform courses and skill modules</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.map((c) => (
                <div key={c._id || c.title} className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                        {c.level || 'General'}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">{c.durationHours || 10}h</span>
                    </div>
                    <h3 className="font-bold text-white text-sm mt-2">{c.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{c.description}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span className="text-emerald-400 font-semibold">{c.provider || 'LearnWise'}</span>
                    <span className="text-[11px]">{c.skillsCovered?.length || 0} Skills</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* MODAL 1: User Deep-Dive Detail Drawer / Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 bg-slate-950 border-b border-slate-800 flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-white font-bold text-xl flex items-center justify-center shadow-lg">
                  {selectedUser.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white font-heading">{selectedUser.name}</h2>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      selectedUser.role === 'admin' ? 'bg-purple-950 text-purple-300 border border-purple-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}>
                      {selectedUser.role?.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">{selectedUser.email}</p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Joined on {new Date(selectedUser.createdAt).toLocaleString()} • Last Active: {selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleString() : 'Recent'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs text-slate-300">
              {/* Profile Card & Career Target */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <div className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Target Job / Goal</div>
                  <div className="text-sm font-bold text-emerald-400">{selectedUser.profile?.targetJob || 'Not selected'}</div>
                  <p className="text-xs text-slate-400 italic">"{selectedUser.profile?.goal || 'No goal statement'}"</p>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <div className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Learning Preferences</div>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-200 font-semibold capitalize">
                      {selectedUser.profile?.experienceLevel} Level
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-200 font-semibold capitalize">
                      {selectedUser.profile?.learningStyle} Style
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-200 font-semibold">
                      {selectedUser.profile?.weeklyHours || 10} hrs/week
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 space-y-2">
                  <div className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">Activity Footprint</div>
                  <div className="grid grid-cols-2 gap-2 text-center pt-1">
                    <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                      <div className="text-lg font-bold text-purple-400">{selectedUser.learningSummary?.activityCount?.simulations || 0}</div>
                      <div className="text-[10px] text-slate-500">Simulations</div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                      <div className="text-lg font-bold text-amber-400">{selectedUser.learningSummary?.activityCount?.diagnoses || 0}</div>
                      <div className="text-[10px] text-slate-500">Diagnoses</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Learning Paths & Milestone Achievement Breakdown */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-purple-400 text-lg">alt_route</span>
                  <span>Learning Pathways & Milestone Checkpoints ({(selectedUser.learningSummary?.allPaths || []).length})</span>
                </h3>

                {(selectedUser.learningSummary?.allPaths || []).length === 0 ? (
                  <div className="p-6 rounded-2xl bg-slate-950/40 border border-slate-800 text-center text-slate-500">
                    No learning path recorded for this learner yet.
                  </div>
                ) : (
                  (selectedUser.learningSummary?.allPaths || []).map((path, idx) => (
                    <div key={path.id || idx} className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-white text-sm">{path.name}</h4>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800 uppercase">
                              {path.pathType?.replace('-', ' ')}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">Target: {path.targetJob} • Est. {path.estimatedTotalHours || 60} hours</p>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="text-xs font-bold text-emerald-400 font-mono">{path.progress}% Completed</span>
                            <div className="text-[10px] text-slate-500">{path.milestonesAchieved} of {path.milestonesTotal} Milestones Done</div>
                          </div>
                          <div className="w-16 bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-400 h-full rounded-full"
                              style={{ width: `${path.progress || 0}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>

                      {/* Milestones List */}
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Milestone Checkpoints:</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {(path.milestones || []).map((m, mIdx) => (
                            <div
                              key={mIdx}
                              className={`p-3 rounded-xl border flex items-start gap-2.5 transition ${
                                m.achieved
                                  ? 'bg-emerald-950/30 border-emerald-800/60 text-slate-200'
                                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
                              }`}
                            >
                              <span className={`material-symbols-outlined text-lg shrink-0 mt-0.5 ${
                                m.achieved ? 'text-emerald-400' : 'text-slate-600'
                              }`}>
                                {m.achieved ? 'check_circle' : 'radio_button_unchecked'}
                              </span>
                              <div className="min-w-0">
                                <div className={`font-semibold text-xs ${m.achieved ? 'text-emerald-300' : 'text-slate-300'}`}>
                                  {m.label}
                                </div>
                                <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{m.description}</div>
                                {m.achieved && m.achievedDate && (
                                  <div className="text-[10px] text-emerald-500 font-mono mt-1">
                                    Achieved: {new Date(m.achievedDate).toLocaleDateString()}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Courses in this path */}
                      {(path.courses || []).length > 0 && (
                        <div className="pt-2">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Curriculum Sequence:</div>
                          <div className="flex flex-wrap gap-2">
                            {path.courses.map((c, cIdx) => (
                              <span
                                key={cIdx}
                                className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium flex items-center gap-1.5 ${
                                  c.status === 'completed'
                                    ? 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
                                    : c.status === 'in-progress'
                                    ? 'bg-amber-950/40 border-amber-800 text-amber-300'
                                    : 'bg-slate-900 border-slate-800 text-slate-400'
                                }`}
                              >
                                <span>#{c.order || cIdx + 1} {c.courseId}</span>
                                <span className="text-[10px] uppercase font-bold opacity-80">({c.status})</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Course Learning Records */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-400 text-lg">school</span>
                  <span>Courses Studied & Progress Logs ({(selectedUser.learningSummary?.progressRecords || []).length})</span>
                </h3>

                {(selectedUser.learningSummary?.progressRecords || []).length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 text-center text-slate-500 text-xs">
                    No individual course study logs recorded yet.
                  </div>
                ) : (
                  <div className="bg-slate-950/70 border border-slate-800 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-3">Course Name</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3">Progress</th>
                          <th className="py-2.5 px-3">Score</th>
                          <th className="py-2.5 px-3">Time Spent</th>
                          <th className="py-2.5 px-3">Last Active</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {selectedUser.learningSummary?.progressRecords.map((rec) => (
                          <tr key={rec.id} className="hover:bg-slate-900/50">
                            <td className="py-2.5 px-3 font-semibold text-slate-200">{rec.courseId}</td>
                            <td className="py-2.5 px-3">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded capitalize ${
                                rec.status === 'completed' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                              }`}>
                                {rec.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-300">{rec.completionPercentage}%</td>
                            <td className="py-2.5 px-3 font-mono font-bold text-emerald-400">
                              {rec.assessmentScore ? `${rec.assessmentScore}/100` : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-slate-400">{rec.timeSpent || 0} hrs</td>
                            <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                              {rec.lastAccessed ? new Date(rec.lastAccessed).toLocaleDateString() : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-500">Database Record ID: <code className="font-mono text-slate-400">{selectedUser._id}</code></span>
              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: User Deletion Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border border-rose-800/80 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <div className="w-12 h-12 rounded-2xl bg-rose-950 border border-rose-800 flex items-center justify-center text-rose-300">
                <span className="material-symbols-outlined text-2xl">warning</span>
              </div>
              <div>
                <h3 className="font-bold text-lg text-white font-heading">Delete User Account?</h3>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-1">
              <div><strong>User:</strong> {userToDelete.name}</div>
              <div><strong>Email:</strong> <span className="font-mono text-slate-400">{userToDelete.email}</span></div>
              <div><strong>Role:</strong> <span className="capitalize">{userToDelete.role}</span></div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Deleting this user will permanently remove their profile, learning paths, milestone achievements, course logs, and diagnosis history from the database.
            </p>

            {deleteError && (
              <div className="p-3 rounded-xl bg-rose-950 border border-rose-800 text-rose-300 text-xs">
                {deleteError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                disabled={deleteLoading}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={deleteLoading}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {deleteLoading ? (
                  <>
                    <span className="animate-spin material-symbols-outlined text-sm">progress_activity</span>
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">delete_forever</span>
                    <span>Confirm Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

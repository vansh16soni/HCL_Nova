const BASE_URL = '/api/v1';

function getToken() {
  return localStorage.getItem('lw_token');
}

function setSession(token, user, profile, refreshToken) {
  if (token) localStorage.setItem('lw_token', token);
  if (refreshToken) localStorage.setItem('lw_refresh_token', refreshToken);
  if (user) localStorage.setItem('lw_user', JSON.stringify(user));
  if (profile) localStorage.setItem('lw_profile', JSON.stringify(profile));
}

function clearSession() {
  localStorage.removeItem('lw_token');
  localStorage.removeItem('lw_refresh_token');
  localStorage.removeItem('lw_user');
  localStorage.removeItem('lw_profile');
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(BASE_URL + path, {
    ...options,
    headers
  });

  let data;
  try {
    data = await response.json();
  } catch (e) {
    data = null;
  }

  if (!response.ok) {
    // If token expired, try to logout
    if (response.status === 401 && token) {
      clearSession();
      window.location.href = '/login';
    }
    const errorMsg = (data && data.error && data.error.message) || (data && data.message) || `Request failed: ${response.status}`;
    const err = new Error(errorMsg);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const API = {
  // Auth
  register: (email, password, name) => 
    request('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, name }) }),
  
  login: (email, password) => 
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  
  me: () => 
    request('/auth/me'),
  
  logout: async () => {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch (e) {
      // ignore
    }
    clearSession();
    window.location.href = '/';
  },

  isLoggedIn: () => !!getToken(),

  // Profile
  getProfile: () => 
    request('/profile'),
  
  updateProfile: (body) => 
    request('/profile', { method: 'PUT', body: JSON.stringify(body) }),
  
  completeOnboarding: (body) => 
    request('/profile/onboarding', { method: 'POST', body: JSON.stringify(body) }),

  deleteAccount: () => 
    request('/profile', { method: 'DELETE' }),

  getSkillGaps: () => 
    request('/profile/gaps'),

  getAssessedSkills: () => 
    request('/profile/skills'),

  // Onboarding conversational steps
  submitGoal: (goal) => 
    request('/onboarding/goal', { method: 'POST', body: JSON.stringify({ goal }) }),
  
  submitClarify: (answers) => 
    request('/onboarding/clarify', { method: 'POST', body: JSON.stringify(answers) }),
  
  submitOnboardingComplete: (body) => 
    request('/onboarding/complete', { method: 'POST', body: JSON.stringify(body) }),

  getAssessment: () => 
    request('/profile/assessment'),

  submitAssessment: (answers) => 
    request('/profile/assessment', { method: 'POST', body: JSON.stringify({ answers }) }),

  // Dashboard
  getDashboard: () => 
    request('/dashboard'),

  // Path
  generatePath: (targetJob, currentSkills) => 
    request('/path/generate', { method: 'POST', body: JSON.stringify({ targetJob, currentSkills }) }),
  
  getPaths: () => 
    request('/path'),

  getPath: (id) => 
    request(`/path/${id}`),

  adaptPath: (id, recentProgress) => 
    request(`/path/${id}/adjust`, { method: 'POST', body: JSON.stringify({ recentProgress }) }),
  
  getMultiplePaths: (targetJob, currentSkills) => 
    request('/path/multiple', { method: 'POST', body: JSON.stringify({ targetJob, currentSkills }) }),

  // Skill Graph
  getSkillGraph: () => 
    request('/skillgraph'),

  // Learning Doctor
  diagnose: (problem) => 
    request('/doctor/diagnose', { method: 'POST', body: JSON.stringify({ problem }) }),
  
  getDiagnoses: () => 
    request('/doctor/diagnose'), // maps to get past diagnoses

  trackMistake: (topic, mistakeType, description, correctApproach, category) => 
    request('/doctor/mistake/track', { 
      method: 'POST', 
      body: JSON.stringify({ topic, mistakeType, description, correctApproach, category }) 
    }),

  // Simulator
  runSimulation: (scenario) => 
    request('/simulator/scenario', { method: 'POST', body: JSON.stringify({ scenario }) }),

  // Radar
  getTrends: () => 
    request('/radar/trends'),
  
  getEmergingSkills: () => 
    request('/radar/emerging'),

  // Skip Skills
  getDontLearn: () => 
    request('/dontlearn/recommendations'),

  // Admin APIs
  getAdminUsers: () => 
    request('/admin/users'),

  getAdminUserDetail: (id) => 
    request(`/admin/users/${id}`),

  deleteAdminUser: (id) => 
    request(`/admin/users/${id}`, { method: 'DELETE' }),

  updateAdminUserRole: (id, role) => 
    request(`/admin/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),

  getAdminAnalytics: () => 
    request('/admin/analytics'),

  getAdminCourses: () => 
    request('/admin/courses'),

  addAdminCourse: (course) => 
    request('/admin/courses', { method: 'POST', body: JSON.stringify(course) }),

  deleteAdminCourse: (id) => 
    request(`/admin/courses/${id}`, { method: 'DELETE' }),

  setSession,
  clearSession,
  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem('lw_user') || 'null');
    } catch (e) {
      return null;
    }
  },
  getProfileData: () => {
    try {
      return JSON.parse(localStorage.getItem('lw_profile') || 'null');
    } catch (e) {
      return null;
    }
  }
};

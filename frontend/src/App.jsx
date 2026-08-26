import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import LearningPathPage from './pages/LearningPathPage';
import SkillGraphPage from './pages/SkillGraphPage';
import SimulatorPage from './pages/SimulatorPage';
import LearningDoctorPage from './pages/LearningDoctorPage';
import SkillRadarPage from './pages/SkillRadarPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  useEffect(() => {
    const isDark = localStorage.getItem('lw_theme') === 'dark' ||
      (!('lw_theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Authenticated Onboarding (Outside sidebar) */}
        <Route path="/onboarding" element={<OnboardingPage />} />

        {/* Authenticated Dashboard Pages (With sidebar Layout) */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/learning-path" element={<LearningPathPage />} />
          <Route path="/skill-graph" element={<SkillGraphPage />} />
          <Route path="/simulator" element={<SimulatorPage />} />
          <Route path="/learning-doctor" element={<LearningDoctorPage />} />
          <Route path="/skill-radar" element={<SkillRadarPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

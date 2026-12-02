import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import TodayTasksPage from './pages/TodayTasksPage';
import CalendarPage from './pages/CalendarPage';
import MonthlyTrackerPage from './pages/MonthlyTrackerPage';
import StatisticsPage from './pages/StatisticsPage';
import SleepPage from './pages/SleepPage';
import MoodPage from './pages/MoodPage';
import SettingsPage from './pages/SettingsPage';
import Sidebar from './components/Sidebar';
import TaskModal from './components/TaskModal';
import Toast from './components/Toast';

function DashboardLayout() {
  const { user, initializing } = useAuth();
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (initializing) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading your workspace...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  function handleOpenAddTask() {
    setEditingTask(null);
    setTaskModalOpen(true);
  }

  function handleOpenEditTask(task) {
    setEditingTask(task);
    setTaskModalOpen(true);
  }

  return (
    <div className="dashboard-shell">
      <header className="mobile-topbar">
        <button
          type="button"
          className="icon-btn"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
        >
          ☰
        </button>
        <strong>Daily Progress Tracker</strong>
        <button type="button" className="btn btn--primary btn--sm" onClick={handleOpenAddTask}>
          + Task
        </button>
      </header>

      <Sidebar
        onOpenAddTask={handleOpenAddTask}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <main className="dashboard-main">
        <Routes>
          <Route
            index
            element={
              <TodayTasksPage
                onOpenAddTask={handleOpenAddTask}
                onOpenEditTask={handleOpenEditTask}
              />
            }
          />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="monthly" element={<MonthlyTrackerPage />} />
          <Route path="stats" element={<StatisticsPage />} />
          <Route path="sleep" element={<SleepPage />} />
          <Route path="mood" element={<MoodPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>

      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        initialTask={editingTask}
      />
    </div>
  );
}

function PublicLanding() {
  const { user, initializing } = useAuth();
  if (initializing) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Connecting...</p>
      </div>
    );
  }
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return <LandingPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicLanding />} />
          <Route path="/dashboard/*" element={<DashboardLayout />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toast />
      </BrowserRouter>
    </AuthProvider>
  );
}

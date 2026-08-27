import React, { useState, useEffect } from 'react';
import { Login } from '../features/auth/Login';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from '../layout/MainLayout';
import Dashboard from '../pages/Dashboard';
import Timetable from '../pages/Timetable';
import Tasks from '../pages/Tasks';
import Calendar from '../pages/Calendar';
import Pomodoro from '../pages/Pomodoro';
import Statistics from '../pages/Statistics';
import Notes from '../pages/Notes';
import FocusMode from '../pages/FocusMode';
import Settings from '../pages/Settings';
import '../styles/App.css';

export const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    window.focusDesk.auth.check()
      .then(setIsAuthenticated)
      .catch(() => setIsAuthenticated(false));
  }, []);

  if (isAuthenticated === null) {
    return <div className="app-loading" aria-label="Loading FocusDesk" />;
  }

  if (!isAuthenticated) {
    return <Login onSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/timetable" element={<Timetable />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/pomodoro" element={<Pomodoro />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/focus-mode" element={<FocusMode />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
};
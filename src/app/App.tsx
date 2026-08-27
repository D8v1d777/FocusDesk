import React, { useState, useEffect } from 'react';
import { Login } from '../features/auth/Login';
import '../styles/App.css';

export const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is already authenticated (if there is a token or session)
    // This depends on the actual implementation of the electron backend
  }, []);

  if (!isAuthenticated) {
    return <Login onSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="app-container fd-glass">
      <header className="app-header">
        <div className="logo-icon-small"></div>
        <h1>FocusDesk Dashboard</h1>
        <button className="fd-button logout-button" onClick={() => setIsAuthenticated(false)}>Logout</button>
      </header>
      
      <main className="app-main">
        <div className="dashboard-placeholder">
          <h2>Welcome to FocusDesk</h2>
          <p>Your premium productivity workspace.</p>
        </div>
      </main>
    </div>
  );
};

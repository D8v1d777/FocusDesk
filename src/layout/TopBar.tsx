import React from 'react';
import { Bell, Search, Plus, CircleUser } from 'lucide-react';

const TopBar: React.FC = () => {
  return (
    <header className="top-bar fd-glass">
      <div className="top-bar-content">
        {/* Page Title */}
        <div className="top-bar-title">
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Your productivity overview</p>
        </div>

        {/* Spacer */}
        <div className="top-bar-spacer" />

        {/* Actions */}
        <div className="top-bar-actions">
          <button className="action-btn" title="Search">
            <Search className="action-icon" />
          </button>
          <button className="action-btn" title="Notifications">
            <Bell className="action-icon" />
          </button>
          <button className="action-btn" title="Quick Add">
            <Plus className="action-icon" />
          </button>
          <button className="action-btn profile-btn" title="Profile">
            <CircleUser className="action-icon" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
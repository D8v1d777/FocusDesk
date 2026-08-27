import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  ListTodo,
  Timer,
  BarChart2,
  NotebookText,
  Zap,
  Settings
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/' },
    { name: 'Timetable', icon: Calendar, href: '/timetable' },
    { name: 'Tasks', icon: ListTodo, href: '/tasks' },
    { name: 'Calendar', icon: Calendar, href: '/calendar' },
    { name: 'Pomodoro', icon: Timer, href: '/pomodoro' },
    { name: 'Statistics', icon: BarChart2, href: '/statistics' },
    { name: 'Notes / Journal', icon: NotebookText, href: '/notes' },
    { name: 'Focus Mode', icon: Zap, href: '/focus-mode' },
    { name: 'Settings', icon: Settings, href: '/settings' }
  ];

  return (
    <aside className="sidebar fd-glass">
      <div className="sidebar-content">
        {/* Logo/Brand */}
        <div className="sidebar-brand">
          <div className="brand-icon"></div>
          <span className="brand-text">FocusDesk</span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.href}
              end={item.href === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <item.icon className="nav-icon" />
              <span className="nav-text">{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Spacer */}
        <div className="sidebar-spacer" />

        {/* Bottom section - Theme switcher and profile */}
        <div className="sidebar-bottom">
          <div className="theme-switcher">
            {/* Theme switcher will go here */}
          </div>
          <div className="profile-section">
            {/* Profile section will go here */}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
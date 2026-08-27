import React, { useEffect, useState } from 'react';
import { BarChart3, CalendarDays, CheckCircle2, Clock3, Flame, Timer } from 'lucide-react';
import type { DashboardSummary } from '../types/electron';

const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  useEffect(() => { void window.focusDesk.dashboard.summary().then(setSummary); }, []);
  const completion = summary && summary.tasksToday ? Math.round((summary.completedToday / summary.tasksToday) * 100) : 0;
  const maxDay = Math.max(1, ...(summary?.weeklyCompleted.map(day => day.count) ?? [1]));
  return <section className="dashboard">
    <div className="dashboard-header"><div><p className="eyebrow">Overview</p><h2>Good morning</h2></div><div className="date">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div></div>
    {!summary ? <div className="dashboard-loading">Loading your workspace...</div> : <>
      <div className="dashboard-grid">
        <article className="dashboard-card primary-card"><div className="card-header"><h3>Today’s progress</h3><CheckCircle2 className="card-icon" /></div><div className="metric-value">{completion}%</div><p className="metric-label">{summary.completedToday} of {summary.tasksToday} tasks complete</p><div className="metric-track"><span style={{ transform: `scaleX(${completion / 100})` }} /></div></article>
        <article className="dashboard-card"><div className="card-header"><h3>Focus time</h3><Clock3 className="card-icon" /></div><div className="metric-value">{summary.focusMinutesToday}<small>m</small></div><p className="metric-label">across {summary.pomodorosToday} work sessions</p></article>
        <article className="dashboard-card"><div className="card-header"><h3>Streak</h3><Flame className="card-icon" /></div><div className="metric-value">{summary.currentStreak}</div><p className="metric-label">consecutive days</p></article>
      </div>
      <div className="dashboard-insights"><article className="chart-card"><div className="section-heading"><div><p className="eyebrow">Last 7 days</p><h3>Task rhythm</h3></div><BarChart3 size={18} /></div><div className="activity-bars">{summary.weeklyCompleted.map(day => <div className="activity-day" key={day.date}><div className="activity-bar"><span style={{ height: `${(day.count / maxDay) * 100}%` }} /></div><small>{day.label}</small><b>{day.count}</b></div>)}</div></article><article className="chart-card"><div className="section-heading"><div><p className="eyebrow">Coming up</p><h3>Next events</h3></div><CalendarDays size={18} /></div>{summary.upcomingEvents.length === 0 ? <p className="chart-empty">No upcoming events.</p> : <div className="upcoming-list">{summary.upcomingEvents.map(event => <div className="upcoming-item" key={event.id}><span>{event.startTime.slice(11, 16)}</span><strong>{event.title}</strong></div>)}</div>}</article></div>
      <div className="dashboard-bottom"><article className="dashboard-card dashboard-note"><Timer size={18} /><div><h3>Keep the next interval simple</h3><p>Choose one task, start a Pomodoro, and let the record build itself.</p></div></article></div>
    </>}
  </section>;
};
export default Dashboard;

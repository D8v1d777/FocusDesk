import React, { useEffect, useState } from 'react';
import { BarChart3, CheckCircle2, Clock3, Flame } from 'lucide-react';
import type { DashboardSummary } from '../types/electron';

const Statistics: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  useEffect(() => { void window.focusDesk.dashboard.summary().then(setSummary); }, []);
  const total = summary?.weeklyCompleted.reduce((sum, day) => sum + day.count, 0) ?? 0;
  const best = summary?.weeklyCompleted.reduce((winner, day) => day.count > winner.count ? day : winner, { label: 'None', count: 0, date: '' });
  return <section className="statistics-page"><header className="page-header"><div><p className="eyebrow">Your patterns</p><h1>Statistics</h1><p className="page-description">A measured view of the work you have completed.</p></div></header>{!summary ? <div className="dashboard-loading">Calculating your patterns...</div> : <><div className="stats-cards"><article><CheckCircle2 size={18} /><span>Tasks this week</span><strong>{total}</strong></article><article><Clock3 size={18} /><span>Focus today</span><strong>{summary.focusMinutesToday}m</strong></article><article><Flame size={18} /><span>Current streak</span><strong>{summary.currentStreak}d</strong></article></div><article className="stats-panel"><div className="section-heading"><div><p className="eyebrow">Weekly activity</p><h2>Completed tasks</h2></div><BarChart3 size={18} /></div><div className="stats-bars">{summary.weeklyCompleted.map(day => <div className="stats-day" key={day.date}><strong>{day.count}</strong><div><span style={{ height: `${Math.max(4, (day.count / Math.max(1, best?.count ?? 1)) * 100)}%` }} /></div><small>{day.label}</small></div>)}</div><p className="stats-caption">Best day: <strong>{best?.label ?? 'None'}</strong> with {best?.count ?? 0} completed tasks.</p></article></>}</section>;
};
export default Statistics;

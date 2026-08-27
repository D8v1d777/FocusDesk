import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import type { TaskSummary } from '../types/electron';

type TimerMode = 'work' | 'short_break' | 'long_break';
interface TimerState { mode: TimerMode; duration: number; startedAt: string | null; elapsed: number; running: boolean; taskId: number | null; }
const defaults: Record<TimerMode, number> = { work: 25 * 60, short_break: 5 * 60, long_break: 15 * 60 };
const storageKey = 'focusdesk.pomodoro';

const Pomodoro: React.FC = () => {
  const [timer, setTimer] = useState<TimerState>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as TimerState | null;
      return saved?.mode && typeof saved.duration === 'number' ? saved : { mode: 'work', duration: defaults.work, startedAt: null, elapsed: 0, running: false, taskId: null };
    } catch { return { mode: 'work', duration: defaults.work, startedAt: null, elapsed: 0, running: false, taskId: null }; }
  });
  const [tasks, setTasks] = useState<TaskSummary[]>([]);
  const [history, setHistory] = useState<{ id: number; duration: number; type: TimerMode }[]>([]);

  useEffect(() => { void window.focusDesk.tasks.list().then(setTasks); void window.focusDesk.pomodoro.history().then(setHistory); }, []);
  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify(timer)); }, [timer]);
  useEffect(() => {
    if (!timer.running || !timer.startedAt) return;
    const interval = window.setInterval(() => setTimer(current => {
      const now = Date.now();
      const delta = Math.max(0, Math.floor((now - new Date(current.startedAt ?? now).getTime()) / 1000));
      return { ...current, elapsed: current.elapsed + delta, startedAt: new Date(now).toISOString() };
    }), 1000);
    return () => window.clearInterval(interval);
  }, [timer.running, timer.startedAt]);

  const remaining = Math.max(0, timer.duration - timer.elapsed);
  const minutes = Math.floor(remaining / 60).toString().padStart(2, '0');
  const seconds = (remaining % 60).toString().padStart(2, '0');
  const progress = Math.min(100, (timer.elapsed / timer.duration) * 100);

  const setMode = (mode: TimerMode) => setTimer({ mode, duration: defaults[mode], startedAt: null, elapsed: 0, running: false, taskId: timer.taskId });
  const toggle = () => setTimer(current => {
    if (current.running && current.startedAt) {
      return { ...current, running: false, startedAt: null, elapsed: current.elapsed + Math.max(0, Math.floor((Date.now() - new Date(current.startedAt).getTime()) / 1000)) };
    }
    return { ...current, running: true, startedAt: new Date().toISOString() };
  });
  const reset = () => setTimer(current => ({ ...current, startedAt: null, elapsed: 0, running: false }));
  const finish = async () => {
    if (timer.elapsed > 0 && timer.startedAt) {
      await window.focusDesk.pomodoro.finish({ taskId: timer.taskId, startTime: timer.startedAt, duration: timer.elapsed, type: timer.mode });
      setHistory(await window.focusDesk.pomodoro.history());
    }
    reset();
  };

  useEffect(() => { if (remaining === 0 && timer.running) void finish(); }, [remaining, timer.running]);

  return <section className="pomodoro-page">
    <header className="page-header"><div><p className="eyebrow">Focus studio</p><h1>Pomodoro</h1><p className="page-description">Work in a clear interval, then take a real break.</p></div></header>
    <div className="pomodoro-layout">
      <div className="pomodoro-card">
        <div className="mode-tabs">{(['work', 'short_break', 'long_break'] as TimerMode[]).map(mode => <button className={timer.mode === mode ? 'selected' : ''} key={mode} onClick={() => setMode(mode)}>{mode === 'work' ? 'Focus' : mode === 'short_break' ? 'Short break' : 'Long break'}</button>)}</div>
        <div className="timer-ring" style={{ '--progress': `${progress * 3.6}deg` } as React.CSSProperties}><div><span>{minutes}:{seconds}</span><small>{timer.mode === 'work' ? 'Focus interval' : 'Recovery interval'}</small></div></div>
        <div className="timer-controls"><button title="Reset timer" onClick={reset}><RotateCcw size={18} /></button><button className="timer-main-action" title={timer.running ? 'Pause timer' : 'Start timer'} onClick={toggle}>{timer.running ? <Pause size={22} /> : <Play size={22} />}</button><button title="Finish interval" onClick={() => void finish()}><SkipForward size={18} /></button></div>
        <label className="task-link">Link to task<select value={timer.taskId ?? ''} onChange={event => setTimer({ ...timer, taskId: event.target.value ? Number(event.target.value) : null })}><option value="">No linked task</option>{tasks.map(task => <option value={task.id} key={task.id}>{task.title}</option>)}</select></label>
      </div>
      <aside className="session-history"><div className="history-heading"><h2>Recent sessions</h2><span>{history.length}</span></div>{history.length === 0 ? <p className="history-empty">Completed intervals will appear here.</p> : history.map(session => <div className="history-row" key={session.id}><span>{session.type === 'work' ? 'Focus' : 'Break'}</span><strong>{Math.round(session.duration / 60)} min</strong></div>)}</aside>
    </div>
  </section>;
};
export default Pomodoro;

import React, { FormEvent, useEffect, useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import type { TaskInput, TaskSummary } from '../types/electron';

const emptyTask: TaskInput = { title: '', priority: 'medium', frequency: 'once', weekdays: 62, interval: 1, endDate: '' };
const weekDays = [['M', 1], ['T', 2], ['W', 4], ['T', 8], ['F', 16], ['S', 32], ['S', 64]] as const;

const Tasks: React.FC = () => {
  const [tasks, setTasks] = useState<TaskSummary[]>([]);
  const [draft, setDraft] = useState<TaskInput>(emptyTask);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState('');

  const refresh = async () => setTasks(await window.focusDesk.tasks.list());
  useEffect(() => { void refresh(); }, []);

  const saveTask = async (event: FormEvent) => {
    event.preventDefault();
    try {
      setError('');
      await window.focusDesk.tasks.create(draft);
      await refresh();
      setDraft(emptyTask);
      setIsAdding(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create task');
    }
  };

  const toggleDay = (day: number) => setDraft(current => ({ ...current, weekdays: current.weekdays & day ? current.weekdays - day : current.weekdays + day }));

  return (
    <section className="tasks-page">
      <header className="page-header">
        <div><p className="eyebrow">Today</p><h1>My tasks</h1><p className="page-description">A short list of work worth finishing.</p></div>
        <button className="primary-action" onClick={() => { setError(''); setIsAdding(true); }}><Plus size={17} /> New task</button>
      </header>
      <div className="tasks-toolbar"><strong>{tasks.filter(task => task.completedToday).length} of {tasks.length} complete</strong><span>Keep the list small and useful.</span></div>
      <div className="task-list">
        {tasks.length === 0 && <div className="task-empty"><Check size={20} /><strong>No tasks yet</strong><span>Add your first task to start the day.</span></div>}
        {tasks.map(task => <article className={`task-row ${task.completedToday ? 'is-complete' : ''}`} key={task.id}>
          <button className="task-check" title={task.completedToday ? 'Mark incomplete' : 'Mark complete'} onClick={() => void window.focusDesk.tasks.toggleToday(task.id, !task.completedToday).then(refresh)}><Check size={16} /></button>
          <div className="task-copy"><strong>{task.title}</strong><span>{task.frequency === 'once' ? 'Today' : task.frequency === 'daily' ? 'Every day' : 'Weekly'} · {task.priority} priority</span></div>
                    <div className="task-copy"><strong>{task.title}</strong><span>{task.frequency === 'once' ? 'Today' : task.frequency === 'daily' ? 'Every day' : 'Weekly'} · {task.priority} priority</span></div>
                    {task.streak > 0 && <span className="task-streak">{task.streak} day streak</span>}
          <button className="task-delete" title="Delete task" onClick={() => { if (window.confirm('Delete this task?')) void window.focusDesk.tasks.remove(task.id).then(refresh); }}><Trash2 size={16} /></button>
        </article>)}
      </div>
      {isAdding && <div className="modal-backdrop"><form className="schedule-modal task-modal" onSubmit={saveTask}>
        <div className="modal-heading"><div><p className="eyebrow">Task setup</p><h2>New task</h2></div><button type="button" className="icon-button" title="Close" onClick={() => setIsAdding(false)}><X size={18} /></button></div>
        <label>Task title<input autoFocus value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} placeholder="Write project brief" /></label>
        <div className="task-options"><label>Priority<select value={draft.priority} onChange={event => setDraft({ ...draft, priority: event.target.value as TaskInput['priority'] })}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label><label>Repeats<select value={draft.frequency} onChange={event => setDraft({ ...draft, frequency: event.target.value as TaskInput['frequency'] })}><option value="once">Once</option><option value="daily">Daily</option><option value="weekly">Weekly</option></select></label></div>
        {draft.frequency !== 'once' && <div className="task-options"><label>Every<input type="number" min="1" max="52" value={draft.interval} onChange={event => setDraft({ ...draft, interval: Number(event.target.value) })} /></label><label>Ends on<input type="date" value={draft.endDate} onChange={event => setDraft({ ...draft, endDate: event.target.value })} /></label></div>}
        {draft.frequency === 'weekly' && <fieldset><legend>On these days</legend><div className="day-picker">{weekDays.map(([label, day]) => <button type="button" className={draft.weekdays & day ? 'selected' : ''} key={day} onClick={() => toggleDay(day)}>{label}</button>)}</div></fieldset>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-action modal-submit" type="submit">Create task</button>
      </form></div>}
    </section>
  );
};

export default Tasks;

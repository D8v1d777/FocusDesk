import React, { FormEvent, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { CalendarEvent, CalendarEventInput } from '../types/electron';

const blank: CalendarEventInput = { title: '', description: '', startTime: '', endTime: '', allDay: false, reminderMinutes: 10 };
const pad = (value: number) => value.toString().padStart(2, '0');
const keyFor = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const dateTimeFor = (date: Date, hour = '09:00') => `${keyFor(date)}T${hour}`;

const Calendar: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [month, setMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [draft, setDraft] = useState<CalendarEventInput>(blank);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');

  const refresh = async () => setEvents(await window.focusDesk.calendar.list());
  useEffect(() => { void refresh(); }, []);

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const start = new Date(first);
    start.setDate(1 - ((first.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, index) => { const date = new Date(start); date.setDate(start.getDate() + index); return date; });
  }, [month]);

  const openCreate = (date = selectedDate) => {
    setEditingId(null); setError('');
    setDraft({ ...blank, startTime: dateTimeFor(date), endTime: dateTimeFor(date, '10:00') });
    setIsOpen(true);
  };
  const openEdit = (event: CalendarEvent) => { setEditingId(event.id); setError(''); setDraft(event); setIsOpen(true); };
  const save = async (formEvent: FormEvent) => {
    formEvent.preventDefault();
    try {
      setError('');
      if (editingId === null) await window.focusDesk.calendar.create(draft);
      else await window.focusDesk.calendar.update({ ...draft, id: editingId });
      await refresh(); setIsOpen(false);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save event'); }
  };
  const remove = async (id: number) => { if (window.confirm('Delete this event?')) { await window.focusDesk.calendar.remove(id); await refresh(); } };
  const selectedKey = keyFor(selectedDate);
  const selectedEvents = events.filter(event => event.startTime.slice(0, 10) === selectedKey);

  return <section className="calendar-page">
    <header className="page-header"><div><p className="eyebrow">Planning workspace</p><h1>Calendar</h1><p className="page-description">Keep appointments and focus blocks in one clear view.</p></div><button className="primary-action" onClick={() => openCreate()}><Plus size={17} /> New event</button></header>
    <div className="calendar-toolbar"><button className="icon-button" title="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={18} /></button><strong>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</strong><button className="icon-button" title="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={18} /></button><button className="today-button" onClick={() => { const now = new Date(); setMonth(now); setSelectedDate(now); }}>Today</button></div>
    <div className="calendar-layout"><div className="calendar-board"><div className="weekday-row">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => <span key={day}>{day}</span>)}</div><div className="month-grid">{cells.map(date => { const dateEvents = events.filter(event => event.startTime.slice(0, 10) === keyFor(date)); const outside = date.getMonth() !== month.getMonth(); return <button className={`calendar-day ${outside ? 'outside' : ''} ${keyFor(date) === selectedKey ? 'selected' : ''}`} key={keyFor(date)} onClick={() => setSelectedDate(date)} onDoubleClick={() => openCreate(date)}><strong>{date.getDate()}</strong>{dateEvents.slice(0, 3).map(event => <span className="calendar-event" key={event.id}>{event.title}</span>)}{dateEvents.length > 3 && <small>+{dateEvents.length - 3} more</small>}</button>; })}</div></div><aside className="day-agenda"><div className="agenda-heading"><div><p className="eyebrow">Selected day</p><h2>{selectedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</h2></div><button className="icon-button" title="Add event" onClick={() => openCreate()}><Plus size={18} /></button></div>{selectedEvents.length === 0 ? <p className="agenda-empty">No events scheduled.</p> : selectedEvents.map(event => <article className="agenda-event" key={event.id}><div><strong>{event.title}</strong><span>{event.allDay ? 'All day' : `${event.startTime.slice(11, 16)} - ${event.endTime.slice(11, 16)}`}</span></div><div><button className="icon-button" title="Edit event" onClick={() => openEdit(event)}><Pencil size={14} /></button><button className="icon-button" title="Delete event" onClick={() => void remove(event.id)}><Trash2 size={14} /></button></div></article>)}</aside></div>
    {isOpen && <div className="modal-backdrop"><form className="schedule-modal" onSubmit={save}><div className="modal-heading"><div><p className="eyebrow">Calendar event</p><h2>{editingId === null ? 'New event' : 'Edit event'}</h2></div><button type="button" className="icon-button" title="Close" onClick={() => setIsOpen(false)}><X size={18} /></button></div><label>Title<input autoFocus value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} placeholder="Team check-in" /></label><label>Description<input value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} placeholder="Optional details" /></label><div className="time-fields"><label>Starts<input type="datetime-local" value={draft.startTime} onChange={event => setDraft({ ...draft, startTime: event.target.value })} /></label><label>Ends<input type="datetime-local" value={draft.endTime} onChange={event => setDraft({ ...draft, endTime: event.target.value })} /></label></div><div className="time-fields"><label>Reminder<select value={draft.reminderMinutes} onChange={event => setDraft({ ...draft, reminderMinutes: Number(event.target.value) })}><option value="0">At start</option><option value="5">5 minutes before</option><option value="10">10 minutes before</option><option value="30">30 minutes before</option></select></label><label className="checkbox-label"><input type="checkbox" checked={draft.allDay} onChange={event => setDraft({ ...draft, allDay: event.target.checked })} /> All-day event</label></div>{error && <p className="form-error" role="alert">{error}</p>}<button className="primary-action modal-submit" type="submit">{editingId === null ? 'Create event' : 'Save changes'}</button></form></div>}
  </section>;
};
export default Calendar;

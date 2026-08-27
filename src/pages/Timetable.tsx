import React, { FormEvent, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import type { TimetableSlot, TimetableSlotInput } from '../types/electron';

const days = [
  ['Mon', 1], ['Tue', 2], ['Wed', 4], ['Thu', 8],
  ['Fri', 16], ['Sat', 32], ['Sun', 64],
] as const;

const emptyForm: TimetableSlotInput = {
  title: '', startTime: '09:00', endTime: '10:00', weekdays: 1, color: '#111111',
};

const Timetable: React.FC = () => {
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [form, setForm] = useState<TimetableSlotInput>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [error, setError] = useState('');

  const loadSlots = async () => setSlots(await window.focusDesk.timetable.list());

  useEffect(() => { void loadSlots(); }, []);

  const toggleDay = (day: number) => {
    setForm(current => ({ ...current, weekdays: current.weekdays & day ? current.weekdays - day : current.weekdays + day }));
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setIsFormOpen(true);
  };

  const openEdit = (slot: TimetableSlot) => {
    setEditingId(slot.id);
    setForm({ title: slot.title, startTime: slot.startTime, endTime: slot.endTime, weekdays: slot.weekdays, color: slot.color });
    setError('');
    setIsFormOpen(true);
  };

  const saveSlot = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      if (editingId === null) await window.focusDesk.timetable.create(form);
      else await window.focusDesk.timetable.update({ ...form, id: editingId });
      await loadSlots();
      setIsFormOpen(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this block');
    }
  };

  const removeSlot = async (id: number) => {
    if (!window.confirm('Delete this timetable block?')) return;
    await window.focusDesk.timetable.remove(id);
    await loadSlots();
  };

  return (
    <section className="timetable-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Planning workspace</p>
          <h1>Timetable</h1>
          <p className="page-description">Shape your week into blocks that are easy to keep.</p>
        </div>
        <button className="primary-action" onClick={openCreate}><Plus size={17} /> Add block</button>
      </header>

      <div className="timetable-toolbar">
        <strong>Weekly view</strong>
        <span>{slots.length} {slots.length === 1 ? 'block' : 'blocks'} scheduled</span>
      </div>

      <div className="timetable-board">
        {days.map(([label, day]) => {
          const daySlots = slots.filter(slot => slot.weekdays & day).sort((a, b) => a.startTime.localeCompare(b.startTime));
          return (
            <div className="day-column" key={label}>
              <div className="day-heading"><span>{label}</span><small>{daySlots.length}</small></div>
              <div className="day-slots">
                {daySlots.length === 0 && <p className="day-empty">Open</p>}
                {daySlots.map(slot => (
                  <article className="schedule-block" key={slot.id} style={{ borderLeftColor: slot.color }}>
                    <div className="schedule-time">{slot.startTime} - {slot.endTime}</div>
                    <strong>{slot.title}</strong>
                    <div className="schedule-actions">
                      <button title="Edit block" onClick={() => openEdit(slot)}><Pencil size={13} /></button>
                      <button title="Delete block" onClick={() => void removeSlot(slot.id)}><Trash2 size={13} /></button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {isFormOpen && <div className="modal-backdrop" role="presentation">
        <form className="schedule-modal" onSubmit={saveSlot}>
          <div className="modal-heading"><div><p className="eyebrow">Weekly block</p><h2>{editingId === null ? 'Add a block' : 'Edit block'}</h2></div><button type="button" className="icon-button" title="Close" onClick={() => setIsFormOpen(false)}><X size={18} /></button></div>
          <label>Title<input autoFocus value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} placeholder="Deep work" /></label>
          <div className="time-fields"><label>Starts<input type="time" value={form.startTime} onChange={event => setForm({ ...form, startTime: event.target.value })} /></label><label>Ends<input type="time" value={form.endTime} onChange={event => setForm({ ...form, endTime: event.target.value })} /></label></div>
          <fieldset><legend>Repeats on</legend><div className="day-picker">{days.map(([label, day]) => <button type="button" className={form.weekdays & day ? 'selected' : ''} key={label} onClick={() => toggleDay(day)}>{label}</button>)}</div></fieldset>
          <label>Category color<input className="color-input" type="color" value={form.color} onChange={event => setForm({ ...form, color: event.target.value })} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-action modal-submit" type="submit">{editingId === null ? 'Create block' : 'Save changes'}</button>
        </form>
      </div>}
    </section>
  );
};

export default Timetable;

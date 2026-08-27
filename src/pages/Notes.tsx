import React, { useEffect, useState } from 'react';
import { FileText, Pin, Plus, Search, Trash2 } from 'lucide-react';
import type { Note, NoteInput } from '../types/electron';

const today = () => new Date().toISOString().slice(0, 10);
const blank: NoteInput = { title: '', content: '', date: today(), pinned: false };

const Notes: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selected, setSelected] = useState<Note | null>(null);
  const [draft, setDraft] = useState<NoteInput>(blank);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const refresh = async () => setNotes(await window.focusDesk.notes.list(search));
  useEffect(() => { void refresh(); }, [search]);
  const select = (note: Note) => { setSelected(note); setDraft({ title: note.title, content: note.content, date: note.date, pinned: note.pinned }); setMessage(''); };
  const newNote = () => { setSelected(null); setDraft({ ...blank, date: today() }); setMessage(''); };
  const save = async () => { try { const note = await window.focusDesk.notes.save({ ...draft, ...(selected ? { id: selected.id } : {}) }); await refresh(); setSelected(note); setDraft({ title: note.title, content: note.content, date: note.date, pinned: note.pinned }); setMessage('Saved'); } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Could not save note'); } };
  const remove = async () => { if (selected && window.confirm('Delete this note?')) { await window.focusDesk.notes.remove(selected.id); setSelected(null); setDraft(blank); await refresh(); } };
  const pin = async () => { if (selected) { await window.focusDesk.notes.togglePin(selected.id, !selected.pinned); const updated = { ...selected, pinned: !selected.pinned }; setSelected(updated); setDraft({ ...draft, pinned: updated.pinned }); await refresh(); } };
  return <section className="notes-page"><header className="page-header"><div><p className="eyebrow">Writing space</p><h1>Notes & journal</h1><p className="page-description">Capture a thought, attach it to a day, and find it later.</p></div><button className="primary-action" onClick={newNote}><Plus size={17} /> New note</button></header><div className="notes-layout"><aside className="notes-list"><div className="notes-search"><Search size={15} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search notes" /></div>{notes.length === 0 ? <p className="notes-empty">No notes found.</p> : notes.map(note => <button className={`note-list-item ${selected?.id === note.id ? 'selected' : ''}`} key={note.id} onClick={() => select(note)}><FileText size={15} /><span><strong>{note.title}</strong><small>{note.date || 'Undated'}</small></span>{note.pinned && <Pin size={13} />}</button>)}</aside><div className="note-editor"><div className="editor-tools"><span>{selected ? 'Editing note' : 'New note'}</span><div><button className="icon-button" title={selected?.pinned ? 'Unpin note' : 'Pin note'} disabled={!selected} onClick={() => void pin()}><Pin size={16} /></button><button className="icon-button" title="Delete note" disabled={!selected} onClick={() => void remove()}><Trash2 size={16} /></button></div></div><input className="note-title-input" value={draft.title} onChange={event => setDraft({ ...draft, title: event.target.value })} placeholder="Note title" /><div className="note-date-row"><label>Date<input type="date" value={draft.date} onChange={event => setDraft({ ...draft, date: event.target.value })} /></label>{message && <span className="note-message">{message}</span>}</div><textarea className="note-content-input" value={draft.content} onChange={event => setDraft({ ...draft, content: event.target.value })} placeholder="What is on your mind?" /><button className="primary-action note-save" onClick={() => void save()}>Save note</button></div></div></section>;
};
export default Notes;

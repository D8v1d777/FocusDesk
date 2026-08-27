import React, { useEffect, useState } from 'react';
import { ShieldCheck, Square, TimerReset } from 'lucide-react';
import type { FocusAttempt, FocusState } from '../types/electron';

const FocusMode: React.FC = () => {
  const [state, setState] = useState<FocusState | null>(null);
  const [history, setHistory] = useState<FocusAttempt[]>([]);
  const [reason, setReason] = useState('Deep work');
  const [loading, setLoading] = useState(false);
  const refresh = async () => { setState(await window.focusDesk.focus.status()); setHistory(await window.focusDesk.focus.history()); };
  useEffect(() => { void refresh(); }, []);
  const toggle = async () => { setLoading(true); if (state?.active) await window.focusDesk.focus.stop(); else await window.focusDesk.focus.start(reason); await refresh(); setLoading(false); };
  return <section className="focus-page">
    <header className="page-header"><div><p className="eyebrow">Distraction control</p><h1>Focus mode</h1><p className="page-description">Make a protected space for the work in front of you.</p></div></header>
    <div className="focus-layout"><div className={`focus-card ${state?.active ? 'active' : ''}`}><div className="focus-card-icon"><ShieldCheck size={25} /></div><p className="eyebrow">Current state</p><h2>{state?.active ? 'Focus is on' : 'Ready when you are'}</h2><p className="focus-message">{state?.message ?? 'Checking focus capabilities...'}</p><label>Session label<input value={reason} onChange={event => setReason(event.target.value)} disabled={state?.active} /></label><button className="primary-action focus-toggle" disabled={loading} onClick={() => void toggle()}>{state?.active ? <><Square size={16} /> End focus</> : <><TimerReset size={16} /> Start focus</>}</button></div><aside className="focus-history"><h2>Recent attempts</h2>{history.length === 0 ? <p className="history-empty">Your completed focus sessions will appear here.</p> : history.map(attempt => <div className="history-row" key={attempt.id}><span>{new Date(attempt.startTime).toLocaleDateString()}</span><strong>{attempt.endTime ? 'Completed' : 'Active'}</strong></div>)}</aside></div>
  </section>;
};
export default FocusMode;

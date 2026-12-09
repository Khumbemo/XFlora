import { useState } from 'react';
import { useStored, uid } from './lib/store.js';
import { toISODate } from './lib/recommend.js';
import Today from './components/Today.jsx';
import Identify from './components/Identify.jsx';
import Plan from './components/Plan.jsx';
import Notes from './components/Notes.jsx';
import Threats from './components/Threats.jsx';
import Settings from './components/Settings.jsx';

const TABS = [
  { id: 'today', label: 'Calendar', icon: '📅' },
  { id: 'identify', label: 'Identify', icon: '📷' },
  { id: 'plan', label: 'Plan', icon: '🌱' },
  { id: 'notes', label: 'Notes', icon: '📝' },
  { id: 'threats', label: 'Weeds', icon: '⚠️' },
];

export default function App() {
  const [tab, setTab] = useState('today');
  const [settings, setSettings] = useStored('settings', { hemisphere: 'north', apiKey: '', farmName: '' });
  const [plan, setPlan] = useStored('plan', []);
  const [notes, setNotes] = useStored('notes', []);

  const addPlanting = (flowerId, plantDate = toISODate(new Date()), bed = '') =>
    setPlan((p) => [...p, { id: uid(), flowerId, plantDate, bed, notes: '', status: 'planned' }]);

  const addNote = (note) =>
    setNotes((n) => [{ id: uid(), date: new Date().toISOString(), ...note }, ...n]);

  const shared = { settings, plan, setPlan, notes, setNotes, addPlanting, addNote, goTo: setTab };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <img src="/icon.svg" alt="" width="28" height="28" />
          <span>XFlora</span>
          {settings.farmName && <small>· {settings.farmName}</small>}
        </div>
        <button className="icon-btn" aria-label="Settings" onClick={() => setTab('settings')}>⚙️</button>
      </header>

      <main className="content">
        {tab === 'today' && <Today {...shared} />}
        {tab === 'identify' && <Identify {...shared} />}
        {tab === 'plan' && <Plan {...shared} />}
        {tab === 'notes' && <Notes {...shared} />}
        {tab === 'threats' && <Threats {...shared} />}
        {tab === 'settings' && <Settings settings={settings} setSettings={setSettings} plan={plan} notes={notes} setPlan={setPlan} setNotes={setNotes} />}
      </main>

      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            <span aria-hidden="true">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

import { useState } from 'react';

export default function Settings({ settings, setSettings, plan, notes, setPlan, setNotes }) {
  const [key, setKey] = useState(settings.apiKey);
  const [msg, setMsg] = useState('');
  const set = (patch) => setSettings((s) => ({ ...s, ...patch }));

  function exportData() {
    const blob = new Blob([JSON.stringify({ settings: { ...settings, apiKey: '' }, plan, notes }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `xflora-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importData(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (Array.isArray(data.plan)) setPlan(data.plan);
      if (Array.isArray(data.notes)) setNotes(data.notes);
      setMsg('Backup restored.');
    } catch {
      setMsg('That file is not an XFlora backup.');
    }
  }

  return (
    <div className="stack">
      <div className="card">
        <h3>Farm</h3>
        <div className="form">
          <label>Farm / shop name
            <input value={settings.farmName} onChange={(e) => set({ farmName: e.target.value })} />
          </label>
          <label>Hemisphere (flips the planting calendar)
            <select value={settings.hemisphere} onChange={(e) => set({ hemisphere: e.target.value })}>
              <option value="north">Northern</option>
              <option value="south">Southern</option>
            </select>
          </label>
        </div>
      </div>

      <div className="card">
        <h3>Pl@ntNet API key</h3>
        <p className="small muted">
          Free key from <a href="https://my.plantnet.org/" target="_blank" rel="noreferrer">my.plantnet.org</a>.
          In your Pl@ntNet account, add this site's domain (and <code>localhost</code> for testing) to the
          authorized domains. The key is stored only on this device.
        </p>
        <div className="row gap">
          <input className="grow" type="password" value={key} placeholder="Paste API key" onChange={(e) => setKey(e.target.value)} />
          <button className="btn" onClick={() => { set({ apiKey: key.trim() }); setMsg('API key saved.'); }}>Save</button>
        </div>
      </div>

      <div className="card">
        <h3>Backup</h3>
        <p className="small muted">Your plan and notes live in this browser. Export a backup before clearing browser data.</p>
        <div className="row gap">
          <button className="btn ghost" onClick={exportData}>Export</button>
          <label className="btn ghost">Import<input type="file" accept="application/json" hidden onChange={importData} /></label>
        </div>
      </div>
      {msg && <div className="card ok">{msg}</div>}
    </div>
  );
}

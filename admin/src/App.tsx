import { useCallback, useEffect, useState } from 'react';
import { api, budgetLabel, type Status, type Trip } from './api';
import { TripFinder } from './TripFinder';

type Tab = 'finder' | 'requests' | 'status';
const STATUSES: Status[] = ['new', 'quoted', 'booked', 'cancelled'];

function Requests({ trips, reload }: { trips: Trip[]; reload: () => void }) {
  if (!trips.length) {
    return (
      <div className="panel empty">
        <p>No trip requests yet. Use the trip finder to create the first one.</p>
      </div>
    );
  }
  return (
    <div className="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th><th>Created</th><th>From</th><th>Class</th><th>Dates</th><th>Pax</th><th>Email</th><th>Status</th>
          </tr>
        </thead>
        <tbody>
          {trips.map((t) => (
            <tr key={t.id}>
              <td>{t.id}</td>
              <td>{new Date(t.createdAt).toLocaleString()}</td>
              <td><strong>{t.fromIata}</strong> <span className="muted">{t.fromName}</span></td>
              <td>{budgetLabel(t.budget)}{t.mode === 'gift' ? ' · gift' : ''}</td>
              <td>{t.startDate} → {t.endDate}</td>
              <td>{t.travellers}</td>
              <td>{t.email}</td>
              <td>
                <select
                  aria-label={`Status of request ${t.id}`}
                  value={t.status}
                  onChange={async (e) => { await api.setStatus(t.id, e.target.value as Status); reload(); }}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusPanel() {
  const [health, setHealth] = useState<Record<string, unknown> | null>(null);
  useEffect(() => { api.health().then(setHealth).catch(() => setHealth({ ok: false })); }, []);
  if (!health) return <div className="panel">Checking…</div>;
  return (
    <div className="panel">
      <dl className="summary">
        {Object.entries(health).map(([k, v]) => (
          <div key={k} className="summary__row">
            <dt>{k}</dt>
            <dd className={String(v).startsWith('missing') || v === false ? 'bad' : ''}>{String(v)}</dd>
          </div>
        ))}
      </dl>
      <p className="hint">Values marked in red need a setting in the <code>.env</code> file (see README).</p>
    </div>
  );
}

export function App() {
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>('finder');
  const [trips, setTrips] = useState<Trip[]>([]);

  const reload = useCallback(() => { api.trips().then((r) => setTrips(r.trips)).catch(() => {}); }, []);

  useEffect(() => {
    api.me()
      .then(() => { setReady(true); reload(); })
      .catch(() => { window.location.href = '/admin/login'; });
  }, [reload]);

  if (!ready) return null;

  return (
    <div className="shell">
      <header className="top">
        <img src="/admin/logo.png" alt="Vaiving" height="26" />
        <span className="badge">Admin · private</span>
        <nav className="tabs" aria-label="Admin sections">
          <button aria-current={tab === 'finder'} onClick={() => setTab('finder')}>Trip finder</button>
          <button aria-current={tab === 'requests'} onClick={() => setTab('requests')}>
            Requests <span className="count">{trips.length}</span>
          </button>
          <button aria-current={tab === 'status'} onClick={() => setTab('status')}>Status</button>
        </nav>
        <button className="link" onClick={async () => { await api.logout(); window.location.href = '/admin/login'; }}>
          Log out
        </button>
      </header>
      <main className="main">
        {tab === 'finder' && (
          <>
            <h1>Trip finder</h1>
            <p className="lead">Preview of the booking flow. It uses the real API, but only you can see it.</p>
            <TripFinder onSaved={reload} />
          </>
        )}
        {tab === 'requests' && (<><h1>Trip requests</h1><Requests trips={trips} reload={reload} /></>)}
        {tab === 'status' && (<><h1>Status</h1><StatusPanel /></>)}
      </main>
    </div>
  );
}

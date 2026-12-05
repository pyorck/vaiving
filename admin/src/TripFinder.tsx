import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { api, ApiError, BUDGETS, budgetLabel, type Airport, type Budget, type Trip } from './api';

// Preview of the future public booking flow, wired to the real API.

function AirportPicker({ value, onChange }: { value: Airport | null; onChange: (a: Airport | null) => void }) {
  const id = useId();
  const [query, setQuery] = useState(value ? `${value.name} (${value.iata})` : '');
  const [results, setResults] = useState<Airport[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [message, setMessage] = useState('');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (value && query === `${value.name} (${value.iata})`) return;
    window.clearTimeout(timer.current);
    if (query.trim().length < 2) {
      setResults([]);
      setMessage('');
      return;
    }
    setMessage('Searching…');
    timer.current = window.setTimeout(async () => {
      try {
        const { airports } = await api.airports(query);
        setResults(airports);
        setActive(0);
        setOpen(true);
        setMessage(airports.length ? '' : 'No airports we fly from near that city.');
      } catch (e) {
        setResults([]);
        setMessage(e instanceof ApiError ? e.message : 'Airport search failed.');
      }
    }, 300);
    return () => window.clearTimeout(timer.current);
  }, [query, value]);

  const pick = (a: Airport) => {
    onChange(a);
    setQuery(`${a.name} (${a.iata})`);
    setOpen(false);
  };

  return (
    <div className="field picker">
      <label htmlFor={id}>Flying from</label>
      <input
        id={id}
        role="combobox"
        aria-expanded={open && results.length > 0}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="Type a city, e.g. Barcelona"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(null);
        }}
        onFocus={() => results.length && setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (!open || !results.length) return;
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, results.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
          if (e.key === 'Enter') { e.preventDefault(); pick(results[active]); }
          if (e.key === 'Escape') setOpen(false);
        }}
      />
      {open && results.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="picker__list">
          {results.map((a, i) => (
            <li
              key={a.iata}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); pick(a); }}
            >
              <strong>{a.iata}</strong> {a.name}
              {a.distanceKm !== null && <span className="muted"> · {a.distanceKm} km</span>}
            </li>
          ))}
        </ul>
      )}
      {message && <p className="hint" aria-live="polite">{message}</p>}
    </div>
  );
}

const today = () => new Date().toISOString().slice(0, 10);

export function TripFinder({ onSaved }: { onSaved: () => void }) {
  const [mode, setMode] = useState<'self' | 'gift'>('self');
  const [from, setFrom] = useState<Airport | null>(null);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [startDate, setStart] = useState('');
  const [endDate, setEnd] = useState('');
  const [travellers, setTravellers] = useState(1);
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<Trip | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!from) return setError('Pick a departure airport from the list.');
    if (!budget) return setError('Pick a budget class.');
    setSaving(true);
    try {
      const { trip } = await api.createTrip({
        mode, fromIata: from.iata, fromName: from.name, budget, startDate, endDate, travellers, email, notes,
      });
      setSaved(trip);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the trip request.');
    } finally {
      setSaving(false);
    }
  }

  if (saved) {
    return (
      <div className="panel done">
        <h2>Trip request saved</h2>
        <dl className="summary">
          <dt>Flying from</dt><dd>{saved.fromName} ({saved.fromIata})</dd>
          <dt>Budget class</dt><dd>{budgetLabel(saved.budget)}</dd>
          <dt>Dates</dt><dd>{saved.startDate} → {saved.endDate}</dd>
          <dt>Travellers</dt><dd>{saved.travellers}{saved.mode === 'gift' ? ' (gift)' : ''}</dd>
          <dt>Email</dt><dd>{saved.email}</dd>
        </dl>
        <button className="btn" onClick={() => { setSaved(null); setFrom(null); setBudget(null); }}>
          Design another trip
        </button>
      </div>
    );
  }

  return (
    <form className="panel" onSubmit={submit}>
      <div className="segmented" role="radiogroup" aria-label="Who is the trip for">
        {(['self', 'gift'] as const).map((m) => (
          <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)}>
            {m === 'self' ? 'For me' : 'As a gift'}
          </button>
        ))}
      </div>

      <AirportPicker value={from} onChange={setFrom} />

      <fieldset className="field">
        <legend>Budget class</legend>
        <div className="budgets">
          {BUDGETS.map((b) => (
            <label key={b.value} className={`budget${budget === b.value ? ' is-on' : ''}`}>
              <input type="radio" name="budget" value={b.value} checked={budget === b.value} onChange={() => setBudget(b.value)} />
              <strong>{b.label}</strong>
              <span>{b.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="row">
        <div className="field">
          <label htmlFor="start">Departure</label>
          <input id="start" type="date" required min={today()} value={startDate} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="end">Return</label>
          <input id="end" type="date" required min={startDate || today()} value={endDate} onChange={(e) => setEnd(e.target.value)} />
        </div>
        <div className="field field--small">
          <label htmlFor="trav">Travellers</label>
          <input id="trav" type="number" min={1} max={9} value={travellers} onChange={(e) => setTravellers(Number(e.target.value))} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="email">{mode === 'gift' ? 'Your email (the buyer)' : 'Email'}</label>
        <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>

      <div className="field">
        <label htmlFor="notes">Notes <span className="muted">(optional)</span></label>
        <textarea id="notes" rows={3} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save trip request'}</button>
    </form>
  );
}

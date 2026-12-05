import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

// SQLite file database built into Node (no extra install). Good for building and testing;
// swap for Postgres later without touching the routes (only this file changes).

export type TripStatus = 'new' | 'quoted' | 'booked' | 'cancelled';
export const TRIP_STATUSES: TripStatus[] = ['new', 'quoted', 'booked', 'cancelled'];

export interface TripRequest {
  id: number;
  createdAt: string;
  mode: 'self' | 'gift';
  fromIata: string;
  fromName: string;
  budget: 'low' | 'mid' | 'luxury';
  startDate: string;
  endDate: string;
  travellers: number;
  email: string;
  notes: string;
  status: TripStatus;
}

export type NewTripRequest = Omit<TripRequest, 'id' | 'createdAt' | 'status'>;

export function openDb(file: string) {
  if (file !== ':memory:') mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE IF NOT EXISTS trip_requests (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      mode        TEXT NOT NULL,
      from_iata   TEXT NOT NULL,
      from_name   TEXT NOT NULL,
      budget      TEXT NOT NULL,
      start_date  TEXT NOT NULL,
      end_date    TEXT NOT NULL,
      travellers  INTEGER NOT NULL DEFAULT 1,
      email       TEXT NOT NULL,
      notes       TEXT NOT NULL DEFAULT '',
      status      TEXT NOT NULL DEFAULT 'new'
    );
  `);

  const row = (r: Record<string, unknown>): TripRequest => ({
    id: Number(r.id),
    createdAt: String(r.created_at),
    mode: r.mode as TripRequest['mode'],
    fromIata: String(r.from_iata),
    fromName: String(r.from_name),
    budget: r.budget as TripRequest['budget'],
    startDate: String(r.start_date),
    endDate: String(r.end_date),
    travellers: Number(r.travellers),
    email: String(r.email),
    notes: String(r.notes),
    status: r.status as TripStatus,
  });

  return {
    listTrips(): TripRequest[] {
      return db.prepare('SELECT * FROM trip_requests ORDER BY id DESC LIMIT 500').all().map(row);
    },
    createTrip(t: NewTripRequest): TripRequest {
      const res = db
        .prepare(
          `INSERT INTO trip_requests (mode, from_iata, from_name, budget, start_date, end_date, travellers, email, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(t.mode, t.fromIata, t.fromName, t.budget, t.startDate, t.endDate, t.travellers, t.email, t.notes);
      return row(db.prepare('SELECT * FROM trip_requests WHERE id = ?').get(res.lastInsertRowid) as Record<string, unknown>);
    },
    setStatus(id: number, status: TripStatus): TripRequest | undefined {
      db.prepare('UPDATE trip_requests SET status = ? WHERE id = ?').run(status, id);
      const r = db.prepare('SELECT * FROM trip_requests WHERE id = ?').get(id) as Record<string, unknown> | undefined;
      return r ? row(r) : undefined;
    },
    ping() {
      return db.prepare('SELECT 1 AS ok').get() !== undefined;
    },
    close() {
      db.close();
    },
  };
}

export type Db = ReturnType<typeof openDb>;

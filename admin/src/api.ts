// Talks only to our own server (/api/...). API keys live on the server, never here.

export interface Airport { iata: string; name: string; distanceKm: number | null }
export type Budget = 'low' | 'mid' | 'luxury';
export type Status = 'new' | 'quoted' | 'booked' | 'cancelled';
export interface Trip {
  id: number;
  createdAt: string;
  mode: 'self' | 'gift';
  fromIata: string;
  fromName: string;
  budget: Budget;
  startDate: string;
  endDate: string;
  travellers: number;
  email: string;
  notes: string;
  status: Status;
}
export type NewTrip = Omit<Trip, 'id' | 'createdAt' | 'status'>;

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    credentials: 'same-origin',
  });
  const body = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/api/auth/me') {
    window.location.href = '/admin/login';
  }
  if (!res.ok) throw new ApiError(body.error ?? `Request failed (${res.status}).`, res.status);
  return body as T;
}

export const api = {
  me: () => call<{ admin: boolean }>('/api/auth/me'),
  logout: () => call('/api/auth/logout', { method: 'POST' }),
  health: () => call<Record<string, unknown>>('/api/health'),
  airports: (q: string) => call<{ airports: Airport[] }>(`/api/airports?q=${encodeURIComponent(q)}`),
  trips: () => call<{ trips: Trip[] }>('/api/trips'),
  createTrip: (t: NewTrip) => call<{ trip: Trip }>('/api/trips', { method: 'POST', body: JSON.stringify(t) }),
  setStatus: (id: number, status: Status) =>
    call<{ trip: Trip }>(`/api/trips/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};

export const BUDGETS: { value: Budget; label: string; hint: string }[] = [
  { value: 'low', label: 'Low-cost', hint: '3-star hotel, low-cost airlines' },
  { value: 'mid', label: 'Mid-cost', hint: '4–5-star hotel in the centre' },
  { value: 'luxury', label: 'Luxury', hint: '5-star hotel, full-service airlines, driver' },
];
export const budgetLabel = (b: Budget) => BUDGETS.find((x) => x.value === b)?.label ?? b;

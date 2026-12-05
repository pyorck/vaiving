import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { openDb } from '../src/db.js';
import { createAirportSearch } from '../src/airports.js';
import type { Config } from '../src/config.js';

const config: Config = {
  isProd: false,
  port: 0,
  host: '127.0.0.1',
  adminPassword: 'correct-horse-battery',
  sessionSecret: 'test-secret',
  geonamesUsername: 'demo-user',
  dbPath: ':memory:',
  adminDist: '/nonexistent',
};

// Fake GeoNames so tests never hit the network.
const calls: string[] = [];
const fakeFetch = (async (input: string | URL | Request) => {
  const url = new URL(String(input));
  calls.push(url.toString());
  const body = url.pathname.includes('searchJSON')
    ? { geonames: [{ lat: '41.38', lng: '2.17', name: 'Barcelona' }] }
    : {
        geonames: [
          { name: 'Barcelona El Prat', distance: '12.4', alternateNames: [{ lang: 'iata', name: 'BCN' }] },
          { name: 'Girona Airport', distance: '90.1', alternateNames: [{ lang: 'iata', name: 'GRO' }] },
          { name: 'Sabadell Airport', distance: '20', alternateNames: [{ lang: 'icao', name: 'LELL' }] },
        ],
      };
  return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
}) as typeof fetch;

function setup(overrides: Partial<Config> = {}) {
  const cfg = { ...config, ...overrides };
  const db = openDb(':memory:');
  const searchAirports = createAirportSearch({ username: cfg.geonamesUsername, allowed: new Set(['BCN', 'GRO']), fetchImpl: fakeFetch });
  return createApp({ config: cfg, db, searchAirports });
}

async function login(app: ReturnType<typeof setup>) {
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ password: config.adminPassword }).expect(200);
  return agent;
}

const trip = {
  mode: 'self',
  fromIata: 'BCN',
  fromName: 'Barcelona El Prat',
  budget: 'mid',
  startDate: '2027-03-12',
  endDate: '2027-03-15',
  travellers: 2,
  email: 'test@example.com',
};

describe('public endpoints', () => {
  it('health does not leak secrets', async () => {
    const res = await request(setup()).get('/api/health').expect(200);
    expect(res.body.ok).toBe(true);
    expect(JSON.stringify(res.body)).not.toContain('demo-user');
    expect(JSON.stringify(res.body)).not.toContain('correct-horse');
  });
});

describe('admin protection', () => {
  it('blocks private API without login', async () => {
    const app = setup();
    await request(app).get('/api/trips').expect(401);
    await request(app).get('/api/airports?q=bar').expect(401);
    await request(app).post('/api/trips').send(trip).expect(401);
  });

  it('redirects admin pages to the login page', async () => {
    const res = await request(setup()).get('/admin/').expect(302);
    expect(res.headers.location).toBe('/admin/login');
  });

  it('rejects a wrong password', async () => {
    await request(setup()).post('/api/auth/login').send({ password: 'nope' }).expect(401);
  });

  it('form login redirects to the admin', async () => {
    const res = await request(setup()).post('/api/auth/login').type('form').send({ password: config.adminPassword }).expect(303);
    expect(res.headers.location).toBe('/admin/');
    expect(res.headers['set-cookie']?.[0]).toMatch(/HttpOnly/);
  });

  it('login is disabled when no password is configured', async () => {
    await request(setup({ adminPassword: undefined })).post('/api/auth/login').send({ password: 'x' }).expect(503);
  });

  it('a forged cookie is rejected', async () => {
    await request(setup()).get('/api/trips').set('Cookie', 'vv_admin=eyJleHAiOjk5OTk5OTk5OTk5OTl9.forged').expect(401);
  });
});

describe('airports', () => {
  beforeEach(() => (calls.length = 0));

  it('returns only allowed airports with IATA codes, nearest first', async () => {
    const agent = await login(setup());
    const res = await agent.get('/api/airports?q=barcelona').expect(200);
    expect(res.body.airports.map((a: { iata: string }) => a.iata)).toEqual(['BCN', 'GRO']);
    expect(calls.every((u) => u.includes('username=demo-user'))).toBe(true); // key added server-side
  });

  it('explains when GEONAMES_USERNAME is missing', async () => {
    const agent = await login(setup({ geonamesUsername: undefined }));
    const res = await agent.get('/api/airports?q=barcelona').expect(503);
    expect(res.body.error).toMatch(/GEONAMES_USERNAME/);
  });
});

describe('trip requests', () => {
  it('creates, lists and updates a trip request', async () => {
    const agent = await login(setup());
    const created = await agent.post('/api/trips').send(trip).expect(201);
    expect(created.body.trip).toMatchObject({ fromIata: 'BCN', budget: 'mid', status: 'new', travellers: 2 });
    const list = await agent.get('/api/trips').expect(200);
    expect(list.body.trips).toHaveLength(1);
    const updated = await agent.patch(`/api/trips/${created.body.trip.id}`).send({ status: 'quoted' }).expect(200);
    expect(updated.body.trip.status).toBe('quoted');
  });

  it('validates input with a clear message', async () => {
    const agent = await login(setup());
    const res = await agent.post('/api/trips').send({ ...trip, endDate: '2027-03-01' }).expect(400);
    expect(res.body.error).toMatch(/return date/);
  });
});

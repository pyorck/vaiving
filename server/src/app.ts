import express, { type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import type { Config } from './config.js';
import type { Db } from './db.js';
import { TRIP_STATUSES } from './db.js';
import { AirportSearchError, type AirportSearch } from './airports.js';
import {
  COOKIE,
  cookieOptions,
  createSessionToken,
  isAdmin,
  loginLimiter,
  passwordMatches,
  requireAdminApi,
  requireAdminPage,
} from './auth.js';
import { loginPage } from './loginPage.js';

const tripSchema = z
  .object({
    mode: z.enum(['self', 'gift']),
    fromIata: z.string().regex(/^[A-Z]{3}$/, 'Pick a departure airport from the list.'),
    fromName: z.string().min(1).max(120),
    budget: z.enum(['low', 'mid', 'luxury']),
    startDate: z.iso.date('Pick a departure date.'),
    endDate: z.iso.date('Pick a return date.'),
    travellers: z.coerce.number().int().min(1).max(9).default(1),
    email: z.email('Enter a valid email address.'),
    notes: z.string().max(1000).default(''),
  })
  .refine((t) => t.endDate >= t.startDate, { message: 'The return date must be after the departure date.', path: ['endDate'] });

export function createApp(deps: { config: Config; db: Db; searchAirports: AirportSearch }) {
  const { config, db, searchAirports } = deps;
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // behind the hosting provider's proxy (needed for secure cookies + rate limit)
  app.use(helmet());
  app.use(cookieParser());
  app.use(express.json({ limit: '50kb' }));
  app.use(express.urlencoded({ extended: false, limit: '10kb' }));

  const adminApi = requireAdminApi(config.sessionSecret);
  const wantsHtml = (req: Request) => Boolean(req.is('application/x-www-form-urlencoded'));

  // ---------- public ----------
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      db: db.ping(),
      airportSearch: config.geonamesUsername ? 'configured' : 'missing GEONAMES_USERNAME',
      adminLogin: config.adminPassword ? 'configured' : 'missing ADMIN_PASSWORD',
      time: new Date().toISOString(),
    });
  });

  // ---------- auth ----------
  app.post('/api/auth/login', loginLimiter(), (req: Request, res: Response) => {
    const html = wantsHtml(req);
    if (!config.adminPassword) {
      const msg = 'Admin login is off: set ADMIN_PASSWORD in the .env file.';
      return html ? res.status(503).type('html').send(loginPage(msg)) : res.status(503).json({ error: msg });
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!passwordMatches(password, config.adminPassword)) {
      const msg = 'Wrong password.';
      return html ? res.status(401).type('html').send(loginPage(msg)) : res.status(401).json({ error: msg });
    }
    res.cookie(COOKIE, createSessionToken(config.sessionSecret), cookieOptions(config.isProd));
    return html ? res.redirect(303, '/admin/') : res.json({ ok: true });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.clearCookie(COOKIE, { path: '/' });
    res.json({ ok: true });
  });

  app.get('/api/auth/me', (req, res) => {
    if (isAdmin(req, config.sessionSecret)) return res.json({ admin: true });
    res.status(401).json({ admin: false });
  });

  // ---------- private API (admin only while we build) ----------
  app.get('/api/airports', adminApi, async (req, res) => {
    try {
      const q = typeof req.query.q === 'string' ? req.query.q : '';
      res.json({ airports: await searchAirports(q) });
    } catch (err) {
      if (err instanceof AirportSearchError) return res.status(err.status).json({ error: err.message });
      console.error('[airports]', err);
      res.status(502).json({ error: 'Airport search is unavailable right now. Try again in a minute.' });
    }
  });

  app.get('/api/trips', adminApi, (_req, res) => {
    res.json({ trips: db.listTrips() });
  });

  app.post('/api/trips', adminApi, (req, res) => {
    const parsed = tripSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid request.', issues: parsed.error.issues });
    }
    res.status(201).json({ trip: db.createTrip(parsed.data) });
  });

  app.patch('/api/trips/:id', adminApi, (req, res) => {
    const id = Number(req.params.id);
    const status = z.enum(TRIP_STATUSES as [string, ...string[]]).safeParse(req.body?.status);
    if (!Number.isInteger(id) || !status.success) return res.status(400).json({ error: 'Send a valid status.' });
    const trip = db.setStatus(id, status.data as (typeof TRIP_STATUSES)[number]);
    if (!trip) return res.status(404).json({ error: 'Trip request not found.' });
    res.json({ trip });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  // ---------- admin pages ----------
  app.use('/admin', (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.get('/admin/login', (req, res) => {
    if (isAdmin(req, config.sessionSecret)) return res.redirect(302, '/admin/');
    res.type('html').send(loginPage());
  });
  const adminPage = requireAdminPage(config.sessionSecret);
  if (existsSync(config.adminDist)) {
    app.use('/admin', adminPage, express.static(config.adminDist, { index: 'index.html' }));
    app.get('/admin/{*splat}', adminPage, (_req, res) => res.sendFile(path.join(config.adminDist, 'index.html')));
  } else {
    app.get('/admin/{*splat}', adminPage, (_req, res) =>
      res.type('text').send('Admin app not built. In development open http://localhost:5174/admin/ (npm run dev).'),
    );
  }

  app.get('/', (_req, res) => {
    res.type('text').send('Vaiving API. The public site is at https://www.vaiving.com');
  });

  return app;
}

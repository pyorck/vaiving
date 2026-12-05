import { existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Secrets are read from environment variables only.
// Locally they come from the git-ignored ".env" file in the repo root;
// on a hosting provider you set them in its dashboard. They are never sent to the browser.

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '../..');
export const SERVER_DIR = path.resolve(here, '..');

const envFile = path.join(ROOT, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

export interface Config {
  isProd: boolean;
  port: number;
  host: string;
  adminPassword: string | undefined;
  sessionSecret: string;
  geonamesUsername: string | undefined;
  dbPath: string;
  adminDist: string;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const isProd = env.NODE_ENV === 'production';
  let sessionSecret = env.SESSION_SECRET?.trim();
  if (!sessionSecret) {
    if (isProd) throw new Error('SESSION_SECRET must be set in production.');
    sessionSecret = randomBytes(32).toString('hex');
    console.warn('[config] SESSION_SECRET not set: using a temporary one (you will be logged out on restart).');
  }
  const adminPassword = env.ADMIN_PASSWORD?.trim() || undefined;
  if (isProd && (!adminPassword || adminPassword.length < 12)) {
    throw new Error('ADMIN_PASSWORD must be set (12+ characters) in production.');
  }
  return {
    isProd,
    port: Number(env.PORT) || 3001,
    // Locally only this PC can reach the API (also avoids the Windows Firewall pop-up).
    host: env.HOST || (isProd ? '0.0.0.0' : '127.0.0.1'),
    adminPassword,
    sessionSecret,
    geonamesUsername: env.GEONAMES_USERNAME?.trim() || undefined,
    dbPath: env.DB_PATH || path.join(SERVER_DIR, 'data', 'vaiving.db'),
    adminDist: path.join(ROOT, 'admin', 'dist'),
  };
}

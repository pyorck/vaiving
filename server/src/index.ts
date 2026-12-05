import { loadConfig } from './config.js';
import { openDb } from './db.js';
import { createAirportSearch, loadAllowedIata } from './airports.js';
import { createApp } from './app.js';

const config = loadConfig();
const db = openDb(config.dbPath);
const searchAirports = createAirportSearch({ username: config.geonamesUsername, allowed: loadAllowedIata() });
const app = createApp({ config, db, searchAirports });

app.listen(config.port, config.host, () => {
  console.log(`[server] API ready on http://${config.host}:${config.port}`);
  if (!config.adminPassword) console.warn('[server] ADMIN_PASSWORD is not set: admin login is disabled.');
  if (!config.geonamesUsername) console.warn('[server] GEONAMES_USERNAME is not set: airport search is disabled.');
});

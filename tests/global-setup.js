// Runs once before all tests: makes sure the e2e admin exists in the LOCAL
// MySQL DB, logs in, and saves the session to playwright/.auth/admin.json.
import { request } from '@playwright/test';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

export const E2E_EMAIL = process.env.E2E_EMAIL || 'e2e@test.local';
export const E2E_PASSWORD = process.env.E2E_PASSWORD || 'e2e-local-only';
const AUTH_FILE = 'playwright/.auth/admin.json';

async function ensureUser() {
  dotenv.config({ quiet: true });
  const host = process.env.DB_HOST || 'localhost';
  // Never create a login on a shared / production database
  if ((process.env.DB_DRIVER || '').toLowerCase() !== 'mysql' || !['localhost', '127.0.0.1', '::1'].includes(host)) {
    throw new Error(`E2E tests only run against a local MySQL DB (.env DB_DRIVER=mysql, DB_HOST=localhost). Got driver=${process.env.DB_DRIVER} host=${host}`);
  }
  const conn = await mysql.createConnection({
    host, port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
  });
  try {
    const [rows] = await conn.query('SELECT id FROM Users WHERE LOWER(TRIM(email)) = ? LIMIT 1', [E2E_EMAIL.toLowerCase()]);
    if (rows.length) {
      await conn.query("UPDATE Users SET password = ?, role = 'admin' WHERE id = ?", [E2E_PASSWORD, rows[0].id]);
      return false;
    }
    const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
    // Like server.js seedAdminIfNeeded() (plain-text password there too). week_off left
    // out: its type differs between DBs (tinyint locally), the column default is fine.
    await conn.query(
      "INSERT INTO Users (name, email, notification_email, password, role, phone, department, extra_off, profile_image, created_at) VALUES (?, ?, '', ?, 'admin', '', '', '', '', ?)",
      ['E2E Test Admin', E2E_EMAIL, E2E_PASSWORD, now]);
    return true;
  } finally {
    await conn.end();
  }
}

export default async function globalSetup(config) {
  const created = await ensureUser();
  const ctx = await request.newContext({ baseURL: config.projects[0].use.baseURL });
  // The server caches the Users table (DB_CACHE_TTL_MS, 60s locally), so a brand-new
  // user can take up to a minute to be accepted. 12s apart stays under the 10-fails lockout.
  let res;
  for (let i = 0; i < 7; i++) {
    res = await ctx.post('/api/login', { data: { email: E2E_EMAIL, password: E2E_PASSWORD } });
    if (res.ok()) break;
    if (i === 0 && created) console.log('  e2e admin created, waiting for the server cache to pick it up...');
    await new Promise(r => setTimeout(r, 12_000));
  }
  if (!res.ok()) throw new Error(`E2E login failed (${res.status()}): ${await res.text()}`);
  fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });
  await ctx.storageState({ path: AUTH_FILE });
  await ctx.dispose();
}

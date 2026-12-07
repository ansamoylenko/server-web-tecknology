import express from 'express';
import pg from 'pg';
import crypto from 'crypto';
import { readFile } from 'fs/promises';
import appSrc from './app.js';

const { DATABASE_URL, API_TOKEN, AUTHOR_LOGIN, AUTHOR_FULLNAME, PORT = 3015 } = process.env;
if (!DATABASE_URL || !API_TOKEN || !AUTHOR_LOGIN || !AUTHOR_FULLNAME) {
  console.error('Нужны DATABASE_URL, API_TOKEN, AUTHOR_LOGIN, AUTHOR_FULLNAME (см. .env.example)');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: DATABASE_URL });
// обрыв простаивающего соединения не должен ронять процесс — запросы получат 503
pool.on('error', err => console.error('pg:', err.message));
await pool.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'));

const app = appSrc(express, pool, crypto, {
  login: AUTHOR_LOGIN,
  fullName: AUTHOR_FULLNAME,
  token: API_TOKEN,
});

app.listen(PORT, '127.0.0.1', () => console.log(`listening on ${PORT}`));

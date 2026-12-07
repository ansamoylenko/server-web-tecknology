import express from 'express';
import pg from 'pg';
import appSrc from './app.js';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

await pool.query(`CREATE TABLE IF NOT EXISTS todos (
  id serial PRIMARY KEY,
  title text NOT NULL,
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
)`);

const app = appSrc(express, pool);

app.listen(process.env.PORT || 3015, '127.0.0.1');

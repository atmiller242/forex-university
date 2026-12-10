import 'dotenv/config';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const url=process.env.DATABASE_URL || 'file:./data/forex.sqlite';
if (!url.startsWith('file:')) throw new Error('DATABASE_URL must be a SQLite file: path');
const path=resolve(url.slice(5)); mkdirSync(resolve(path,'..'),{recursive:true});
export const db=new DatabaseSync(path);
db.exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,password TEXT); CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER,expires INTEGER); CREATE TABLE IF NOT EXISTS watchlist(id INTEGER PRIMARY KEY,pair TEXT,user_id INTEGER,created_at TEXT DEFAULT CURRENT_TIMESTAMP,UNIQUE(pair,user_id)); CREATE TABLE IF NOT EXISTS journal_entries(id INTEGER PRIMARY KEY,pair TEXT,direction TEXT,entry_price REAL,exit_price REAL,notes TEXT,user_id INTEGER,created_at TEXT DEFAULT CURRENT_TIMESTAMP);`);

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { db } from './db.js';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 4000;
const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(helmet({contentSecurityPolicy:{directives:{scriptSrc:["'self'"],styleSrc:["'self'","'unsafe-inline'"],upgradeInsecureRequests:process.env.NODE_ENV === 'production' ? [] : null}}}));
app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: '20kb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 180, standardHeaders: 'draft-7', legacyHeaders: false }));

const validPair = value => typeof value === 'string' && /^[A-Z]{3}\/[A-Z]{3}$/.test(value);
const validId = value => /^\d+$/.test(value);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Forex University API' }));

// Frankfurter reference data: these are daily reference rates, not live broker quotes.
app.get('/api/markets', async (req, res) => {
  const base = String(req.query.base || 'USD').toUpperCase();
  if (!/^[A-Z]{3}$/.test(base)) return res.status(400).json({ error: 'Base currency must be a three-letter code.' });
  try {
    const response = await fetch(`https://api.frankfurter.dev/v2/rates?base=${encodeURIComponent(base)}`);
    if (!response.ok) throw new Error('Market data provider returned an error.');
    const rows = await response.json();
    const rates = Object.fromEntries(rows.map(row => [row.quote, row.rate]));
    res.json({ base, date: rows[0]?.date || null, rates, source: 'Frankfurter', dataType: 'daily reference rates' });
  } catch (error) { res.status(502).json({ error: 'Unable to retrieve reference rates right now.' }); }
});

app.get('/api/markets/:base/:quote/history', async (req, res) => {
  const { base, quote } = req.params;
  const days = Math.min(Math.max(Number(req.query.days || 30), 7), 365);
  if (!/^[A-Z]{3}$/.test(base) || !/^[A-Z]{3}$/.test(quote) || base === quote) return res.status(400).json({ error: 'Use two different three-letter currency codes.' });
  try {
    const end = new Date().toISOString().slice(0,10);
    const startDate = new Date(Date.now() - days * 86400000).toISOString().slice(0,10);
    const response = await fetch(`https://api.frankfurter.dev/v2/rates?from=${startDate}&to=${end}&base=${base}&quotes=${quote}`);
    if (!response.ok) throw new Error('Provider error');
    const rows = await response.json();
    const rates = rows.map(row => ({ date: row.date, rate: row.rate }));
    res.json({ base, quote, rates, source: 'Frankfurter', dataType: 'daily reference rates' });
  } catch { res.status(502).json({ error: 'Unable to retrieve historical reference rates.' }); }
});

const cookie = req => /(?:^|; *)fu_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
const session = req => db.prepare('SELECT users.id,users.email FROM sessions JOIN users ON users.id=sessions.user_id WHERE token=? AND expires>?').get(cookie(req)||'',Date.now());
const hash=(password,salt)=>scryptSync(password,salt,64).toString('hex');
function signIn(res,user){const token=randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(token,user.id,Date.now()+86400000);res.cookie('fu_session',token,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:86400000});res.json({email:user.email});}
app.post('/api/register',(req,res)=>{const email=String(req.body.email||'').trim().toLowerCase(),password=req.body.password;if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||email.length>254||typeof password!=='string'||password.length<12||password.length>128)return res.status(400).json({error:'Use a valid email and a 12–128 character password.'});const salt=randomBytes(16).toString('hex');try{const r=db.prepare('INSERT INTO users(email,password) VALUES(?,?)').run(email,salt+':'+hash(password,salt));signIn(res,{id:Number(r.lastInsertRowid),email});}catch{return res.status(409).json({error:'Unable to register this account.'});}});
app.post('/api/login',(req,res)=>{const user=db.prepare('SELECT * FROM users WHERE email=?').get(String(req.body.email||'').trim().toLowerCase());const password=req.body.password;if(!user||typeof password!=='string'||password.length>128)return res.status(401).json({error:'Invalid credentials'});const [salt,digest]=user.password.split(':');if(!timingSafeEqual(Buffer.from(digest,'hex'),Buffer.from(hash(password,salt),'hex')))return res.status(401).json({error:'Invalid credentials'});signIn(res,user);});
app.post('/api/logout',(req,res)=>{db.prepare('DELETE FROM sessions WHERE token=?').run(cookie(req)||'');res.clearCookie('fu_session');res.json({ok:true});});
app.get('/api/me',(req,res)=>{const u=session(req);return u?res.json({email:u.email}):res.status(401).json({error:'Sign in first'});});
app.use(['/api/watchlist','/api/journal'],(req,res,next)=>{const u=session(req);if(!u)return res.status(401).json({error:'Sign in using the Account page first.'});req.uid=u.id;next();});
app.get('/api/watchlist',(req,res)=>res.json({items:db.prepare('SELECT * FROM watchlist WHERE user_id=? ORDER BY id DESC').all(req.uid)}));
app.post('/api/watchlist',(req,res)=>{const pair=req.body.pair;if(!validPair(pair))return res.status(400).json({error:'Invalid pair'});db.prepare('INSERT OR IGNORE INTO watchlist(pair,user_id) VALUES(?,?)').run(pair,req.uid);res.status(201).json({ok:true});});
app.delete('/api/watchlist/:id',(req,res)=>{db.prepare('DELETE FROM watchlist WHERE id=? AND user_id=?').run(req.params.id,req.uid);res.status(204).end();});
app.get('/api/journal',(req,res)=>res.json({items:db.prepare('SELECT * FROM journal_entries WHERE user_id=? ORDER BY id DESC').all(req.uid)}));
function trade(req,res){const {pair,direction,entry,exit=null,notes=''}=req.body;if(!validPair(pair)||!['Long','Short'].includes(direction)||!Number.isFinite(entry)||entry<=0||(exit!==null&&(!Number.isFinite(exit)||exit<=0))||typeof notes!=='string'||notes.length>500)return res.status(400).json({error:'Invalid trade fields'});if(req.method==='PUT'){const r=db.prepare('UPDATE journal_entries SET pair=?,direction=?,entry_price=?,exit_price=?,notes=? WHERE id=? AND user_id=?').run(pair,direction,entry,exit,notes.trim(),req.params.id,req.uid);return res.status(r.changes?200:404).json({ok:!!r.changes});}db.prepare('INSERT INTO journal_entries(pair,direction,entry_price,exit_price,notes,user_id) VALUES(?,?,?,?,?,?)').run(pair,direction,entry,exit,notes.trim(),req.uid);res.status(201).json({ok:true});}
app.post('/api/journal',trade);app.put('/api/journal/:id',trade);
app.delete('/api/journal/:id',(req,res)=>{db.prepare('DELETE FROM journal_entries WHERE id=? AND user_id=?').run(req.params.id,req.uid);res.status(204).end();});
app.use('/api',(_req,res)=>res.status(404).json({error:'API route not found'}));
const dist=fileURLToPath(new URL('../../client/dist/',import.meta.url));app.use(express.static(dist));app.get('*',(_req,res)=>res.sendFile(resolve(dist,'index.html')));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Unexpected server error.' });
});

app.listen(PORT, '0.0.0.0', () => console.log(`Forex University API running on port ${PORT}`));

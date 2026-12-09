import { NextResponse } from 'next/server';
import { db, dbError } from './db';

export const httpErr = (status, message) => Object.assign(new Error(message), { status });
export const json = (data, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
export const ip = (req) => (req.headers.get('x-real-ip') || (req.headers.get('x-forwarded-for') || '').split(',')[0] || 'unknown').trim().slice(0, 64);

// CSRF defence: every state-changing request must come from our own site (plus SameSite=Strict cookies)
export function needOrigin(req) {
  const o = req.headers.get('origin');
  try { if (o && new URL(o).host === req.headers.get('host')) return; } catch {}
  throw httpErr(403, 'Forbidden');
}
export async function readJson(req, max = 20000) {
  if ((+req.headers.get('content-length') || 0) > max) throw httpErr(413, 'Request too large');
  const t = await req.text();
  if (t.length > max) throw httpErr(413, 'Request too large');
  try { const j = JSON.parse(t); if (!j || typeof j !== 'object') throw 0; return j; } catch { throw httpErr(400, 'Bad request'); }
}
// Fixed-window rate limiter stored in MongoDB (works across all server instances)
export async function limit(req, name, max, sec, failClosed = false) {
  const key = `${name}:${ip(req)}`;
  try {
    const c = (await db()).collection('rate'), now = Date.now();
    let doc;
    for (let k = 0; k < 2 && !doc; k++) {
      try { doc = await c.findOneAndUpdate({ _id: key }, { $inc: { n: 1 }, $setOnInsert: { exp: new Date(now + sec * 1000) } }, { upsert: true, returnDocument: 'after' }); }
      catch (e) { if (e.code !== 11000) throw e; }
    }
    if (doc && doc.exp.getTime() < now) { await c.updateOne({ _id: key }, { $set: { n: 1, exp: new Date(now + sec * 1000) } }); doc.n = 1; }
    if (doc && doc.n > max) throw httpErr(429, 'Too many requests. Please wait a few minutes and try again.');
  } catch (e) { if (e.status) throw e; dbError(e); if (failClosed) throw httpErr(503, 'Service unavailable'); console.error('ratelimit', e.message); }
}
export async function audit(req, action, detail = '') {
  try { await (await db()).collection('audit').insertOne({ at: new Date(), ip: ip(req), action, detail: String(detail).slice(0, 200) }); } catch {}
}
// Wraps every route: converts errors to safe JSON (no stack traces or internals ever reach the client)
export const guard = (fn) => async (req, ctx) => {
  try { return await fn(req, ctx); }
  catch (e) { if (e.status) return json({ error: e.message }, e.status); console.error(e); return json({ error: 'Something went wrong' }, 500); }
};

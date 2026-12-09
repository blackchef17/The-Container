import { MongoClient } from 'mongodb';
// MongoDB Atlas. One shared connection per server instance. Indexes are created once.
const uri = process.env.MONGODB_URI;
const g = globalThis.__tcMongo || (globalThis.__tcMongo = { p: null, idx: null, down: 0 });
export const dbEnabled = !!uri;
// Circuit breaker: if MongoDB is unreachable, stop waiting on it for 20s so the site stays fast (ordering still works via WhatsApp)
export const dbDown = () => { g.down = Date.now() + 20000; g.p = null; g.idx = null; };
export const dbError = (e) => { if (/ServerSelection|MongoNetwork|Timeout|ECONNREFUSED|temporarily unavailable/i.test(`${e?.name} ${e?.message}`)) dbDown(); };

async function ensureIndexes(d) {
  await Promise.all([
    d.collection('orders').createIndex({ no: 1 }, { unique: true }),
    d.collection('orders').createIndex({ at: -1 }),
    d.collection('orders').createIndex({ status: 1, at: -1 }),
    d.collection('sessions').createIndex({ exp: 1 }, { expireAfterSeconds: 0 }),   // sessions clean themselves up
    d.collection('rate').createIndex({ exp: 1 }, { expireAfterSeconds: 0 }),        // rate-limit counters clean themselves up
    d.collection('audit').createIndex({ at: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 }), // security log kept 90 days
  ]);
}
export async function db() {
  if (!uri) throw new Error('MONGODB_URI is not set');
  if (g.down && Date.now() < g.down) throw new Error('Database temporarily unavailable');
  if (!g.p) g.p = new MongoClient(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 2500, connectTimeoutMS: 2500 }).connect().catch((e) => { g.p = null; throw e; });
  const d = (await g.p).db(process.env.MONGODB_DB || 'thecontainer');
  if (!g.idx) g.idx = ensureIndexes(d).catch((e) => { g.idx = null; console.error('index setup failed', e.message); });
  await g.idx;
  return d;
}

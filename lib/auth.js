import crypto from 'crypto';
import { db } from './db';
import { httpErr, ip } from './security';

const SECURE = process.env.NODE_ENV === 'production' && process.env.INSECURE_COOKIES !== '1';
export const COOKIE = SECURE ? '__Host-tc_admin' : 'tc_admin';     // __Host- prefix: cannot be overwritten by subdomains
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const DEV_PASSWORD = process.env.NODE_ENV !== 'production' ? 'container123' : null;
export const adminConfigured = () => !!(process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD || DEV_PASSWORD);

export function checkPassword(p) {
  p = String(p);
  const h = process.env.ADMIN_PASSWORD_HASH;
  if (h) {                                                         // preferred: salted scrypt hash (npm run setup-admin)
    const [salt, hash] = h.split(':'); if (!salt || !hash) return false;
    const k = crypto.scryptSync(p, salt, 64), b = Buffer.from(hash, 'hex');
    return b.length === k.length && crypto.timingSafeEqual(k, b);
  }
  const plain = process.env.ADMIN_PASSWORD || DEV_PASSWORD; if (!plain) return false;
  return crypto.timingSafeEqual(crypto.createHash('sha256').update(p).digest(), crypto.createHash('sha256').update(plain).digest());
}
// Server-side sessions: the cookie holds a random token; only its hash is stored, so a database leak cannot be replayed
export async function createSession(res, req) {
  const t = crypto.randomBytes(32).toString('hex');
  await (await db()).collection('sessions').insertOne({ _id: sha(t), exp: new Date(Date.now() + 8 * 3600e3), ip: ip(req) });
  res.cookies.set(COOKIE, t, { httpOnly: true, sameSite: 'strict', secure: SECURE, path: '/', maxAge: 8 * 3600 });
}
export async function requireAdmin(req) {
  const t = req.cookies.get(COOKIE)?.value;
  if (!t || !/^[a-f0-9]{64}$/.test(t)) throw httpErr(401, 'Not signed in');
  const s = await (await db()).collection('sessions').findOne({ _id: sha(t), exp: { $gt: new Date() } });
  if (!s) throw httpErr(401, 'Not signed in');
}
export async function destroySession(req, res) {
  const t = req.cookies.get(COOKIE)?.value;
  if (t && /^[a-f0-9]{64}$/.test(t)) await (await db()).collection('sessions').deleteOne({ _id: sha(t) }).catch(() => {});
  res.cookies.set(COOKIE, '', { httpOnly: true, sameSite: 'strict', secure: SECURE, path: '/', maxAge: 0 });
}

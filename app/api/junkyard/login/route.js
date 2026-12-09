import { guard, json, readJson, needOrigin, limit, audit, httpErr } from '@/lib/security';
import { checkPassword, createSession, adminConfigured } from '@/lib/auth';
import { verifyTotp } from '@/lib/totp';
export const dynamic = 'force-dynamic';

export const POST = guard(async (req) => {
  needOrigin(req);
  if (!adminConfigured()) throw httpErr(503, 'Admin is not configured on this server');
  await limit(req, 'login', 8, 900, true);                     // 8 attempts per 15 minutes per IP
  const b = await readJson(req, 2000), totp = process.env.ADMIN_TOTP_SECRET;
  const okPw = typeof b.password === 'string' && b.password.length < 200 && checkPassword(b.password);
  const ok2 = !totp || (typeof b.code === 'string' && verifyTotp(totp, b.code));
  if (!okPw || !ok2) { await audit(req, 'login_failed'); await new Promise((r) => setTimeout(r, 700)); throw httpErr(401, 'Wrong password or code'); }
  const res = json({ ok: true });
  await createSession(res, req);
  await audit(req, 'login_ok');
  return res;
});

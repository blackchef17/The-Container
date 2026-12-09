import { guard, json, needOrigin, audit } from '@/lib/security';
import { destroySession } from '@/lib/auth';
export const POST = guard(async (req) => { needOrigin(req); const res = json({ ok: true }); await destroySession(req, res); await audit(req, 'logout'); return res; });

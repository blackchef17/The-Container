import { db } from '@/lib/db';
import { guard, json } from '@/lib/security';
import { requireAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export const GET = guard(async (req) => { await requireAdmin(req); return json({ log: await (await db()).collection('audit').find({}, { projection: { _id: 0 } }).sort({ at: -1 }).limit(60).toArray() }); });

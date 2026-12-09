import { Binary } from 'mongodb';
import { db } from '@/lib/db';
import { guard, json, readJson, needOrigin, audit, httpErr } from '@/lib/security';
import { requireAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';
const MAX_BYTES = 250 * 1024, MAX_IMAGES = 60;

export const POST = guard(async (req) => {
  needOrigin(req); await requireAdmin(req);
  const b = await readJson(req, 400000), id = String(b.id || '');
  if (!/^[\w-]{1,30}$/.test(id) || typeof b.data !== 'string') throw httpErr(400, 'Invalid upload');
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(b.data); if (!m) throw httpErr(400, 'Only JPEG photos are accepted');
  const buf = Buffer.from(m[1], 'base64');
  if (buf.length > MAX_BYTES) throw httpErr(400, 'Photo is too large (max 250KB after resizing)');
  if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) throw httpErr(400, 'That file is not a real JPEG');   // check the file signature, not just the label
  const c = (await db()).collection('images');
  if (!(await c.findOne({ _id: id })) && (await c.estimatedDocumentCount()) >= MAX_IMAGES) throw httpErr(400, 'Photo limit reached');
  await c.replaceOne({ _id: id }, { _id: id, data: new Binary(buf), at: new Date() }, { upsert: true });
  await audit(req, 'photo_uploaded', id);
  return json({ url: `/api/img/${id}?v=${Date.now()}` });
});

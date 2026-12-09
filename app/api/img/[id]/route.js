import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';
const nf = () => new Response('Not found', { status: 404 });
export async function GET(_, { params }) {
  const { id } = await params;
  if (!/^[\w-]{1,30}$/.test(id)) return nf();
  try {
    const d = await (await db()).collection('images').findOne({ _id: id });
    if (!d) return nf();
    return new Response(Buffer.from(d.data.buffer).subarray(0, d.data.position), { headers: {
      'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox",
      'Cache-Control': 'public, max-age=31536000, immutable' } });
  } catch { return nf(); }
}

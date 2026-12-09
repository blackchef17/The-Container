import { guard, json, readJson, needOrigin, audit } from '@/lib/security';
import { requireAdmin } from '@/lib/auth';
import { getCfg, saveCfg } from '@/lib/cfg';
import { cleanCfg } from '@/lib/validate';
export const dynamic = 'force-dynamic';
export const GET = guard(async (req) => { await requireAdmin(req); return json({ cfg: await getCfg(true) }); });
export const PUT = guard(async (req) => {
  needOrigin(req); await requireAdmin(req);
  const cfg = cleanCfg(await readJson(req, 60000));
  await saveCfg(cfg); await audit(req, 'settings_saved', `${cfg.items.length} items, ${cfg.zones.length} areas`);
  return json({ cfg });
});

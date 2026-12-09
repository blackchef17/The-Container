import { TZ } from './config';
export function lagosNow() {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const g = (t) => f.find((x) => x.type === t).value;
  return { s: +g('hour') * 3600 + +g('minute') * 60 + +g('second'), d: `${g('year')}-${g('month')}-${g('day')}` };
}
export function getStatus(cfg, t) {
  const p = !!cfg.paused;
  return { paused: p, nowOpen: !p && t.s >= cfg.openH * 3600 && t.s < cfg.closeH * 3600, preOpen: !p && t.s < cfg.cutH * 3600 };
}

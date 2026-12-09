'use client';
import { useEffect, useState } from 'react';
import { lagosNow, getStatus } from './lagos';

export function useStatus(demo, cfg) {
  const [t, setT] = useState(null);
  useEffect(() => { const u = () => setT(lagosNow()); u(); const i = setInterval(u, 1000); return () => clearInterval(i); }, []);
  if (!t) return { ready: false, paused: false, nowOpen: true, preOpen: true, left: '--:--:--', pct: 0, today: null };
  const cut = cfg.cutH * 3600, st = getStatus(cfg, t);
  const r = demo && cut - t.s <= 0 ? 7200 : Math.max(0, cut - t.s);
  const left = [Math.floor(r / 3600), Math.floor((r % 3600) / 60), r % 60].map((x) => String(x).padStart(2, '0')).join(':');
  return { ready: true, paused: st.paused, nowOpen: demo ? !st.paused : st.nowOpen, preOpen: demo ? !st.paused : st.preOpen, left, pct: Math.min(100, (t.s / cut) * 100), today: t.d };
}
export const dayList = (today) => {
  if (!today) return [];
  const b = new Date(today + 'T12:00:00Z');
  return Array.from({ length: 31 }, (_, i) => { const d = new Date(b); d.setUTCDate(d.getUTCDate() + i); return { k: d.toISOString().slice(0, 10), w: d.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }), n: d.getUTCDate(), m: d.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }) }; });
};

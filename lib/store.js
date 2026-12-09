'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
const KEEP = ['cart', 'mode', 'slots', 'days', 'ful', 'zone', 'name', 'phone', 'addr', 'note', 'orderNo', 'waUrl', 'opened'];
const init = { cart: {}, mode: 'now', slots: ['lunch'], days: [], ful: 'delivery', zone: '', name: '', phone: '', addr: '', note: '', demo: false, orderNo: '', waUrl: '', opened: false };

export function StoreProvider({ cfg, children }) {
  const [s, setS] = useState(init), [last, setLast] = useState(null), [hydrated, setH] = useState(false);
  useEffect(() => {
    let l = null, ses = null;
    try { l = JSON.parse(localStorage.getItem('tc_last') || 'null'); ses = JSON.parse(sessionStorage.getItem('tc_session') || 'null'); } catch {}
    setLast(l);
    setS((p) => ({ ...p, ...(l ? { name: l.name || '', phone: l.phone || '', addr: l.addr || '', zone: l.zone || '' } : {}), ...(ses || {}) }));
    setH(true);
  }, []);
  useEffect(() => { if (!hydrated) return; try { sessionStorage.setItem('tc_session', JSON.stringify(Object.fromEntries(KEEP.map((k) => [k, s[k]])))); } catch {} }, [s, hydrated]);

  const set = (patch) => setS((p) => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) }));
  const qty = (id, d) => set((p) => { const n = (p.cart[id] || 0) + d, c = { ...p.cart }; if (n > 0) c[id] = n; else delete c[id]; return { cart: c }; });
  const toggle = (key, v) => set((p) => ({ [key]: p[key].includes(v) ? p[key].filter((x) => x !== v) : [...p[key], v] }));
  const saveLast = () => { const l = { cart: s.cart, name: s.name, phone: s.phone, addr: s.addr, zone: s.zone }; try { localStorage.setItem('tc_last', JSON.stringify(l)); } catch {} setLast(l); };
  const reset = () => set({ cart: {}, days: [], mode: 'now', orderNo: '', waUrl: '', opened: false });
  return <Ctx.Provider value={{ s, set, qty, toggle, last, saveLast, reset, hydrated, cfg }}>{children}</Ctx.Provider>;
}

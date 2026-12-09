'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { N, calc, count, lines, dl, price } from '@/lib/calc';
import { SLOTS } from '@/lib/config';
import { TopBar, Receipt } from '@/components/ui';

export default function Review() {
  const { s, set, saveLast, hydrated, cfg } = useStore(), rt = useRouter(), c = calc(s, cfg), del = s.ful === 'delivery';
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  useEffect(() => { if (hydrated && !count(s.cart)) rt.replace('/menu'); }, [hydrated]);
  // The SERVER re-checks everything, prices the order, issues the order number and writes the invoice text.
  const send = async () => {
    if (busy) return; setBusy(true); setErr('');
    try {
      const { cart, mode, slots, days, ful, zone, name, phone, addr, note } = s;
      const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ s: { cart, mode, slots, days, ful, zone, name, phone, addr, note } }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || 'Could not place your order. Please try again.');
      saveLast(); set({ orderNo: j.no, waUrl: `https://wa.me/${cfg.wa}?text=${encodeURIComponent(j.text)}`, opened: false }); rt.push('/done');
    } catch (e) { setErr(e.message); setBusy(false); }
  };
  return (
    <>
      <TopBar title="Review" back="/details" step="Step 3 of 3 · Confirm" />
      <div className="w">
        <div className="card inv">
          <h2>Invoice</h2>
          <div className="r"><span className="k">Name</span><b>{s.name}</b></div>
          <div className="r"><span className="k">Phone</span><b>{s.phone}</b></div>
          <div className="r"><span className="k">{del ? 'Deliver to' : 'Pick up'}</span><b style={{ textAlign: 'right' }}>{del ? `${s.addr} (${s.zone})` : 'At the shop'}</b></div>
          {c.pre && <><hr /><div className="r"><span className="k">⭐ Pre-order</span><b>{s.slots.map((k) => `${SLOTS[k].e} ${SLOTS[k].n} ${SLOTS[k].t}`).join(', ')}</b></div><div className="r"><span className="k">Days ({s.days.length})</span><b style={{ textAlign: 'right' }}>{[...s.days].sort().map(dl).join(', ')}</b></div></>}
          <hr />
          {lines(s.cart, cfg).map((i) => <div className="r" key={i.id}><span>{s.cart[i.id]} × {i.n}{i.c === 'f' ? ' (portion)' : ''}</span><b>{N(price(i, cfg) * s.cart[i.id])}</b></div>)}
        </div>
        <Receipt c={c} />
        {err && <div className="err">{err}</div>}
        <div className="gap"><button className="btn b full" disabled={busy} onClick={send}>{busy ? 'Placing your order…' : 'Place order on WhatsApp'}</button><button className="btn full" style={{ background: 'var(--card)' }} onClick={() => rt.push('/details')}>← Back</button></div>
      </div>
    </>
  );
}

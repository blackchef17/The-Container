'use client';
import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import { TopBar } from '@/components/ui';

const FLOW = ['new', 'confirmed', 'cooking', 'ready', 'delivered'];
const label = (ful) => [['📩', 'Order received'], ['✅', 'Confirmed'], ['👩‍🍳', 'Being cooked'], ['📦', ful === 'delivery' ? 'On the way' : 'Ready for pickup'], ['🎉', 'Delivered']];

export default function Track() {
  const { s, hydrated } = useStore(), [no, setNo] = useState(''), [l4, setL4] = useState(''), [q, setQ] = useState(null), [o, setO] = useState(null), [err, setErr] = useState('');
  useEffect(() => { if (hydrated) { setNo(s.orderNo || ''); setL4((s.phone || '').replace(/\D/g, '').slice(-4)); } }, [hydrated]);
  useEffect(() => {
    if (!q) return;
    const look = () => fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(q) })
      .then(async (r) => { const j = await r.json(); if (r.ok) { setO(j); setErr(''); } else { setO(null); setErr(j.error); } }).catch(() => {});
    look(); const i = setInterval(look, 20000); return () => clearInterval(i);
  }, [q]);
  const at = o ? FLOW.indexOf(o.status) : -1;
  return (
    <>
      <TopBar title="Track your order" back="/" />
      <div className="w">
        <div className="card">
          <label>Order number<input value={no} onChange={(e) => setNo(e.target.value.toUpperCase())} placeholder="e.g. TC-AB12CD" maxLength={12} /></label>
          <label>Last 4 digits of your phone number<input value={l4} onChange={(e) => setL4(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="0000" /></label>
          <button className="btn b full" onClick={() => setQ({ no, last4: l4 })}>Track</button>
          {err && <div className="err">{err}</div>}
        </div>
        {o && (o.status === 'cancelled'
          ? <div className="note">❌ This order was cancelled. Please contact us on WhatsApp.</div>
          : <div className="card"><b className="sf">{o.paid ? '💚 Paid' : 'Payment: pay on WhatsApp'}</b>
              <div className="tl">{label(o.ful).map(([e, t], i) => <div key={t} className={i <= at ? 'on' + (i === at ? ' cur' : '') : ''}><i>{e}</i>{t}</div>)}</div>
              <p className="hint">This page updates by itself.</p></div>)}
      </div>
    </>
  );
}

'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';

const safe = (u) => typeof u === 'string' && u.startsWith('https://wa.me/');   // never navigate anywhere else, even if storage is tampered with

export default function Done() {
  const { s, reset, hydrated } = useStore(), r = useRouter();
  useEffect(() => {
    if (!hydrated) return;
    if (!safe(s.waUrl)) { r.replace('/'); return; }
    if (s.opened) return;
    const t = setTimeout(() => {
      try { const j = JSON.parse(sessionStorage.getItem('tc_session') || '{}'); j.opened = true; sessionStorage.setItem('tc_session', JSON.stringify(j)); } catch {}
      window.location.href = s.waUrl;
    }, 1500);
    return () => clearTimeout(t);
  }, [hydrated, s.waUrl, s.opened]);
  if (!safe(s.waUrl)) return null;
  return (
    <div className="top" style={{ minHeight: '100vh' }}><div className="w done">
      <div className="ok">✅</div><h1>Order placed!</h1>
      <p className="sub">{s.opened ? 'Your invoice was sent to WhatsApp. If you did not tap send, open it again below.' : 'Opening WhatsApp with your invoice… just tap send.'}</p>
      <p className="sub" style={{ marginTop: -8 }}>Order number <b>{s.orderNo}</b></p>
      <div className="gap">
        <a className="btn" href={s.waUrl} target="_blank" rel="noopener noreferrer">Open WhatsApp</a>
        <Link className="btn b" href="/track">Track my order</Link>
        <button className="btn full" style={{ background: 'var(--card)' }} onClick={() => { reset(); r.push('/'); }}>Start a new order</button>
      </div>
    </div></div>
  );
}

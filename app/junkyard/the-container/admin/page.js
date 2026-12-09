'use client';
import { useCallback, useEffect, useState } from 'react';
import { N, dl } from '@/lib/calc';
import { TZ, SLOTS } from '@/lib/config';

const A = '/api/junkyard';
async function api(url, method = 'GET', body) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong'), { status: r.status });
  return j;
}
const hStr = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
const strH = (s) => { const [a, b] = s.split(':').map(Number); return a + (b || 0) / 60; };
const STAT = { new: '🆕 New', confirmed: '✅ Confirmed', cooking: '👩‍🍳 Cooking', ready: '📦 Ready / on the way', delivered: '🎉 Delivered', cancelled: '❌ Cancelled' };
const waLink = (phone, text) => { let d = phone.replace(/\D/g, ''); if (d.startsWith('0')) d = '234' + d.slice(1); return `https://wa.me/${d}?text=${encodeURIComponent(text)}`; };
const when = (iso) => new Date(iso).toLocaleString('en-GB', { timeZone: TZ, dateStyle: 'medium', timeStyle: 'short' });

export default function Admin() {
  const [auth, setAuth] = useState(null), [pw, setPw] = useState(''), [code, setCode] = useState(''), [cfg, setCfg] = useState(null), [orders, setOrders] = useState([]), [stats, setStats] = useState({ today: 0, sales: 0, new: 0 }), [total, setTotal] = useState(0);
  const [tab, setTab] = useState('orders'), [msg, setMsg] = useState(''), [filter, setFilter] = useState('open'), [page, setPage] = useState(1), [sto, setSto] = useState(null), [log, setLog] = useState([]), [pd, setPd] = useState(365);

  const loadOrders = useCallback((f = filter, p = 1) => api(`${A}/orders?status=${f}&page=${p}`).then((j) => { setOrders((o) => (p > 1 ? [...o, ...j.orders] : j.orders)); setStats(j.stats); setTotal(j.total); setPage(p); }).catch((e) => e.status === 401 && setAuth(false)), [filter]);
  useEffect(() => { api(`${A}/cfg`).then((j) => { setCfg(j.cfg); setAuth(true); }).catch(() => setAuth(false)); }, []);
  useEffect(() => { if (auth) loadOrders(filter, 1); }, [auth, filter]);
  useEffect(() => { if (!auth) return; const i = setInterval(() => loadOrders(filter, 1), 30000); return () => clearInterval(i); }, [auth, filter]);
  useEffect(() => { if (auth && tab === 'security') { api(`${A}/storage`).then(setSto).catch((e) => setMsg(e.message)); api(`${A}/audit`).then((j) => setLog(j.log)).catch(() => {}); } }, [auth, tab]);

  const login = async (e) => { e.preventDefault(); try { await api(`${A}/login`, 'POST', { password: pw, code }); location.reload(); } catch (x) { setMsg(x.message); } };
  const logout = async () => { await api(`${A}/logout`, 'POST').catch(() => {}); location.reload(); };
  const save = async () => { try { const j = await api(`${A}/cfg`, 'PUT', cfg); setCfg(j.cfg); setMsg('Saved ✓ Changes are live on the website.'); } catch (x) { setMsg(x.message); } };
  const setF = (k, v) => setCfg((c) => ({ ...c, [k]: v }));
  const setItem = (i, p) => setCfg((c) => ({ ...c, items: c.items.map((x, j) => (j === i ? { ...x, ...p } : x)) }));
  const setZone = (i, p) => setCfg((c) => ({ ...c, zones: c.zones.map((z, j) => (j === i ? [p[0] ?? z[0], p[1] ?? z[1]] : z)) }));
  const patch = async (no, body) => { try { await api(`${A}/orders`, 'PATCH', { no, ...body }); loadOrders(filter, 1); } catch (x) { setMsg(x.message); } };
  const purge = async () => { if (!confirm(`Permanently delete delivered/cancelled orders older than ${pd} days? Download the CSV first.`)) return; try { const j = await api(`${A}/storage`, 'POST', { action: 'purge', days: Number(pd) }); setMsg(`Deleted ${j.deleted} old orders.`); setSto(await api(`${A}/storage`)); } catch (x) { setMsg(x.message); } };

  // Resize to a square JPEG, then upload. The server re-checks that it really is a JPEG and under 250KB.
  const upload = (file, idx) => {
    const id = cfg.items[idx].id, img = new Image();
    img.onload = async () => {
      const m = Math.min(img.width, img.height), o = Math.min(m, 600), cv = document.createElement('canvas'); cv.width = cv.height = o;
      cv.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, o, o);
      try { const j = await api(`${A}/img`, 'POST', { id, data: cv.toDataURL('image/jpeg', 0.8) }); setItem(idx, { img: j.url }); setMsg('Photo uploaded. Press Save changes.'); } catch (x) { setMsg(x.message); }
    };
    img.src = URL.createObjectURL(file);
  };

  if (auth === null) return <div className="w"><p className="hint" style={{ padding: 40 }}>Loading…</p></div>;
  if (!auth) return (
    <div className="top" style={{ minHeight: '100vh' }}><div className="w"><form className="card" onSubmit={login} style={{ marginTop: 60 }}>
      <h2>Admin sign in</h2>
      <label>Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" autoFocus /></label>
      <label>Authenticator code (only if you turned on 2FA)<input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="123456" /></label>
      {msg && <div className="err">{msg}</div>}<button className="btn b full">Sign in</button></form></div></div>
  );

  const tabs = [['orders', '📦 Orders'], ['menu', '🍽️ Menu'], ['areas', '🛵 Delivery areas'], ['settings', '⚙️ Settings'], ['security', '🛡️ Storage & security']];
  const pctColor = sto ? (sto.pct >= 90 ? '#c0261f' : sto.pct >= 70 ? '#e08a00' : '#1a9d52') : '#1a9d52';
  return (
    <>
      <div className="top"><div className="w adm"><div className="bar"><b className="sf" style={{ fontSize: 24 }}>The Container · Admin</b><button className="pill" onClick={logout}>Sign out</button></div></div></div>
      <div className="w adm">
        <div className="chips">{tabs.map(([k, v]) => <button key={k} className={'chip ' + (tab === k ? 'on' : '')} onClick={() => { setTab(k); setMsg(''); }}>{v}</button>)}</div>

        {tab === 'orders' && <>
          <div className="stats"><div><b>{stats.today}</b>orders today</div><div><b>{N(stats.sales)}</b>sales today</div><div><b>{stats.new}</b>new</div></div>
          <div className="g2"><button className={'chip ' + (filter === 'open' ? 'on' : '')} onClick={() => setFilter('open')}>Active</button><button className={'chip ' + (filter === 'all' ? 'on' : '')} onClick={() => setFilter('all')}>All</button><button className="chip" onClick={() => loadOrders(filter, 1)}>↻ Refresh</button></div>
          {!orders.length && <p className="hint">No orders here yet. New orders appear the moment a customer places them.</p>}
          {orders.map((o) => (
            <div className="card" key={o.no}>
              <div className="r2"><b className="sf">{o.no}</b><span className="hint">{when(o.at)}</span></div>
              <p><b>{o.name}</b> · {o.phone}</p>
              <p>{o.mode === 'pre' ? `⭐ Pre-order · ${o.slots.map((k) => SLOTS[k]?.n).join(' + ')} · ${o.days.length} day(s): ${[...o.days].sort().map(dl).join(', ')}` : '⚡ Order now'}</p>
              <p>{o.ful === 'delivery' ? `🛵 ${o.zone}: ${o.addr}` : '🏪 Pick up'}</p>
              <p className="hint">{o.items.map((i) => `${i.q} × ${i.n}`).join(', ')}{o.note ? ` · Note: ${o.note}` : ''}</p>
              <p><b className="sf">{N(o.c.total)}</b> <span className="badge">{o.paid ? '💚 Paid' : 'Awaiting payment'}</span></p>
              <div className="g2">
                <select className="inp" style={{ width: 'auto' }} value={o.status} onChange={(e) => patch(o.no, { status: e.target.value })}>{Object.entries(STAT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                <button className="btn sm2" onClick={() => patch(o.no, { paid: !o.paid })}>{o.paid ? 'Mark unpaid' : 'Mark paid'}</button>
                <a className="btn b sm2" target="_blank" rel="noopener noreferrer" href={waLink(o.phone, `Hi ${o.name.split(' ')[0]}, this is The Container. Your order ${o.no} is now: ${STAT[o.status].replace(/^\S+ /, '')}. Thank you!`)}>Message on WhatsApp</a>
              </div>
            </div>
          ))}
          {orders.length < total && <button className="btn full" onClick={() => loadOrders(filter, page + 1)}>Load more ({total - orders.length} left)</button>}
        </>}

        {tab === 'menu' && <>
          <p className="hint">Foods are always priced per portion (set it in Settings). Tap a photo to change it.</p>
          {cfg.items.map((it, i) => (
            <div className="card" key={it.id}>
              <div className="g2" style={{ alignItems: 'flex-start', marginTop: 0 }}>
                <label className="ph3" style={{ margin: 0, display: 'grid' }}>{it.img ? <img src={it.img} alt="" /> : (it.e || '🍽️')}<input type="file" accept="image/*" hidden onChange={(e) => e.target.files[0] && upload(e.target.files[0], i)} /></label>
                <div style={{ flex: 1, minWidth: 200, display: 'grid', gap: 8 }}>
                  <input className="inp" value={it.n} maxLength={60} onChange={(e) => setItem(i, { n: e.target.value })} placeholder="Name" />
                  <input className="inp" value={it.d} maxLength={120} onChange={(e) => setItem(i, { d: e.target.value })} placeholder="Short description" />
                </div>
              </div>
              <div className="g2">
                <select className="inp" style={{ width: 'auto' }} value={it.c} onChange={(e) => setItem(i, { c: e.target.value })}><option value="f">Food (per portion)</option><option value="p">Protein</option><option value="d">Drink</option></select>
                {it.c === 'f' ? <span className="badge">{N(cfg.portion)} per portion</span> : <input className="inp" style={{ width: 130 }} type="number" min="0" value={it.p} onChange={(e) => setItem(i, { p: e.target.value })} aria-label="Price" />}
                <label style={{ display: 'flex', gap: 6, alignItems: 'center', margin: 0 }}><input type="checkbox" checked={it.on !== false} onChange={(e) => setItem(i, { on: e.target.checked })} /> Available</label>
                <button className="chip" onClick={() => confirm(`Remove ${it.n}?`) && setCfg((c) => ({ ...c, items: c.items.filter((_, j) => j !== i) }))}>Remove</button>
              </div>
            </div>
          ))}
          <button className="btn full" onClick={() => setCfg((c) => ({ ...c, items: [...c.items, { id: 'i' + Date.now().toString(36), c: 'p', e: '🍽️', n: 'New item', d: '', p: 1000, img: '', on: true }] }))}>+ Add menu item</button>
        </>}

        {tab === 'areas' && <>
          <p className="hint">Delivery fee for each area in Ilorin. Customers pick their area in the cart.</p>
          <div className="card">{cfg.zones.map((z, i) => (
            <div className="g2" key={i} style={{ marginTop: i ? 8 : 0 }}>
              <input className="inp" style={{ flex: 1, minWidth: 150 }} value={z[0]} maxLength={40} onChange={(e) => setZone(i, [e.target.value])} placeholder="Area" />
              <input className="inp" style={{ width: 120 }} type="number" min="0" value={z[1]} onChange={(e) => setZone(i, [undefined, e.target.value])} aria-label="Fee" />
              <button className="chip" onClick={() => setCfg((c) => ({ ...c, zones: c.zones.filter((_, j) => j !== i) }))}>✕</button>
            </div>))}</div>
          <button className="btn full" onClick={() => setCfg((c) => ({ ...c, zones: [...c.zones, ['New area', 1000]] }))}>+ Add area</button>
        </>}

        {tab === 'settings' && <div className="card">
          <label>Food price per portion (₦)<input className="inp" type="number" min="0" value={cfg.portion} onChange={(e) => setF('portion', e.target.value)} /></label>
          <label>Pre-order discount (%)<input className="inp" type="number" min="0" max="50" value={cfg.discPct} onChange={(e) => setF('discPct', e.target.value)} /></label>
          <label>Orders open at<input className="inp" type="time" value={hStr(cfg.openH)} onChange={(e) => setF('openH', strH(e.target.value))} /></label>
          <label>Orders close at<input className="inp" type="time" value={hStr(cfg.closeH)} onChange={(e) => setF('closeH', strH(e.target.value))} /></label>
          <label>Pre-order closes at<input className="inp" type="time" value={hStr(cfg.cutH)} onChange={(e) => setF('cutH', strH(e.target.value))} /></label>
          <label>WhatsApp number for orders (with country code)<input className="inp" value={cfg.wa} onChange={(e) => setF('wa', e.target.value)} /></label>
          <label>Phone shown on the site<input className="inp" value={cfg.phone} onChange={(e) => setF('phone', e.target.value)} /></label>
          <label>Shop address<input className="inp" value={cfg.address} onChange={(e) => setF('address', e.target.value)} /></label>
          <label>Announcement banner (leave empty for none)<input className="inp" maxLength={160} value={cfg.banner} onChange={(e) => setF('banner', e.target.value)} placeholder="e.g. No deliveries to Ganmo today" /></label>
          <label>Automatically delete finished orders older than (days, 0 = keep forever)<input className="inp" type="number" min="0" value={cfg.retentionDays} onChange={(e) => setF('retentionDays', e.target.value)} /></label>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={cfg.paused} onChange={(e) => setF('paused', e.target.checked)} /> Pause all ordering (shows "taking a short break")</label>
        </div>}

        {tab === 'security' && <>
          <div className="card"><b className="sf">Database storage</b>
            {!sto ? <p className="hint">Loading…</p> : <>
              <div className="trk" style={{ background: '#8883', height: 16, margin: '12px 0' }}><i style={{ width: `${Math.min(100, sto.pct)}%`, background: pctColor }} /></div>
              <p><b>{sto.usedMB} MB</b> used of {sto.limitMB} MB ({sto.pct}%)</p>
              <p className="hint">{sto.orders} orders · {sto.images} photos · room for about {sto.roomForOrders.toLocaleString()} more orders{sto.oldest ? ` · oldest order ${when(sto.oldest)}` : ''}</p>
              {sto.pct >= 70 && <div className="err" style={{ background: pctColor }}>{sto.pct >= 90 ? 'Almost full! Download your orders (CSV) and delete old ones now, or upgrade your MongoDB plan.' : 'Getting full. Download a CSV backup and clear old orders soon.'}</div>}
              {sto.purged > 0 && <p className="hint">Auto-clean removed {sto.purged} old orders just now.</p>}
              <div className="g2"><a className="btn b sm2" href={`${A}/export`}>⬇️ Download all orders (CSV)</a></div>
              <label>Delete finished orders older than (days, min 30)<input className="inp" type="number" min="30" value={pd} onChange={(e) => setPd(e.target.value)} /></label>
              <button className="btn sm2" onClick={purge}>Delete old orders</button>
            </>}
          </div>
          <div className="card"><b className="sf">Security log</b><p className="hint">Every sign-in, failed attempt and change. Kept 90 days. If you see failed logins you do not recognise, change your password.</p>
            {log.map((l, i) => <div className="r2" key={i} style={{ padding: '4px 0', borderBottom: '1px dashed #8883', fontSize: 14 }}><span>{l.action.replace(/_/g, ' ')}{l.detail ? ` · ${l.detail}` : ''}</span><span className="hint">{when(l.at)} · {l.ip}</span></div>)}
          </div>
        </>}

        {['menu', 'areas', 'settings'].includes(tab) && <div className="savebar">{msg && <div className="note" style={{ margin: '0 0 8px' }}>{msg}</div>}<button className="btn b full" onClick={save}>Save changes</button></div>}
        {!['menu', 'areas', 'settings'].includes(tab) && msg && <div className="note">{msg}</div>}
      </div>
    </>
  );
}

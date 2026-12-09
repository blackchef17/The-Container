'use client';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { useStatus } from '@/lib/time';
import { N } from '@/lib/calc';
import { SLOTS, fmtH } from '@/lib/config';
import { Logo, CallBtn, Floats, Orb, Stat, Welcome, Footer, Banner } from '@/components/ui';

export default function Home() {
  const { s, set, cfg } = useStore(), st = useStatus(s.demo, cfg), r = useRouter(), o = st.preOpen;
  const pre = () => { set({ mode: 'pre' }); r.push('/menu'); };
  const tick = `PRE-ORDER AND SAVE ${cfg.discPct}% ✦ LUNCH 1–2PM ✦ DINNER 6–7PM ✦ ORDER NOW TILL ${fmtH(cfg.closeH).toUpperCase()} ✦ `;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cfg.address)}`;
  return (
    <div className="hm"><Floats /><div className="w">
      <div className="bar"><Logo /><CallBtn /></div>
      <Banner />
      <div className="hero">
        <Orb />
        <p className="ey">Fresh from the kitchen</p>
        <h1>Pasta, jollof and grills, hot to your door</h1>
        <p className="sub">Jollof, pasta, sharwama, wings and boba. Pick up or delivery across Ilorin.</p>
        <div className="cta"><button className="btn" onClick={() => r.push('/menu')}>See the menu →</button><button className="btn wh" disabled={!o} onClick={pre}>⭐ Pre-order · save {cfg.discPct}%</button></div>
        <p className="sm"><Stat st={st} /></p>
      </div>
      <Welcome />
      <section className="pro">
        <div className="ph2"><div className="stk"><span>{cfg.discPct}%</span><small>OFF</small></div><div><h2>Pre-order and save {cfg.discPct}% on every meal</h2><p>Book ahead, choose your days, and we deliver right on time.</p></div></div>
        <div className="tix">{Object.values(SLOTS).map((x) => <div className="tk" key={x.n}><i>{x.e}</i><b>{x.n}</b><em>Delivered {x.t}</em></div>)}</div>
        <div className="plans"><span>1 day</span><span>2 days</span><span>1 week</span><span>1 month</span></div>
        <p className="eg">Jollof and chicken for a week? <b>You save {N(Math.round((2 * cfg.portion + 1500) * 7 * cfg.discPct / 100))}.</b></p>
        <div className={'cut ' + (o ? '' : 'off')}>
          <div className="ct"><span>{o ? `Pre-order closes at ${fmtH(cfg.cutH)} daily` : 'Pre-order is closed for today'}</span><b>{o ? <><u>{st.left}</u> left</> : 'Opens again at 12:00am'}</b></div>
          <div className="trk"><i style={{ width: `${o ? st.pct : 100}%` }} /></div>
        </div>
        <button className="btn b full" disabled={!o} onClick={pre}>Start a pre-order</button>
        <p className="alt">{o ? 'Need it today?' : 'Hungry now?'} <button className="lnk" onClick={() => r.push('/menu')}>Order now</button>, we take orders {fmtH(cfg.openH)} to {fmtH(cfg.closeH)}.</p>
      </section>
      <section className="card visit"><img src="/shop.jpg" alt="The Container shop front" /><div><h2>Come say hi</h2><p>📍 {cfg.address}</p><p>🕗 Orders {fmtH(cfg.openH)} to {fmtH(cfg.closeH)} daily</p><a className="btn" href={maps} target="_blank" rel="noopener noreferrer" style={{ marginTop: 8 }}>Get directions</a></div></section>
      <div className="mq"><div>{tick.repeat(8)}</div></div>
      <Footer />
    </div></div>
  );
}

'use client';
import Link from 'next/link';
import { useState } from 'react';
import TankerCard from '@/components/TankerCard';
import { cloud } from '@/lib/firebase';
import { useStore } from '@/hooks/useStore';

export default function TankerPage() {
  const { data, addTanker, user } = useStore();
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const waiting = data.q.filter((request) => request.s === 0).length;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const id = await addTanker({ place: fields.place, name: fields.name, phone: fields.phone });
    setBusy(false);
    setMsg(id ? `Saved. Your tracking number is ${id}.` : 'Could not save. Check your details and connection.');
    if (id) form.reset();
  };

  return <div className="app-page tanker-page">
    <header className="page-heading"><div><span className="eyebrow">WATER ACCESS <span className="eyebrow-separator">/</span> KARACHI</span><h1>Tanker requests</h1><p>Submit a delivery request and follow its status from your account.</p></div><Link className="btn ghost" href="/track">Track my requests <span aria-hidden="true">→</span></Link></header>

    <section className="tanker-overview-grid">
      <div className="tanker-intro-panel c"><div className="tanker-intro-art" aria-hidden="true"><span className="tanker-art-glow" /><span className="tanker-art-icon">▰</span><span className="tanker-art-ring" /></div><div><span className="eyebrow">REQUEST TRACKING</span><h2>Keep your request in view.</h2><p>Submit delivery details, then check your request status and queue position here.</p><Link className="text-link" href="/track">View request tracking <span aria-hidden="true">→</span></Link></div></div>
      <div className="queue-summary c"><span className="queue-summary-icon" aria-hidden="true">◷</span><span className="eyebrow">CURRENT QUEUE</span><strong>{waiting.toLocaleString()}</strong><p>{waiting === 1 ? 'request waiting' : 'requests waiting'}</p><small>Based on signed-in request queue data. This is not a delivery-time estimate.</small></div>
    </section>

    <div className="tanker-content-grid">
      <form className="c workflow-form tanker-form" onSubmit={submit}>
        <div className="form-section-heading"><span className="form-step">01</span><div><h2>Delivery details</h2><p>Enter the location where water is needed.</p></div></div>
        <label>Delivery area or address<input name="place" required minLength={5} placeholder="Area, street or nearby landmark" autoComplete="street-address" /></label>
        <div className="form-two-col"><label>Your name<input name="name" required maxLength={80} autoComplete="name" placeholder="Full name" /></label><label>Mobile number<input name="phone" required pattern="03[0-9]{9}" placeholder="03XXXXXXXXX" inputMode="numeric" autoComplete="tel" /></label></div>
        <div className="privacy-note"><span aria-hidden="true">◇</span><p><strong>Private request details</strong><br />Your contact information is available only to authorized administrators handling tanker requests.</p></div>
        <p className="form-message" role="status">{msg}</p>
        {cloud && !user ? <div className="auth-gate"><span>Sign in to save and privately track your request.</span><Link className="btn" href="/login">Sign in to continue <span aria-hidden="true">→</span></Link></div> : <button className="form-submit" disabled={busy}>{busy ? 'Saving request…' : 'Submit tanker request'} <span aria-hidden="true">→</span></button>}
      </form>

      <section className="tanker-requests"><div className="section-heading compact-heading"><div><span className="eyebrow">YOUR REQUESTS</span><h2>Request history</h2></div></div>
        {cloud && !user ? <div className="empty-state c"><span className="empty-mark" aria-hidden="true">◷</span><strong>Sign in to view requests</strong><p>Your tanker request history is private to your account.</p><Link className="text-link" href="/login">Sign in <span aria-hidden="true">→</span></Link></div>
          : data.t.length ? <div className="request-list">{data.t.map((request) => <TankerCard key={request.id} t={request} all={data.q} />)}</div>
            : <div className="empty-state c"><span className="empty-mark" aria-hidden="true">◷</span><strong>No tanker requests yet</strong><p>Requests you submit will appear here with their tracking status.</p></div>}
      </section>
    </div>
  </div>;
}

'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import CategoryChart from '@/components/CategoryChart';
import ReportCard from '@/components/ReportCard';
import Stats from '@/components/Stats';
import TankerCard from '@/components/TankerCard';
import { useStore } from '@/hooks/useStore';
import { cloud } from '@/lib/firebase';

export default function Admin() {
  const { data, setStatus, isAdmin, error } = useStore();
  const demo = !cloud && process.env.NODE_ENV !== 'production';
  const [ok, setOk] = useState(false);
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [search, setSearch] = useState('');
  const filteredReports = useMemo(() => data.r.filter((report) => `${report.id} ${report.cat} ${report.place} ${report.desc}`.toLowerCase().includes(search.toLowerCase())), [data.r, search]);

  if (cloud && !isAdmin) return <div className="app-page">
    <header className="page-heading"><div><span className="eyebrow">RESTRICTED WORKSPACE</span><h1>Administration</h1><p>Authorized administrator access is required to manage report and tanker statuses.</p></div></header>
    <div className="auth-gate-card c"><span className="gate-icon" aria-hidden="true">◇</span><h2>Administrator access only</h2><p>Access is checked against your Firebase account’s administrator record. Sign in with an authorized account to continue.</p><Link className="btn" href="/login">Go to account sign in <span aria-hidden="true">→</span></Link></div>
  </div>;

  if (!cloud && !demo) return <div className="app-page"><div className="inline-alert" role="status">Administration requires Firebase to be configured.</div></div>;

  if (demo && !ok) return <div className="app-page">
    <header className="page-heading"><div><span className="eyebrow">LOCAL DEMONSTRATION</span><h1>Admin access</h1><p>This passcode only gates the browser demo; it is not production security.</p></div></header>
    <form className="c demo-admin-form" onSubmit={(e) => { e.preventDefault(); if (demo && pass === 'demo123') setOk(true); else setErr('Wrong passcode. Try again.'); }}>
      <span className="gate-icon" aria-hidden="true">◇</span><h2>Enter demo passcode</h2>
      <label>Passcode<input type="password" required value={pass} onChange={(e) => setPass(e.target.value)} /></label>
      <p className="err" role="alert">{err}</p><button className="form-submit">Open demo administration <span aria-hidden="true">→</span></button>
    </form>
  </div>;

  return <div className="app-page admin-page">
    <header className="page-heading"><div><span className="eyebrow"><i /> ADMINISTRATOR WORKSPACE <span className="eyebrow-separator">/</span> OPERATIONS</span><h1>Operations control</h1><p>Review community reports and update request statuses.</p></div><div className="heading-actions"><span className="model-badge"><i /> {cloud ? 'FIREBASE ADMIN' : 'LOCAL DEMO'}</span>{demo && <button className="ghost compact-button" onClick={() => { setOk(false); setPass(''); }}>Lock demo</button>}</div></header>
    <div className="admin-access-note c"><span className="admin-shield" aria-hidden="true">◇</span><div><strong>Administrator scope</strong><p>Production access is controlled by the Firebase <code>admins</code> collection. This workspace only exposes report and tanker status updates supported by current security rules.</p></div></div>
    {error && <div className="inline-alert" role="status"><span aria-hidden="true">!</span>{error}</div>}
    <section className="dashboard-section"><div className="section-heading"><div><span className="eyebrow">OPERATIONAL OVERVIEW</span><h2>Community reports</h2></div></div><Stats reports={data.r} /></section>
    <section className="admin-analytics-grid"><div className="section-heading"><div><span className="eyebrow">ISSUE BREAKDOWN</span><h2>Reports by category</h2></div></div><CategoryChart reports={data.r} /></section>
    <section className="tracking-section">
      <div className="section-heading"><div><span className="eyebrow">REVIEW &amp; UPDATE</span><h2>Water issue reports</h2><p>Change a report’s status to update its map marker and tracking view.</p></div><span className="filter-count">{filteredReports.length} of {data.r.length}</span></div>
      <label className="admin-search"><span aria-hidden="true">⌕</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ID, category, area or description" aria-label="Search reports" /></label>
      {filteredReports.length ? <div className="report-grid">{filteredReports.map((report) => <ReportCard key={report.id} r={report} onStatus={(status) => setStatus('r', report.id, status)} />)}</div> : <div className="empty-state c"><strong>{data.r.length ? 'No reports match this search' : 'No reports to manage yet'}</strong><p>{data.r.length ? 'Try a different search term.' : 'Community submissions will appear here.'}</p></div>}
    </section>
    <section className="tracking-section">
      <div className="section-heading"><div><span className="eyebrow">SERVICE REQUESTS</span><h2>Tanker queue</h2><p>Update dispatch progress. Contact details are shown only in this authorized admin workspace.</p></div></div>
      {data.t.length ? <div className="request-list">{data.t.map((request) => <TankerCard key={request.id} t={request} all={data.q} onStatus={(status) => setStatus('t', request.id, status)} />)}</div> : <div className="empty-state c"><span className="empty-mark" aria-hidden="true">◷</span><strong>No tanker requests to manage</strong><p>New authorized requests will appear in this queue.</p></div>}
    </section>
  </div>;
}

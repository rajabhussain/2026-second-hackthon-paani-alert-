'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import ReportCard from '@/components/ReportCard';
import TankerCard from '@/components/TankerCard';
import { useStore } from '@/hooks/useStore';
import { cloud } from '@/lib/firebase';
import { CATS, STATUS } from '@/types';

export default function Track() {
  const { data, user, error } = useStore();
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const mine = useMemo(() => (item: { uid?: string }) => !cloud || item.uid === user?.uid, [user]);

  if (cloud && !user) return <div className="app-page">
    <header className="page-heading"><div><span className="eyebrow">PRIVATE REQUESTS</span><h1>Track your requests</h1><p>Sign in to see reports and tanker requests associated with your account.</p></div></header>
    <div className="auth-gate-card c"><span className="gate-icon" aria-hidden="true">◉</span><h2>Your activity, in one place.</h2><p>Request details and tanker contact information are restricted to their owners and authorized administrators.</p><Link className="btn" href="/login">Sign in to continue <span aria-hidden="true">→</span></Link></div>
  </div>;

  const reports = data.r.filter(mine).filter((report) => (!category || report.cat === category) && (!status || STATUS[report.s] === status));
  const tankers = data.t.filter(mine);
  const openReports = data.r.filter(mine).filter((report) => report.s < 2).length;
  const waitingTankers = tankers.filter((request) => request.s === 0).length;

  return <div className="app-page tracking-page">
    <header className="page-heading"><div><span className="eyebrow">PERSONAL WORKSPACE <span className="eyebrow-separator">/</span> TRACKING</span><h1>My requests</h1><p>Check the latest status of issues and service requests you submitted.</p></div><Link className="btn ghost" href="/report">＋ New report</Link></header>
    {error && <div className="inline-alert" role="status"><span aria-hidden="true">!</span>{error}</div>}
    <div className="tracking-summary-grid"><div className="tracking-summary c"><span className="summary-icon summary-icon-cyan" aria-hidden="true">⌁</span><div><small>MY REPORTS IN PROGRESS</small><strong>{openReports}</strong></div><Link href="#my-reports">View reports <span>→</span></Link></div><div className="tracking-summary c"><span className="summary-icon summary-icon-aqua" aria-hidden="true">◷</span><div><small>TANKERS WAITING</small><strong>{waitingTankers}</strong></div><Link href="#my-tankers">View queue <span>→</span></Link></div></div>

    <section className="tracking-section" id="my-reports">
      <div className="section-heading"><div><span className="eyebrow">PRIVATE TO YOUR ACCOUNT</span><h2>Water issue reports</h2><p>These details are shown only for reports associated with your account.</p></div></div>
      <div className="filter-toolbar c"><label>Category<select aria-label="Filter reports by category" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{CATS.map((item) => <option key={item}>{item}</option>)}</select></label><label>Status<select aria-label="Filter reports by status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{STATUS.map((item) => <option key={item}>{item}</option>)}</select></label><span className="filter-count">{reports.length} {reports.length === 1 ? 'report' : 'reports'}</span></div>
      {reports.length ? <div className="report-grid">{reports.map((report) => <ReportCard key={report.id} r={report} />)}</div> : <div className="empty-state c"><span className="empty-mark" aria-hidden="true">⌁</span><strong>{data.r.some(mine) ? 'No reports match these filters' : 'No reports submitted yet'}</strong><p>{data.r.some(mine) ? 'Try a different category or status.' : 'Create a report to follow its status and location.'}</p>{!data.r.some(mine) && <Link className="btn ghost" href="/report">Report a water issue <span aria-hidden="true">→</span></Link>}</div>}
    </section>

    <section className="tracking-section" id="my-tankers">
      <div className="section-heading"><div><span className="eyebrow">TANKER SERVICE</span><h2>My tanker requests</h2><p>Queue positions are based on requests currently marked as waiting.</p></div><Link className="text-link" href="/tanker">Request a tanker <span aria-hidden="true">→</span></Link></div>
      {tankers.length ? <div className="request-list">{tankers.map((request) => <TankerCard key={request.id} t={request} all={data.q} />)}</div> : <div className="empty-state c"><span className="empty-mark" aria-hidden="true">◷</span><strong>No tanker requests yet</strong><p>Submit a request to see its status here.</p><Link className="btn ghost" href="/tanker">Request a tanker <span aria-hidden="true">→</span></Link></div>}
    </section>
  </div>;
}

'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import ReportCard from '@/components/ReportCard';
import Stats from '@/components/Stats';
import { useStore } from '@/hooks/useStore';

const WaterNetwork = dynamic(() => import('@/components/WaterNetwork'), {
  ssr: false,
  loading: () => <div className="net network-loading">Loading network visualization…</div>,
});

export default function Home() {
  const { data, error } = useStore();
  const openReports = data.r.filter((report) => report.s < 2).length;

  return <div className="app-page home-page">
    <section className="home-hero">
      <div className="home-hero-copy">
        <span className="eyebrow"><i /> KARACHI · WATER RESPONSE PLATFORM</span>
        <h1>Every drop.<br /><span>Seen. Reported. Resolved.</span></h1>
        <p>Bring Karachi’s water issues into focus. Report leaks, flooded streets and broken pipes, then follow progress from your community to a fix.</p>
        <div className="home-actions">
          <Link className="btn" href="/report">Report a water issue <span aria-hidden="true">→</span></Link>
          <Link className="btn ghost" href="/map">Explore Karachi map <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="hero-proof"><span className="hero-proof-dot" /><span>Community reports, mapped across Karachi</span><span className="hero-proof-divider" /><Link href="/dashboard">Open command centre <span aria-hidden="true">→</span></Link></div>
      </div>
      <div className="home-visual">
        <div className="visual-topline"><span><i /> NETWORK MODEL</span><span>ILLUSTRATIVE · NOT LIVE TELEMETRY</span></div>
        <div className="home-network"><WaterNetwork /></div>
        <div className="visual-callout visual-callout-left"><span className="callout-pulse" /><span><strong>Water network</strong><small>Interactive 3D visualization</small></span></div>
        <div className="visual-callout visual-callout-right"><span className="callout-icon">⌖</span><span><strong>Karachi</strong><small>Community powered</small></span></div>
        <div className="visual-glow" aria-hidden="true" />
      </div>
    </section>

    <section className="home-overview">
      <div className="section-heading"><div><span className="eyebrow">COMMUNITY PULSE</span><h2>Water issues, in view.</h2></div><span className="data-note"><i /> Based on submitted reports</span></div>
      {error && <p className="err" role="status">{error}</p>}
      <Stats reports={data.r} />
      <div className="overview-bottom">
        <div className="overview-note c"><span className="overview-note-icon" aria-hidden="true">↗</span><div><strong>{openReports} open reports</strong><p>Issues marked new or in progress across community submissions.</p></div><Link href="/track" aria-label="Track your reports">→</Link></div>
        <Link href="/map" className="overview-map-link"><span className="map-link-symbol" aria-hidden="true">⌖</span><span><strong>Explore the live report map</strong><small>View submitted reports on Karachi’s real map</small></span><span aria-hidden="true">↗</span></Link>
      </div>
    </section>

    <section className="home-steps">
      <div className="section-heading"><div><span className="eyebrow">FROM SIGNAL TO SOLUTION</span><h2>A clearer path to a fix.</h2></div><p>One shared view helps residents and responders stay on the same page.</p></div>
      <div className="steps-grid">
        {[
          ['01', 'Report the issue', 'Add a category, description and map location. Photos are optional.'],
          ['02', 'See it on the map', 'Reports appear at their submitted Karachi coordinates with a clear status.'],
          ['03', 'Follow progress', 'Track your own reports and tanker requests from your account.'],
        ].map(([num, title, description]) => <article className="step-card c" key={num}>
          <span className="step-number">{num}</span><span className="step-arrow" aria-hidden="true">↗</span>
          <h3>{title}</h3><p>{description}</p>
        </article>)}
      </div>
    </section>

    <section className="home-recent">
      <div className="section-heading"><div><span className="eyebrow">LATEST COMMUNITY ACTIVITY</span><h2>Recent reports</h2></div><Link className="text-link" href="/map">Open GIS map <span aria-hidden="true">→</span></Link></div>
      {data.r.length ? <div className="report-grid">{data.r.slice(-3).reverse().map((report) => <ReportCard key={report.id} r={report} />)}</div> : <div className="empty-state c"><span className="empty-mark" aria-hidden="true">⌖</span><strong>No community reports yet</strong><p>Be the first to add a water issue to the map.</p><Link className="btn ghost" href="/report">Create the first report <span aria-hidden="true">→</span></Link></div>}
    </section>

    <section className="home-bottom-cta c">
      <span className="cta-orbit" aria-hidden="true">◉</span><div><span className="eyebrow">BETTER VISIBILITY. BETTER RESPONSE.</span><h2>Help make every issue count.</h2><p>Submit a report or request a tanker and keep your request within reach.</p></div>
      <div className="home-actions"><Link className="btn" href="/report">Report a problem <span aria-hidden="true">→</span></Link><Link className="btn ghost" href="/tanker">Request a tanker</Link></div>
    </section>
    <footer className="site-footer"><div><strong>PAANI <span>ALERT</span></strong><small>Community visibility for Karachi’s water challenges.</small></div><div><Link href="/report">Report</Link><Link href="/map">GIS map</Link><Link href="/tanker">Tanker requests</Link><Link href="/login">Account</Link></div><small>Community-submitted data · Karachi, Pakistan</small></footer>
  </div>;
}

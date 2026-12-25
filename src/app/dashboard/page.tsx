'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Analytics from '@/components/Analytics';
import MapPanel from '@/components/MapPanel';
import ReportCard from '@/components/ReportCard';
import Stats from '@/components/Stats';
import { useStore } from '@/hooks/useStore';
import { cloud } from '@/lib/firebase';

const WaterNetwork = dynamic(() => import('@/components/WaterNetwork'), {
  ssr: false,
  loading: () => <div className="net network-loading">Loading network visualization…</div>,
});

export default function Dashboard() {
  const { data, user, error } = useStore();
  const unresolved = data.r.filter((report) => report.s < 2);
  const categories = [
    ['Water leakage', 'LEAKAGE'],
    ['Flooded street', 'FLOODING'],
    ['Broken pipe', 'PIPE DAMAGE'],
  ] as const;

  return <div className="app-page dashboard-page">
    <header className="page-heading dashboard-heading">
      <div><span className="eyebrow"><i /> COMMAND CENTRE <span className="eyebrow-separator">/</span> KARACHI</span><h1>Water network overview</h1>
        <p>Community-submitted reports and the current request queue, in one place.</p></div>
      <div className="heading-actions"><span className="data-note"><i />{cloud ? 'Firestore connected' : 'Local demo data'}</span><Link className="btn" href="/report">＋ Report an issue</Link></div>
    </header>

    {error && <div className="inline-alert" role="status"><span aria-hidden="true">!</span>{error}</div>}

    <section className="dashboard-top-grid" aria-label="Water network visualization and overview">
      <div className="network-panel c">
        <div className="panel-heading"><div><span className="eyebrow">INFRASTRUCTURE MODEL</span><h2>Water distribution network</h2></div><span className="model-badge"><i /> ILLUSTRATIVE</span></div>
        <div className="dashboard-network"><WaterNetwork /></div>
        <div className="network-legend"><span><i className="legend-pipe" /> Pipeline visualization</span><span><i className="legend-flow" /> Animated flow</span><small>Illustrative model · not real-time pipe or sensor data</small></div>
      </div>
      <aside className="dashboard-summary">
        <div className="summary-card c"><span className="summary-icon summary-icon-cyan" aria-hidden="true">◉</span><small>OPEN COMMUNITY REPORTS</small><strong>{unresolved.length.toLocaleString()}</strong><span>New or in progress</span><Link href="/track">Track your requests <b>→</b></Link></div>
        <div className="summary-card c"><span className="summary-icon summary-icon-aqua" aria-hidden="true">⌖</span><small>REPORT LOCATIONS</small><strong>{data.r.length.toLocaleString()}</strong><span>Submitted to the map</span><Link href="/map">Explore GIS map <b>→</b></Link></div>
        <div className="summary-footnote"><span className="data-pulse" />{user ? `Signed in as ${user.email}` : 'Community reports are visible on the public map.'}</div>
      </aside>
    </section>

    <section className="dashboard-section" id="live">
      <div className="section-heading"><div><span className="eyebrow">CITIZEN REPORTS</span><h2>Live monitoring</h2><p>Status totals update with submitted reports.</p></div><Link className="text-link" href="/map">View all on map <span aria-hidden="true">↗</span></Link></div>
      <Stats reports={data.r} />
      <div className="monitor-grid">{categories.map(([category, label]) => {
        const matching = data.r.filter((report) => report.cat === category);
        const active = matching.filter((report) => report.s < 2).length;
        return <article className="monitor-card c" key={category}>
          <span className="monitor-indicator" aria-hidden="true"><i /></span><div className="monitor-label">{label}</div>
          <strong>{active.toLocaleString()}</strong><span className="monitor-description">Unresolved reports</span>
          <div className="monitor-track"><i style={{ width: `${matching.length ? Math.max(8, (active / matching.length) * 100) : 0}%` }} /></div>
          <small>{matching.length.toLocaleString()} total {matching.length === 1 ? 'report' : 'reports'}</small>
        </article>;
      })}</div>
    </section>

    <section className="dashboard-section" aria-label="Karachi report map">
      <div className="section-heading"><div><span className="eyebrow">GEOGRAPHIC VIEW</span><h2>Karachi incident map</h2><p>Real OpenStreetMap tiles with community report coordinates.</p></div><Link className="text-link" href="/map">Open full map <span aria-hidden="true">↗</span></Link></div>
      <div className="map-panel c"><MapPanel /></div>
    </section>

    <section className="dashboard-section" id="analytics">
      <div className="section-heading"><div><span className="eyebrow">REPORT TRENDS</span><h2>Analytics</h2><p>Summaries calculated from submitted community data.</p></div></div>
      <Analytics data={data} signedOut={cloud && !user} />
    </section>

    <section className="dashboard-section">
      <div className="section-heading"><div><span className="eyebrow">SENSOR CONNECTIVITY</span><h2>Water quality</h2><p>Sensor readings require connected hardware and a configured data source.</p></div><span className="model-badge muted-badge">NO SENSORS CONNECTED</span></div>
      <div className="sensor-grid">{['pH', 'Turbidity', 'Total dissolved solids', 'Residual chlorine'].map((sensor) =>
        <article className="sensor-card c" key={sensor}><span className="sensor-symbol" aria-hidden="true">⌁</span><span>{sensor}</span><strong>—</strong><small><i /> No sensor connected</small></article>)}</div>
    </section>

    <section className="dashboard-section">
      <div className="section-heading"><div><span className="eyebrow">RECENT ACTIVITY</span><h2>Latest reports</h2><p>Citizen-submitted issues ordered by recent submission.</p></div><Link className="text-link" href="/track">Track requests <span aria-hidden="true">→</span></Link></div>
      {data.r.length ? <div className="report-grid">{data.r.slice(-4).reverse().map((report) => <ReportCard key={report.id} r={report} />)}</div> : <div className="empty-state c"><span className="empty-mark" aria-hidden="true">⌖</span><strong>No reports to monitor</strong><p>Community reports will appear here once submitted.</p><Link className="btn ghost" href="/report">Submit a report <span aria-hidden="true">→</span></Link></div>}
    </section>
  </div>;
}

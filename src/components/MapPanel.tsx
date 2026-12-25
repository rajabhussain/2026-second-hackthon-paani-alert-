'use client';
import Link from 'next/link';
import { useState } from 'react';
import { CATS, STATUS } from '@/types';
import { useStore } from '@/hooks/useStore';
import ReportMap from '@/components/ReportMap';
import ReportCard from '@/components/ReportCard';

export default function MapPage() {
  const { data, error } = useStore();
  const [cat, setCat] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState('');
  const [queryText, setQueryText] = useState('');
  const [point, setPoint] = useState<[number, number]>();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const list = data.r.filter((report) => (!cat || report.cat === cat) && (!status || STATUS[report.s] === status));

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&bounded=1&viewbox=66.65,25.2,67.6,24.7&q=${encodeURIComponent(queryText)}`);
      if (!response.ok) throw new Error(`Place search failed (${response.status})`);
      const [hit] = await response.json();
      if (hit) setPoint([+hit.lat, +hit.lon]); else setMessage('No place found in Karachi. Try a nearby road or area.');
    } catch {
      setMessage('Search is unavailable. Try again shortly.');
    } finally {
      window.setTimeout(() => setBusy(false), 1100);
    }
  };

  const locate = () => {
    if (!navigator.geolocation) { setMessage('Location services are not available in this browser.'); return; }
    navigator.geolocation.getCurrentPosition(
      (position) => { setPoint([position.coords.latitude, position.coords.longitude]); setMessage('Map centered on your current location.'); },
      () => setMessage('Location permission was not given.'),
      { timeout: 8000 },
    );
  };

  return <div className="app-page map-page">
    <header className="page-heading"><div><span className="eyebrow"><i /> GIS EXPLORER <span className="eyebrow-separator">/</span> KARACHI</span><h1>Community water map</h1><p>Explore real map tiles and reports at their submitted geographic coordinates.</p></div><Link className="btn" href="/report">＋ Add a report</Link></header>

    <section className="map-workspace c">
      <div className="map-search-toolbar">
        <form className="map-search-form" onSubmit={search}><label className="map-search-input"><span aria-hidden="true">⌕</span><input aria-label="Search location" placeholder="Search a road or area in Karachi" required value={queryText} onChange={(e) => setQueryText(e.target.value)} /><button type="submit" disabled={busy} aria-label="Search Karachi">{busy ? '…' : 'Search'}</button></label>
        <button type="button" className="ghost map-locate-button" onClick={locate}><span aria-hidden="true">◎</span> My location</button></form>
        <small className="map-privacy-note">Your location is only used to center this map and is not saved. Search text is sent to OpenStreetMap.</small>
      </div>
      <div className="map-controls-row"><div className="filter-selects"><label>ISSUE TYPE<select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{CATS.map((category) => <option key={category}>{category}</option>)}</select></label><label>REPORT STATUS<select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{STATUS.map((item) => <option key={item}>{item}</option>)}</select></label></div>
        <span className="map-result-count"><i />{list.length} {list.length === 1 ? 'report' : 'reports'} on map</span></div>
      {(message || error) && <p role="status" className="map-feedback">{message || error}</p>}
      <div className="map-canvas-wrap"><div className="map-canvas-heading"><span><i /> LIVE GIS VIEW</span><span>OPENSTREETMAP · © CONTRIBUTORS</span></div><ReportMap reports={list} onSelect={setSelected} point={point} /></div>
      <div className="map-legend"><span><i className="legend-new" /> New</span><span><i className="legend-progress" /> In progress</span><span><i className="legend-resolved" /> Resolved</span><small>Report pins reflect submitted coordinates.</small></div>
    </section>

    {list.filter((report) => report.id === selected).map((report) => <section className="map-selected-report" key={report.id}><div className="section-heading compact-heading"><div><span className="eyebrow">SELECTED MAP REPORT</span><h2>Report details</h2></div><button type="button" className="ghost compact-button" onClick={() => setSelected('')}>Close details</button></div><ReportCard r={report} /></section>)}
    {!list.length && <div className="empty-state c map-empty"><span className="empty-mark" aria-hidden="true">⌖</span><strong>No reports match these filters</strong><p>Change the category or status filters, or submit a new community report.</p><Link className="text-link" href="/report">Submit a report <span aria-hidden="true">→</span></Link></div>}
  </div>;
}

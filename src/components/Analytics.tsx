'use client';
import { useState } from 'react';
import { CATS, TANKER_STATUS, Data } from '@/types';
const time = (v: any): number => v?.toMillis?.() ?? (typeof v === 'number' ? v : 0);
function Bars({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return <div className="c analytics-card"><div className="analytics-card-heading"><span className="eyebrow">REPORT DATA</span><h3>{title}</h3></div>{rows.length ? <div className="analytics-bars">{rows.map(([label, n]) =>
    <div className="bar" key={label}><span>{label}</span><i><u style={{ width: `${(n / max) * 100}%` }} /></i><strong>{n}</strong></div>)}</div> : <p><small>No data yet.</small></p>}</div>;
}
export default function Analytics({ data, signedOut }: { data: Data; signedOut: boolean }) {
  const [range, setRange] = useState<'7' | '30' | 'all'>('7');
  const today = new Date().setHours(0, 0, 0, 0), day = 86_400_000;
  const datedReports = data.r.map((report) => ({ report, created: time(report.createdAt) })).filter(({ created }) => created > 0);
  const earliest = datedReports.length ? Math.min(...datedReports.map(({ created }) => created)) : today - 6 * day;
  const rangeStart = range === 'all' ? earliest : Math.max(earliest, today - (Number(range) - 1) * day);
  const rangeLength = Math.max(day, today + day - rangeStart);
  const visibleReports = datedReports.filter(({ created }) => created >= rangeStart).map(({ report }) => report);
  const daily = Array.from({ length: 7 }, (_, i): [string, number] => {
    const from = rangeStart + rangeLength * i / 7;
    const until = rangeStart + rangeLength * (i + 1) / 7;
    const label = new Date(from).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    return [label, datedReports.filter(({ created }) => created >= from && created < until).length];
  });
  const areas: Record<string, number> = {};
  visibleReports.forEach((r) => { const a = r.place.split(',').pop().trim(); areas[a] = (areas[a] || 0) + 1; });
  const rate = data.r.length ? Math.round((data.r.filter((r) => r.s === 2).length / data.r.length) * 100) : 0;
  return <div className="analytics-wrap">
    <div className="analytics-toolbar"><div><span className="eyebrow">TIME WINDOW</span><strong>{visibleReports.length} reports in view</strong></div>
      <div className="range-switch" role="group" aria-label="Analytics date range">
        {([['7', '7 days'], ['30', '30 days'], ['all', 'All time']] as const).map(([value, label]) =>
          <button type="button" key={value} className={range === value ? 'selected' : ''} aria-pressed={range === value} onClick={() => setRange(value)}>{label}</button>)}
      </div>
    </div>
    <div className="analytics-grid">
      <Bars title="Report activity" rows={daily} />
      <Bars title={`Categories · ${range === 'all' ? 'all time' : `last ${range} days`}`} rows={CATS.map((category) => [category, visibleReports.filter((r) => r.cat === category).length])} />
      <div className="c analytics-card resolution-card"><div className="analytics-card-heading"><span className="eyebrow">ALL SUBMISSIONS</span><h3>Resolution rate</h3></div><div className="ring" style={{ background: `conic-gradient(var(--acc) ${rate}%, #15345c 0)` }}><span>{data.r.length ? `${rate}%` : 'No data'}</span></div><p>{data.r.filter((r) => r.s === 2).length} resolved of {data.r.length} reports</p></div>
      <Bars title="Reports by area" rows={Object.entries(areas).sort((a, b) => b[1] - a[1]).slice(0, 5)} />
      {signedOut ? <div className="c analytics-card"><div className="analytics-card-heading"><span className="eyebrow">TANKER REQUESTS</span><h3>Queue overview</h3></div><p><small>Sign in to see request counts.</small></p></div>
        : <Bars title="Tanker request status" rows={TANKER_STATUS.map((status, i) => [status, data.q.filter((t) => t.s === i).length])} />}
    </div>
  </div>;
}

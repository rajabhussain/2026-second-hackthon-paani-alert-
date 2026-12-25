'use client';
import { useEffect, useState } from 'react';
import { animate } from 'framer-motion';
import { STATUS, Report } from '@/types';
function Count({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => animate(0, to, { duration: 0.9, onUpdate: (v) => setN(Math.round(v)) }).stop, [to]);
  return <div className="n">{n}</div>;
}
export default function Stats({ reports }: { reports: Report[] }) {
  const items: [string, number][] = [['Total reports', reports.length], ...STATUS.map((s, i): [string, number] => [s, reports.filter((r) => r.s === i).length])];
  return <div className="stat-grid">{items.map(([label, n], i) => <div className="stat-card c" key={label}>
    <span className={`stat-icon stat-icon-${i}`} aria-hidden="true">{['◉', '●', '◷', '✓'][i]}</span>
    <span className="stat-label">{label}</span><Count to={n} /><small>{i === 0 ? 'All community submissions' : i === 3 ? 'Marked resolved' : `${label} reports`}</small>
  </div>)}</div>;
}

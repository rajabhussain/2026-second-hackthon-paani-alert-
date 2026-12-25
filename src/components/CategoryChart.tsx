import { CATS, Report } from '@/types';
export default function CategoryChart({ reports }: { reports: Report[] }) {
  return <div className="c category-chart"><div className="analytics-card-heading"><span className="eyebrow">ALL SUBMISSIONS</span><h3>Issue categories</h3></div>{CATS.map((c) => {
    const n = reports.filter((r) => r.cat === c).length;
    return <div className="category-chart-row" key={c}><div><span>{c}</span><strong>{n}</strong></div><span className="category-chart-track"><i style={{ width: `${(n / (reports.length || 1)) * 100}%` }} /></span></div>;
  })}</div>;
}

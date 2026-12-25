import { COLORS, STATUS, Report } from '@/types';
import StatusSelect from './StatusSelect';
export default function ReportCard({ r, onStatus }: { r: Report; onStatus?: (s: number) => void }) {
  return <div className="c">
    <article className="report-card-content">
      <div className="report-card-top"><span className="report-category-icon" aria-hidden="true">⌁</span><span className="report-id">{r.id}</span>{r.sample && <span className="sample-badge">Sample data</span>}</div>
      <h3>{r.cat}</h3>
      <span className="status-pill" style={{ '--status-color': COLORS[r.s] } as React.CSSProperties}><i />{STATUS[r.s]}</span>
      <div className="report-card-details"><span className="report-location" aria-label="Reported area">⌖ {r.place}</span><p>{r.desc}</p></div>
      {r.photo && <img className="report-photo" src={r.photo} alt={`Photo attached to report ${r.id}`} />}
      {onStatus && <label className="admin-status-field">Update status<StatusSelect options={STATUS} value={r.s} onChange={onStatus} /></label>}
    </article>
  </div>;
}

import { TANKER_STATUS, Tanker } from '@/types';
import StatusSelect from './StatusSelect';
export default function TankerCard({ t, all, onStatus }: { t: Tanker; all: { id: string; s: number }[]; onStatus?: (s: number) => void }) {
  const pos = all.filter((x) => x.s === 0).findIndex((x) => x.id === t.id) + 1;
  return <div className="c"><article className="tanker-card-content">
    <div className="tanker-card-top"><span className="tanker-icon" aria-hidden="true">▰</span><span className="report-id">{t.id}</span><span className="status-pill tanker-status-pill" style={{ '--status-color': ['#ffc55e', '#58d9f4', '#64e5c4'][t.s] } as React.CSSProperties}><i />{TANKER_STATUS[t.s]}</span></div>
    <h3>Water tanker request</h3>
    <p className="report-location">⌖ {t.place}</p>
    {t.s === 0 && pos > 0 && <div className="queue-position"><span>QUEUE POSITION</span><strong>#{pos}</strong><small>Among requests currently waiting</small></div>}
    {onStatus && <div className="admin-private-details"><p><strong>Requester</strong>{t.name}</p><p><strong>Contact</strong>{t.phone}</p><label className="admin-status-field">Update status<StatusSelect options={TANKER_STATUS} value={t.s} onChange={onStatus} /></label></div>}
  </article>
  </div>;
}

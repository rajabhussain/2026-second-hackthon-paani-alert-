import type { Data } from '@/types';
// Local demo mode only. Older sample rows are dropped.
export function load(): Data {
  try {
    const d = JSON.parse(localStorage.getItem('paani'));
    const r = d.r.filter((x) => !x.sample), t = d.t.filter((x) => !x.sample);
    return { r, t, q: t };
  } catch { return { r: [], t: [], q: [] }; }
}
export function save(d: Data): boolean {
  try { localStorage.setItem('paani', JSON.stringify({ r: d.r, t: d.t })); return true; } catch { return false; }
}

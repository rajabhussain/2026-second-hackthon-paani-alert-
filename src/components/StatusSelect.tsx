export default function StatusSelect({ options, value, onChange }: { options: string[]; value: number; onChange: (s: number) => void }) {
  return <select aria-label="Status" value={value} onChange={(e) => onChange(+e.target.value)}>{options.map((o, i) => <option key={o} value={i}>{o}</option>)}</select>;
}

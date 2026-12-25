'use client';
import Link from 'next/link';
import { useState } from 'react';
import ReportMap from '@/components/ReportMap';
import { cloud } from '@/lib/firebase';
import { useStore } from '@/hooks/useStore';
import { resizeImage } from '@/services/image';
import { CATS } from '@/types';

export default function ReportPage() {
  const { addReport, user } = useStore();
  const [photo, setPhoto] = useState('');
  const [msg, setMsg] = useState('');
  const [pos, setPos] = useState({ lat: '24.86', lng: '67.01' });
  const [busy, setBusy] = useState(false);

  const locate = () => {
    if (!confirm('Use your GPS position to place the report pin? The pin is visible to anyone using the map.')) return;
    const no = () => setMsg('Location unavailable. Enter the coordinates by hand.');
    if (!navigator.geolocation) return no();
    setMsg('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      (p) => { setPos({ lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) }); setMsg('Location added.'); },
      no,
      { timeout: 8000 },
    );
  };

  const analyze = async () => {
    setMsg('Analyzing photo…');
    try {
      const res = await fetch('/api/analyze', { method: 'POST', headers: { Authorization: `Bearer ${user ? await user.getIdToken() : ''}` }, body: JSON.stringify({ image: photo }) });
      const result = await res.json();
      setMsg(result.error || `${result.issue}. Urgency: ${result.urgency}. ${result.explanation} Next: ${[result.nextSteps].flat().join(' ')}`);
    } catch {
      setMsg('Analysis failed. You can still submit the report.');
    }
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    setMsg('Saving your report…');
    const id = await addReport({ cat: fields.cat, place: fields.place, desc: fields.desc, lat: +pos.lat, lng: +pos.lng, photo });
    setBusy(false);
    setMsg(id ? `Saved. Your tracking number is ${id}.` : 'Could not save. Check your connection and try again.');
    if (id) { form.reset(); setPhoto(''); }
  };

  return <div className="app-page">
    <header className="page-heading"><div><span className="eyebrow">COMMUNITY REPORTING <span className="eyebrow-separator">/</span> KARACHI</span><h1>Report a water issue</h1><p>Share what you see. Add a location so the issue can be found.</p></div><Link className="btn ghost" href="/track">Track my requests <span aria-hidden="true">→</span></Link></header>
    <div className="report-layout">
      <form className="c workflow-form" onSubmit={submit}>
        <div className="form-section-heading"><span className="form-step">01</span><div><h2>Issue details</h2><p>Tell us what’s happening and where.</p></div></div>
        <label>Issue category<select name="cat">{CATS.map((category) => <option key={category}>{category}</option>)}</select></label>
        <label>Area or nearest address<input name="place" required minLength={3} placeholder="e.g. Clifton Block 5" autoComplete="street-address" /></label>

        <div className="form-section-heading location-heading"><span className="form-step">02</span><div><h2>Pin the location</h2><p>Drag by selecting a point on the map.</p></div></div>
        <div className="map-toolbar"><span><i /> KARACHI · OPENSTREETMAP</span><button type="button" className="ghost compact-button" onClick={locate}>◎ Use my location</button></div>
        <div className="form-map"><ReportMap point={[+pos.lat, +pos.lng]} onPick={(lat, lng) => setPos({ lat: lat.toFixed(5), lng: lng.toFixed(5) })} /></div>
        <div className="coordinate-readout"><span>LAT <strong>{pos.lat}</strong></span><span>LNG <strong>{pos.lng}</strong></span><small>Tap the map to adjust the pin.</small></div>

        <div className="form-section-heading location-heading"><span className="form-step">03</span><div><h2>What did you notice?</h2><p>Keep the description focused on the issue.</p></div></div>
        <label>Description<textarea name="desc" required minLength={10} placeholder="Describe the leak, flooding or pipe damage…" rows={4} /></label>
        <label>Photo <span className="optional-label">OPTIONAL</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const file = e.target.files?.[0]; if (file) resizeImage(file).then((image) => { setPhoto(image); setMsg('Photo attached.'); }, () => setMsg('Choose a readable JPG, PNG or WebP image under 8 MB.')); }} /></label>
        {photo && <div className="photo-preview"><img src={photo} alt="Preview of your attached report photo" /><span>Photo attached · metadata removed</span><button type="button" className="auth-text-button" onClick={() => setPhoto('')}>Remove</button></div>}
        {photo && <button type="button" className="ghost" onClick={analyze}>✧ Analyze photo with AI</button>}
        <div className="privacy-note"><span aria-hidden="true">◇</span><p><strong>Protect your privacy</strong><br />Reports, descriptions, photos and map pins are public. Don’t include house numbers, faces or phone numbers.</p></div>
        <p className="form-message" role="status">{msg}</p>
        {cloud && !user ? <Link className="btn" href="/login">Sign in to submit <span aria-hidden="true">→</span></Link> : <button className="form-submit" disabled={busy}>{busy ? 'Saving report…' : 'Submit report'} <span aria-hidden="true">→</span></button>}
      </form>

      <aside className="workflow-aside">
        <div className="aside-card c"><span className="eyebrow">WHAT HAPPENS NEXT</span><h2>From your report to a response.</h2>
          <ol className="workflow-list"><li><i>01</i><span><strong>Report received</strong><small>Your issue appears on the public map.</small></span></li><li><i>02</i><span><strong>Progress tracked</strong><small>Follow status updates from your account.</small></span></li><li><i>03</i><span><strong>Issue resolved</strong><small>Reports are marked resolved by an administrator.</small></span></li></ol>
        </div>
        <div className="aside-card c privacy-aside"><span className="privacy-icon">◇</span><h3>Public by design</h3><p>Location and report details are shared to help the community see local water issues. Leave personal details out.</p></div>
      </aside>
    </div>
  </div>;
}

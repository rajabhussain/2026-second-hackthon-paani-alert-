'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { cloud } from '@/lib/firebase';
const links = [
  ['/dashboard', 'Overview', 'M3 3h8v8H3zM13 3h8v5h-8zM13 12h8v9h-8zM3 15h8v6H3z'],
  ['/dashboard#live', 'Monitoring', 'M2 12h4l3-8 5 16 3-8h5'],
  ['/track', 'Reports', 'M6 3h9l4 4v14H6zM9 12h7M9 16h7'],
  ['/map', 'GIS map', 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15'],
  ['/tanker', 'Tankers', 'M2 7h12v10H2zM14 10h4l3 3v4h-7M6 19v-2M17 19v-2'],
  ['/dashboard#analytics', 'Analytics', 'M4 20V10M10 20V4M16 20v-7M22 20H2'],
  ['/admin', 'Admin', 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'],
  ['/login', 'Account', 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-4 4-6 8-6s7 2 8 6'],
];
export default function Nav() {
  const path = usePathname();
  const [hash, setHash] = useState('');
  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener('hashchange', updateHash);
    return () => window.removeEventListener('hashchange', updateHash);
  }, [path]);
  if (path === '/login') return null;
  return <nav className="app-nav" aria-label="Main">
    <Link className="nav-brand" href="/">
      <span className="nav-brand-icon" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 3C16 10 8 18 8 25a12 12 0 0 0 24 0C32 18 24 10 20 3Z" /><path d="M14 26a6 6 0 0 0 6 6" /></svg></span>
      <span>PAANI <strong>ALERT</strong><small>SMART WATER NETWORK</small></span>
    </Link>
    <span className="nav-section-label">WORKSPACE</span>
    <div className="nav-links">{links.map(([href, label, d]) =>
      <Link key={label} href={href} onClick={() => setHash(href.includes('#') ? href.slice(href.indexOf('#')) : '')} className={href === path ? (hash ? '' : 'on') : href === `${path}${hash}` ? 'on' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg><span>{label}</span>{label === 'Monitoring' && <i className="nav-live-dot" />}</Link>)}</div>
    <div className="nav-status"><span className="nav-live-dot" /><span><strong>Data source</strong><small>{cloud ? 'Firebase configuration set' : 'Local browser demo'}</small></span></div>
    <Link className="nav-account" href="/login"><span className="nav-account-icon" aria-hidden="true">PA</span><span><strong>Account</strong><small>Profile &amp; security</small></span><span className="nav-account-arrow" aria-hidden="true">↗</span></Link>
  </nav>;
}

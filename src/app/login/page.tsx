'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { useStore } from '@/hooks/useStore';
import { auth, cloud } from '@/lib/firebase';

type AuthMode = 'sign-in' | 'sign-up' | 'reset';

function Watermark() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 3C16 10 8 18 8 25a12 12 0 0 0 24 0C32 18 24 10 20 3Z" />
      <path d="M14 26a6 6 0 0 0 6 6" />
    </svg>
  );
}

export default function Login() {
  const { user } = useStore();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [mode, setMode] = useState<AuthMode>('sign-in');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const changeMode = (next: AuthMode) => {
    setMode(next);
    setMsg('');
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMsg('');
    setBusy(true);
    try {
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email);
        setMsg('If an account exists for that address, password reset instructions are on the way.');
      } else if (mode === 'sign-up') {
        await createUserWithEmailAndPassword(auth, email, pass);
      } else {
        await signInWithEmailAndPassword(auth, email, pass);
      }
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (mode === 'reset') {
        setMsg('We could not send a reset email right now. Check the address and try again.');
      } else if (mode === 'sign-up' && code === 'auth/email-already-in-use') {
        setMsg('An account may already exist for this email. Try signing in or resetting your password.');
      } else if (mode === 'sign-up' && code === 'auth/weak-password') {
        setMsg('Choose a password with at least 8 characters.');
      } else if (mode === 'sign-in' && (code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password')) {
        setMsg('Email or password is incorrect.');
      } else {
        setMsg(mode === 'sign-up' ? 'Could not create your account. Please check your details and try again.' : 'Could not sign in. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setMsg('');
    try {
      await signOut(auth);
    } catch {
      setMsg('Could not sign out. Please try again.');
    }
  };

  const resetSignedInPassword = async () => {
    if (!user?.email) {
      setMsg('A verified email address is required to send a password reset link.');
      return;
    }
    setMsg('');
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, user.email);
      setMsg('Password reset instructions have been sent to your account email.');
    } catch {
      setMsg('Could not send password reset instructions. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const title = mode === 'sign-up' ? 'Create your account' : mode === 'reset' ? 'Reset your password' : 'Welcome back';
  const description = mode === 'sign-up'
    ? 'Join Karachi residents making water issues visible.'
    : mode === 'reset'
      ? 'We’ll email you a secure link to choose a new password.'
      : 'Sign in to report issues and follow their progress.';

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <header className="auth-header">
          <Link className="auth-brand" href="/" aria-label="PAANI ALERT home">
            <span className="auth-brand-mark"><Watermark /></span>
            <span>PAANI <strong>ALERT</strong></span>
          </Link>
          <nav className="auth-nav" aria-label="Account navigation">
            <Link href="/">Home</Link>
            <Link href="/dashboard">Command centre</Link>
            <Link href="/map">Karachi map</Link>
          </nav>
          <Link className="auth-header-cta" href="/report">Report an issue <span aria-hidden="true">↗</span></Link>
        </header>

        <section className="auth-panel" aria-label="Account sign in">
          <div className="auth-grid" aria-hidden="true" />
          <div className="auth-content">
            <div className="auth-intro">
              <span className="auth-eyebrow"><span /> KARACHI WATER RESPONSE</span>
              <h1>{user ? 'You’re connected.' : title}</h1>
              <p>{user ? 'Your account is ready to help keep Karachi’s water network in view.' : description}</p>
            </div>

            <div className="auth-columns">
              <section className="auth-form-wrap" aria-label="Account access">
                {!cloud ? (
                  <>
                    <div className="auth-form auth-preview" aria-label="Sign in form preview">
                      <label htmlFor="account-email-preview">Email address</label>
                      <div className="auth-input-wrap">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
                        <input id="account-email-preview" type="email" placeholder="you@example.com" disabled />
                      </div>
                      <div className="auth-label-row"><label htmlFor="account-password-preview">Password</label></div>
                      <div className="auth-input-wrap">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></svg>
                        <input id="account-password-preview" type="password" placeholder="Enter your password" disabled />
                      </div>
                      <button className="auth-submit" type="button" disabled>Sign in to PAANI ALERT <span aria-hidden="true">→</span></button>
                    </div>
                    <div className="auth-config" role="status">
                      <span className="auth-config-icon" aria-hidden="true">i</span>
                      <div>
                        <strong>Firebase is not configured</strong>
                        <p>Account access is unavailable in local demo mode. Add your Firebase project settings to <code>.env.local</code> to enable sign-in.</p>
                        <Link href="/">Continue to the demo <span aria-hidden="true">→</span></Link>
                      </div>
                    </div>
                  </>
                ) : user ? (
                  <div className="auth-account-settings">
                    <span className="eyebrow">PROFILE</span>
                    <div className="auth-signed-in">
                      <span className="auth-user-avatar" aria-hidden="true">{user.email?.[0]?.toUpperCase() || 'P'}</span>
                      <div>
                        <small>SIGNED IN AS</small>
                        <strong>{user.email}</strong>
                      </div>
                    </div>
                    <div className="auth-security-card"><span className="security-lock" aria-hidden="true">◇</span><div><strong>Account security</strong><p>Reset your password using a secure link sent to your email.</p></div></div>
                    <div className="auth-notification-card"><span aria-hidden="true">◉</span><div><strong>Notifications</strong><small>Not configured for this project</small></div></div>
                    <button type="button" className="auth-secondary-button" disabled={busy} onClick={resetSignedInPassword}>{busy ? 'Sending reset link…' : 'Send password reset link'}</button>
                    <button type="button" className="auth-secondary-button auth-signout-button" onClick={logout}>Sign out</button>
                    <p className="auth-message" role="status">{msg}</p>
                  </div>
                ) : (
                  <>
                    <form className="auth-form" onSubmit={submit}>
                      <label htmlFor="account-email">Email address</label>
                      <div className="auth-input-wrap">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
                        <input
                          id="account-email"
                          type="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>

                      {mode !== 'reset' && (
                        <>
                          <div className="auth-label-row">
                            <label htmlFor="account-password">Password</label>
                            {mode === 'sign-in' && (
                              <button type="button" className="auth-text-button" onClick={() => changeMode('reset')}>Forgot password?</button>
                            )}
                          </div>
                          <div className="auth-input-wrap">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></svg>
                            <input
                              id="account-password"
                              type="password"
                              autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
                              placeholder={mode === 'sign-up' ? 'At least 8 characters' : 'Enter your password'}
                              required
                              minLength={mode === 'sign-up' ? 8 : undefined}
                              value={pass}
                              onChange={(e) => setPass(e.target.value)}
                            />
                          </div>
                        </>
                      )}

                      <p className="auth-message" role="status">{msg}</p>
                      <button className="auth-submit" disabled={busy} type="submit">
                        {busy ? 'Please wait…' : mode === 'sign-up' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in to PAANI ALERT'}
                        <span aria-hidden="true">→</span>
                      </button>
                    </form>

                    <div className="auth-switch">
                      {mode === 'reset' ? (
                        <button type="button" className="auth-text-button" onClick={() => changeMode('sign-in')}>Back to sign in</button>
                      ) : (
                        <>
                          <span>{mode === 'sign-up' ? 'Already have an account?' : 'New to PAANI ALERT?'}</span>
                          <button type="button" className="auth-text-button" onClick={() => changeMode(mode === 'sign-up' ? 'sign-in' : 'sign-up')}>
                            {mode === 'sign-up' ? 'Sign in' : 'Create an account'}
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </section>

              <aside className="auth-aside">
                <div className="auth-orb" aria-hidden="true"><Watermark /></div>
                <span className="auth-aside-kicker">ONE CITY. SHARED RESPONSIBILITY.</span>
                <h2>Every drop deserves a response.</h2>
                <p>Make water problems easier to see, report and resolve across Karachi.</p>
                <div className="auth-feature-list">
                  <div><span aria-hidden="true">01</span><span><strong>Pinpoint the problem</strong><small>Place reports on the Karachi map.</small></span></div>
                  <div><span aria-hidden="true">02</span><span><strong>Follow every update</strong><small>Keep track from report to resolution.</small></span></div>
                </div>
                <Link className="auth-map-link" href="/map">Explore the live map <span aria-hidden="true">↗</span></Link>
              </aside>
            </div>
          </div>
          <div className="auth-footer"><span>PAANI ALERT <i /> BUILT FOR KARACHI</span><Link href="/">Back to home <span aria-hidden="true">↗</span></Link></div>
        </section>
      </div>
    </div>
  );
}

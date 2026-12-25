'use client';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, doc, getDoc, onSnapshot, orderBy, query, serverTimestamp, updateDoc, where, writeBatch, setDoc } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { auth, db, storage, cloud } from '@/lib/firebase';
import type { Data, Report, Tanker } from '@/types';
import { load, save } from '@/services/storage';

const newId = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`.toUpperCase();
const rows = (s: any) => s.docs.map((d: any) => ({ ...d.data(), id: d.id }));

export function useStore() {
  const [data, setData] = useState<Data>({ r: [], t: [], q: [] });
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setAdmin] = useState(false);
  const [error, setError] = useState('');
  const fail = () => setError('Could not load data. Check your connection and Firebase rules.');

  useEffect(() => {
    if (!cloud) { setData(load()); return; }
    const a = onAuthStateChanged(auth, async (u) => {
      setUser(u); setAdmin(false);
      if (u) setAdmin((await getDoc(doc(db, 'admins', u.uid))).exists());
    });
    const r = onSnapshot(query(collection(db, 'reports'), orderBy('createdAt')), (s) => setData((d) => ({ ...d, r: rows(s) })), fail);
    return () => { a(); r(); };
  }, []);

  useEffect(() => {
    if (!cloud) return;
    if (!user) { setData((d) => ({ ...d, t: [], q: [] })); return; }
    const mine = isAdmin ? collection(db, 'tankers') : query(collection(db, 'tankers'), where('uid', '==', user.uid));
    const t = onSnapshot(mine, (s) => setData((d) => ({ ...d, t: rows(s) })), fail);
    const q = onSnapshot(query(collection(db, 'queue'), orderBy('createdAt')), (s) => setData((d) => ({ ...d, q: rows(s) })), fail);
    return () => { t(); q(); };
  }, [user, isAdmin]);

  const local = (d: Data) => { if (!save(d)) return false; setData(d); return true; };

  return {
    data, user, isAdmin, error,
    async addReport(x: Omit<Report, 'id' | 's'>): Promise<string | null> {
      const id = newId('PA');
      if (!cloud) { const d = load(); return local({ ...d, r: [...d.r, { ...x, id, s: 0, createdAt: Date.now() }] }) ? id : null; }
      if (!user) return null;
      try {
        let photo = '';
        if (x.photo) {
          const file = ref(storage, `reports/${user.uid}/${id}.jpg`);
          await uploadString(file, x.photo, 'data_url');
          photo = await getDownloadURL(file);
        }
        await setDoc(doc(db, 'reports', id), { ...x, photo, uid: user.uid, s: 0, createdAt: serverTimestamp() });
        return id;
      } catch { return null; }
    },
    async addTanker(x: Omit<Tanker, 'id' | 's'>): Promise<string | null> {
      const id = newId('TK');
      if (!cloud) { const d = load(), t = [...d.t, { ...x, id, s: 0, createdAt: Date.now() }]; return local({ ...d, t, q: t }) ? id : null; }
      if (!user) return null;
      try {
        const b = writeBatch(db);
        b.set(doc(db, 'tankers', id), { ...x, uid: user.uid, s: 0, createdAt: serverTimestamp() });
        b.set(doc(db, 'queue', id), { s: 0, createdAt: serverTimestamp() });
        await b.commit();
        return id;
      } catch { return null; }
    },
    async setStatus(kind: 'r' | 't', id: string, s: number) {
      if (!cloud) { const d = load(), next = { ...d, [kind]: d[kind].map((x) => (x.id === id ? { ...x, s } : x)) }; local({ ...next, q: next.t }); return; }
      try {
        if (kind === 'r') await updateDoc(doc(db, 'reports', id), { s });
        else { const b = writeBatch(db); b.update(doc(db, 'tankers', id), { s }); b.update(doc(db, 'queue', id), { s }); await b.commit(); }
      } catch { setError('Status was not saved. You may not have permission.'); }
    },
  };
}

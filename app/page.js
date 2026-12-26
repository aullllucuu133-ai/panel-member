'use client';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, dbf } from '../lib/firebase';
import Dashboard from './Dashboard';
const isi = (e) => Object.fromEntries(new FormData(e.target));

export default function Page() {
  const [user, setUser] = useState(null);
  const [cek, setCek] = useState(true);
  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setCek(false); }), []);
  if (cek) return null;
  return <main>{user ? <Dashboard key={user.uid} uid={user.uid} /> : <Masuk />}</main>;
}

function Masuk() {
  const [daftar, setDaftar] = useState(false);
  const [pesan, setPesan] = useState('');
  async function kirim(e) {
    e.preventDefault();
    setPesan('');
    const { email, password, nama } = isi(e);
    try {
      if (daftar) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(dbf, 'profiles', cred.user.uid), {
          nama, peran: 'member', status: 'pending', kadaluarsa: null, dibuat: serverTimestamp(),
        });
        setPesan('Akun dibuat, tunggu persetujuan owner.');
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) { setPesan(terjemah(err.code)); }
  }
  return (
    <form className="card" onSubmit={kirim}>
      <h1 style={{ color: 'var(--merah)' }}>PANEL</h1>
      {daftar && <input name="nama" placeholder="Nama" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength={6} required />
      <button>{daftar ? 'Daftar' : 'Masuk'}</button>
      <button type="button" className="alt" onClick={() => setDaftar(!daftar)}>
        {daftar ? 'Sudah punya akun' : 'Buat akun baru'}
      </button>
      {pesan && <p>{pesan}</p>}
    </form>
  );
}
function terjemah(kode) {
  const peta = {
    'auth/email-already-in-use': 'Email sudah terdaftar',
    'auth/invalid-email': 'Email tidak valid',
    'auth/weak-password': 'Password minimal 6 karakter',
    'auth/invalid-credential': 'Email atau password salah',
  };
  return peta[kode] || kode;
}

'use client';
import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { auth, dbf } from '../lib/firebase';
import Tools from './Tools';

export default function Dashboard({ uid }) {
  const [p, setP] = useState(null);
  const [tab, setTab] = useState('dashboard');
  const [antrian, setAntrian] = useState([]);

  async function muat() {
    const a = await getDoc(doc(dbf, 'profiles', uid));
    if (!a.exists()) return;
    const data = a.data();
    setP(data);
    if (data.peran === 'owner') {
      const q = query(collection(dbf, 'profiles'), where('status', '==', 'pending'));
      const b = await getDocs(q);
      setAntrian(b.docs.map((d) => ({ id: d.id, ...d.data() })));
    }
  }
  useEffect(() => { muat(); }, []);
  if (!p) return <p>Memuat…</p>;

  const kadaluarsa = p.kadaluarsa?.toDate ? p.kadaluarsa.toDate() : (p.kadaluarsa ? new Date(p.kadaluarsa) : null);
  const sudahLewat = kadaluarsa && kadaluarsa < new Date();

  async function setujui(id, hari) {
    const tgl = new Date(); tgl.setDate(tgl.getDate() + hari);
    await updateDoc(doc(dbf, 'profiles', id), { status: 'aktif', kadaluarsa: tgl.toISOString() });
    muat();
  }

  return <>
    <section className="card kartu-profil">
      <img className="avatar" src={p.foto || 'https://api.dicebear.com/7.x/identicon/svg?seed=' + uid} alt="" />
      <div>
        <b>{p.nama}</b>
        <div className="label">{p.peran === 'owner' ? 'Owner' : 'Member'} · {p.status === 'aktif' ? 'Aktif' : 'Menunggu persetujuan'}</div>
        <div className="label">
          Kadaluarsa: {kadaluarsa ? kadaluarsa.toLocaleDateString('id-ID') : '-'}
          {sudahLewat && ' (sudah habis)'}
        </div>
      </div>
    </section>

    <nav>
      <button className={tab === 'dashboard' ? 'aktif' : ''} onClick={() => setTab('dashboard')}>Dashboard</button>
      <button className={tab === 'tools' ? 'aktif' : ''} onClick={() => setTab('tools')}>Tools</button>
    </nav>

    {tab === 'dashboard' && <section className="card">
      {p.peran === 'owner' ? <>
        <h3>Persetujuan member</h3>
        {antrian.length === 0 && 'Tidak ada yang menunggu.'}
        {antrian.map((m) => (
          <div className="baris" key={m.id}>
            <span>{m.nama}</span>
            <button onClick={() => setujui(m.id, 30)}>Setujui (30 hari)</button>
          </div>
        ))}
      </> : <p>Akun kamu {p.status === 'aktif' ? 'aktif' : 'sedang ditinjau owner'}.</p>}
    </section>}

    {tab === 'tools' && (
      p.status === 'aktif' && !sudahLewat
        ? <Tools />
        : <section className="card">Masa aktif berakhir atau belum disetujui. Hubungi owner.</section>
    )}

    <button className="alt" onClick={() => signOut(auth)}>Keluar</button>
  </>;
}

'use client';
import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';

export default function Tools() {
  const [sub, setSub] = useState('qr');
  return <section className="card">
    <nav>
      <button className={sub === 'qr' ? 'aktif' : ''} onClick={() => setSub('qr')}>Generate QR</button>
      <button className={sub === 'tt' ? 'aktif' : ''} onClick={() => setSub('tt')}>TikTok Downloader</button>
    </nav>
    {sub === 'qr' ? <GenerateQR /> : <TiktokDownloader />}
  </section>;
}

function GenerateQR() {
  const [teks, setTeks] = useState('');
  return <div style={{ display: 'grid', gap: 10 }}>
    <input placeholder="Tulis teks atau link" value={teks} onChange={(e) => setTeks(e.target.value)} />
    {teks && <div style={{ display: 'grid', justifyItems: 'center' }}><QRCodeSVG value={teks} size={220} /></div>}
  </div>;
}

function TiktokDownloader() {
  const [link, setLink] = useState('');
  const [hasil, setHasil] = useState(null);
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState('');

  async function proses(e) {
    e.preventDefault();
    setSibuk(true); setPesan(''); setHasil(null);
    try {
      const r = await fetch('https://www.tikwm.com/api/?url=' + encodeURIComponent(link));
      const j = await r.json();
      if (j.code !== 0 || !j.data) throw new Error('Link tidak valid atau video privat');
      setHasil(j.data);
    } catch (err) { setPesan(err.message); }
    setSibuk(false);
  }
  return <form style={{ display: 'grid', gap: 10 }} onSubmit={proses}>
    <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Tempel link TikTok" required />
    <button disabled={sibuk}>{sibuk ? 'Memproses…' : 'Download'}</button>
    {pesan && <p>{pesan}</p>}
    {hasil && <div style={{ display: 'grid', gap: 8 }}>
      <p>{hasil.title}</p>
      <a className="alt" style={{ textAlign: 'center', padding: 12, border: '1px solid var(--merah)', borderRadius: 8 }}
         href={hasil.play} target="_blank" rel="noreferrer">Buka video tanpa watermark</a>
    </div>}
  </form>;
}

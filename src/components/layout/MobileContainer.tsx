import { useState, type ReactNode } from 'react'
import { Compass, RotateCw, Smartphone } from 'lucide-react'

export function MobileContainer({ children }: { children: ReactNode }) {
  const [hint, setHint] = useState(false)
  return <main className="mobile-container w-screen h-[100dvh] flex items-center justify-center bg-neutral-950 overflow-hidden select-none">
    <div className="game-viewport aspect-video">{children}</div>
    <div className="rotate-overlay portrait:flex landscape:hidden">
      <div className="rotate-brand"><Compass /><span>EKSPEDISI RIMBA</span></div>
      <div className="rotate-illustration"><Smartphone /><RotateCw /></div>
      <span className="eyebrow">PERSIAPAN SEBELUM BERANGKAT</span>
      <h1>Petualangan butuh<br />sudut pandang baru.</h1>
      <p>Putar HP kamu ke posisi mendatar (Landscape) untuk memulai ekspedisi</p>
      <button className="button primary" onClick={() => setHint(previous => !previous)}><RotateCw />{hint ? 'Mengerti, siap berangkat!' : 'Cara memutar layar'}</button>
      {hint && <p className="rotation-hint" role="status">Aktifkan Rotasi Otomatis di pengaturan cepat HP, lalu putar perangkat ke samping.</p>}
      <span className="rotate-footer">ALAM ADALAH RUANG KELAS KITA.</span>
    </div>
  </main>
}

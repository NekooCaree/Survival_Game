import { useState, type FormEvent } from 'react'
import { ArrowRight, BookOpen, Compass, Flag, Leaf, LogOut, Mountain, ShieldCheck, Trophy, UserRound, Volume2, VolumeX } from 'lucide-react'
import { normalizeUsername, validUsername } from '../../hooks/useAuth'
import type { Grade, Student } from '../../types/game'
import { SafeImage } from '../ui/SafeImage'
import { RouteProgress } from '../game/RouteProgress'

type Props = { students: Student[]; currentStudent: Student | null; onStart: (username: string, grade: Grade) => void; onSwitch: () => void; onLeaderboard: () => void; onGuide: () => void; muted: boolean; onMute: () => void; storageAvailable: boolean }
export function StartScreen({ students, currentStudent, onStart, onSwitch, onLeaderboard, onGuide, muted, onMute, storageAvailable }: Props) {
  const [username, setUsername] = useState(currentStudent?.username ?? '')
  const [grade, setGrade] = useState<Grade>(currentStudent?.grade ?? 8)
  const [error, setError] = useState('')
  const knownStudent = students.find(student => normalizeUsername(student.username) === normalizeUsername(username))
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!validUsername(username)) { setError('Isi 2–20 huruf/angka, spasi, titik, - atau _.'); return }
    setError('')
    onStart(username, knownStudent?.grade ?? grade)
  }
  const switchAccount = () => { onSwitch(); setUsername(''); setError('') }
  return <section className="start-screen">
    <SafeImage src="/assets/backgrounds/bg_tittle.webp" alt="" className="screen-background" fallback={<span />} />
    <div className="start-shade" />
    <header className="start-header">
      <div className="brand"><span className="brand-symbol"><Compass /></span><div>EKSPEDISI RIMBA<small>JURNAL PETUALANG MUDA</small></div></div>
      <nav className="start-navigation" aria-label="Menu utama">
        {currentStudent && <button className="text-button switch-account" onClick={switchAccount}><LogOut /><span>Ganti Akun</span></button>}
        <button className="text-button" onClick={onGuide}><BookOpen /><span>Panduan bermain</span></button>
        <button className="text-button" onClick={onLeaderboard}><Trophy /><span>Papan peringkat</span></button>
        <button className="icon-button light" onClick={onMute} aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}>{muted ? <VolumeX /> : <Volume2 />}</button>
      </nav>
    </header>
    <div className="start-content">
      <div className="hero-copy">
        <div className="hero-kicker"><span /> BELAJAR IPA. JELAJAHI ALAM.</div>
        <h1>EKSPEDISI<br /><span>RIMBA</span><i><Mountain /> SURVIVAL IPA</i></h1>
        <p>Alam adalah ruang kelasmu.<br />Gunakan sains, hadapi tantangan,<br className="desktop-break" /> dan temukan jalan menuju puncak.</p>
        <div className="hero-meta"><span><Leaf /> IPA SMP Kelas 7–9</span><span><Flag /> 5 pos pendakian</span></div>
      </div>
      <div className="start-card">
        <div className="card-topline"><span className="eyebrow">KARTU PENDAKI</span><span className="small-compass"><Compass /></span></div>
        <h2>{knownStudent ? 'Kembali ke alam.' : 'Siap menjelajah?'}</h2>
        <p className="card-intro">{knownStudent ? `Selamat datang kembali, ${knownStudent.username}!` : 'Daftarkan langkah pertamamu di sini.'}</p>
        {knownStudent && <div className="returning-stats"><span><Flag />{knownStudent.expeditions} ekspedisi selesai</span><span><Trophy />{knownStudent.bestScore} skor terbaik</span></div>}
        <form onSubmit={submit} noValidate>
          <div className="form-field"><label htmlFor="username">Nama petualang <span>/ username</span></label><div className="input-wrap"><UserRound /><input id="username" name="username" autoComplete="username" placeholder="Contoh: Budi_8A" maxLength={20} value={username} onChange={event => { setUsername(event.target.value); setError('') }} aria-invalid={!!error} aria-describedby={error ? 'username-error' : undefined} /></div>{error && <span className="field-error" id="username-error" role="alert">{error}</span>}</div>
          {knownStudent ? <div className="known-grade"><span>Kelas {knownStudent.grade}</span><small>Sesuai akun tersimpan</small></div> : <fieldset className="grade-field"><legend>Kelas kamu</legend><div className="grade-options">{([7, 8, 9] as Grade[]).map(value => <button key={value} type="button" aria-pressed={grade === value} onClick={() => setGrade(value)}>Kelas {value}</button>)}</div></fieldset>}
          <button className="button primary start-button" type="submit"><span>Masuk & Mulai Ekspedisi</span><ArrowRight /></button>
        </form>
        {!currentStudent && <div className="card-footnote"><ShieldCheck /><span>Tanpa password. Langsung berpetualang.</span></div>}
        {!storageAvailable && <span className="storage-warning" role="status">Penyimpanan diblokir. Skor hanya tersimpan selama sesi ini.</span>}
      </div>
    </div>
    <footer className="start-footer"><div className="route-caption"><span className="eyebrow">JEJAK EKSPEDISIMU</span><span>Dari langkah pertama, hingga di atas awan.</span></div><RouteProgress detailed /><div className="footer-note"><span>12 TANTANGAN IPA</span><span>SATU TUJUAN. RAIH PUNCAK.</span></div></footer>
  </section>
}

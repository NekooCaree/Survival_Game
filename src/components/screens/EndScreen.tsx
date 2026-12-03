import { ArrowRight, Compass, Flag, Home, Mountain, RotateCcw, Target, Trophy } from 'lucide-react'
import type { GameState, Student } from '../../types/game'
import { SafeImage } from '../ui/SafeImage'
import { StatMeters } from '../game/StatusBar'

type Props = { state: GameState; student: Student; onReplay: () => void; onLeaderboard: () => void; onHome: () => void }
function EndScreen({ state, student, onReplay, onLeaderboard, onHome }: Props) {
  const victory = state.phase === 'victory'
  const correct = state.answers.filter(answer => answer.correct).length
  const accuracy = state.answers.length ? Math.round(correct / state.answers.length * 100) : 0
  const title = victory ? (accuracy >= 80 && state.answers.length >= 8 ? 'Ahli Ekologi Rimba' : 'Penyintas Tangguh') : 'Petualang Pantang Menyerah'
  return <section className={`end-screen ${victory ? 'victory-screen' : 'gameover-screen'}`}>
    <SafeImage src={`/assets/backgrounds/${victory ? 'bg_puncak' : 'bg_gameover'}.webp`} className="screen-background" alt="" fallback={<Mountain />} /><div className="end-shade" />
    <header className="end-header"><div className="brand"><Compass /><span>EKSPEDISI RIMBA</span></div><button className="text-button" onClick={onHome}><Home />Ke Basecamp</button></header>
    <div className="end-content"><div className="end-story"><span className="end-medallion">{victory ? <Flag /> : <Compass />}</span><span className="eyebrow">{victory ? 'EKSPEDISI BERHASIL' : 'PERJALANAN ADALAH PELAJARAN'}</span><h1>{victory ? <>DI ATAS AWAN.<br /><span>SELANGKAH LEBIH HEBAT.</span></> : <>ISTIRAHAT DULU,<br /><span>PETUALANG.</span></>}</h1><p>{victory ? 'Puncak bukan sekadar tempat. Ini bukti bahwa pengetahuan bisa membawamu lebih jauh.' : 'Kondisimu sudah mencapai batas. Setiap jawaban dan langkah hari ini menjadi bekal untuk perjalanan berikutnya.'}</p><div className="earned-title"><Mountain /><span>GELAR EKSPEDISI<strong>{title}</strong></span></div></div>
    <div className="result-card"><span className="eyebrow">CATATAN AKHIR EKSPEDISI</span><h2>{student.username}<span>Kelas {student.grade}</span></h2><div className="final-score"><Trophy /><span>{state.score.toLocaleString('id-ID')}<small>POIN EKSPEDISI</small></span></div><div className="result-facts"><div><Target /><span><strong>{accuracy}%</strong>Akurasi · {correct}/{state.answers.length} benar</span></div><div><Flag /><span><strong>{state.nodeIndex + 1}/5</strong>Pos tercapai</span></div></div><StatMeters stats={state.stats} compact /><p className="saved-note">Skor terbaik: {Math.max(student.bestScore, state.score).toLocaleString('id-ID')} · {victory ? 'Puncak berhasil diraih!' : 'Coba lagi dengan bekal lebih lengkap.'}</p><button className="button primary" onClick={onReplay}><RotateCcw />Main Lagi<ArrowRight /></button><button className="button outline-button" onClick={onLeaderboard}><Trophy />Lihat Papan Peringkat</button></div></div>
  </section>
}
export function VictoryScreen(props: Props) { return <EndScreen {...props} /> }
export function GameOverScreen(props: Props) { return <EndScreen {...props} /> }

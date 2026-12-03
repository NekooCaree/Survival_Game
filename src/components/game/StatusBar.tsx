import { BookOpen, Compass, Heart, Thermometer, Trophy, Volume2, VolumeX, Zap } from 'lucide-react'
import type { GameState, Student } from '../../types/game'
import { RouteProgress } from './RouteProgress'

export function StatMeters({ stats, compact = false }: { stats: GameState['stats']; compact?: boolean }) {
  return <div className="stat-meters">{([
    { key: 'hp', name: 'HP', detail: 'Kesehatan', Icon: Heart },
    { key: 'stamina', name: 'Stamina', detail: 'Energi', Icon: Zap },
    { key: 'temperature', name: 'Suhu tubuh', detail: 'Kehangatan', Icon: Thermometer },
  ] as const).map(({ key, name, detail, Icon }) => <div className={`stat-meter stat-${key} ${stats[key] < 35 ? 'stat-critical' : ''}`} key={key}>
    <Icon /><div className="stat-track-wrap"><div className="stat-label"><span>{compact && key === 'temperature' ? 'Suhu' : name}<small> {detail}</small></span><strong data-testid={`stat-${key}`}>{stats[key]}<small>%</small></strong></div><div className="stat-track" role="progressbar" aria-label={name} aria-valuenow={stats[key]} aria-valuemin={0} aria-valuemax={100}><span style={{ transform: `scaleX(${stats[key] / 100})` }} /></div></div>
  </div>)}</div>
}
export function StatusBar({ state, student, muted, onMute, onGuide }: { state: GameState; student: Student; muted: boolean; onMute: () => void; onGuide: () => void }) {
  return <div className="game-hud"><header className="hud-header">
    <div className="player-badge"><span className="brand-symbol"><Compass /></span><div><strong>{student.username}</strong><small>PENDAKI · KELAS {student.grade}</small></div></div>
    <RouteProgress current={state.nodeIndex} />
    <div className="hud-right"><div className="score-badge"><Trophy /><div><small>SKOR</small><strong data-testid="score">{state.score.toLocaleString('id-ID')}</strong></div></div><button className="icon-button" onClick={onGuide} aria-label="Panduan bermain"><BookOpen /></button><button className="icon-button" onClick={onMute} aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}>{muted ? <VolumeX /> : <Volume2 />}</button></div>
  </header><StatMeters stats={state.stats} /></div>
}

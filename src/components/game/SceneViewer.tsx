import { useEffect } from 'react'
import { Backpack, Binoculars, CloudSun, MapPin, Mountain, Sparkles } from 'lucide-react'
import { nodes } from '../../data'
import { remainingQuestions } from '../../lib/gameEngine'
import type { GameState, NatureEvent } from '../../types/game'
import { SafeImage } from '../ui/SafeImage'
import { ExplorerCharacter } from './ExplorerCharacter'

export function SceneViewer({ state, activeEvent, onObserve }: { state: GameState; activeEvent?: NatureEvent; onObserve: () => void }) {
  const node = nodes[state.nodeIndex]
  const remaining = remainingQuestions(state).length
  useEffect(() => {
    const next = nodes[state.nodeIndex + 1]
    if (next) { const image = new Image(); image.onerror = () => {}; image.src = next.background }
  }, [state.nodeIndex])
  return <div className={`scene ${activeEvent?.visualEffect === 'shake' ? 'scene-shake' : ''}`}>
    <SafeImage key={node.id} className="screen-background scene-background" src={node.background} alt={`Pemandangan ${node.name}`} fallback={<Mountain />} />
    <div className="scene-shade" />
    <div className="location-heading"><span className="eyebrow"><MapPin /> POS {String(state.nodeIndex + 1).padStart(2, '0')} / 05 <span className="location-divider">/</span> {node.altitude}</span><h1>{node.name}</h1><p>{node.description}</p></div>
    <div className="weather-tag"><CloudSun />{node.weather}</div>
    <button className="scene-hotspot" onClick={onObserve} disabled={!remaining || !!state.modal} aria-label={node.observation}><span className="hotspot-marker">{state.nodeIndex === 0 ? <Backpack /> : <Binoculars />}<span className="hotspot-plus">+</span></span><span className="hotspot-label">{remaining ? node.observation : 'Semua sudah diamati'}<small>{remaining ? `${remaining} tantangan IPA menantimu` : 'Siap melanjutkan perjalanan'}</small></span></button>
    <div className="explorer-companion"><ExplorerCharacter state={state} /><div className="companion-message"><span><Sparkles />CATATAN PERJALANAN</span><p aria-live="polite">{state.notice}</p></div></div>
    {activeEvent?.visualEffect === 'rain' && <div className="rain-effect" aria-hidden="true">{Array.from({ length: 24 }, (_, index) => <i key={index} style={{ left: `${index * 4.3}%`, animationDelay: `${(index % 7) * -0.17}s`, animationDuration: `${0.7 + (index % 3) * 0.15}s` }} />)}</div>}
    {activeEvent?.visualEffect === 'fog' && <div className="fog-effect" aria-hidden="true" />}
    {state.stats.hp < 30 && <div className="critical-vignette health-vignette" aria-hidden="true" />}
    {state.stats.temperature < 40 && <div className="critical-vignette cold-vignette" aria-hidden="true" />}
  </div>
}

import { useEffect } from 'react'
import { PersonStanding, Sparkles } from 'lucide-react'
import type { GameState } from '../../types/game'
import { SafeImage } from '../ui/SafeImage'

const sprites = {
  normal: '/assets/characters/char_normal_full.png',
  happy: '/assets/characters/char_happy_full.png',
  hurt: '/assets/characters/char_hurt_full.png',
  cold: '/assets/characters/char_cold_full.png',
}
const descriptions = {
  normal: 'Pendaki berdiri utuh, siap mendaki',
  happy: 'Pendaki merayakan jawaban benar',
  hurt: 'Pendaki lelah, tetap bersemangat mencoba lagi',
  cold: 'Pendaki kedinginan sambil memeluk tubuh',
}

export function ExplorerCharacter({ state }: { state: GameState }) {
  const reaction = state.answerReaction
  const mood = reaction === 'correct' ? 'happy' : reaction === 'wrong' ? 'hurt'
    : state.stats.temperature < 40 ? 'cold'
    : state.stats.hp < 35 || state.stats.stamina < 35 ? 'hurt' : 'normal'

  useEffect(() => {
    // Decode every pose before its first reaction so switching sprites never flashes blank.
    for (const src of Object.values(sprites)) {
      const image = new Image()
      image.onerror = () => {}
      image.src = src
      void image.decode().catch(() => {})
    }
  }, [])

  return <div className={`character-stage character-${mood} ${reaction ? `reaction-${reaction}` : ''}`} data-testid="explorer-character" data-expression={mood} data-reaction={reaction ?? 'idle'} data-obscured={!!state.modal}>
    <span className="character-shadow" aria-hidden="true" />
    <div className="character-motion" key={`${state.runId}-${state.answers.length}-${reaction ?? 'idle'}`}>
      <SafeImage className="character-sprite" src={sprites[mood]} alt={descriptions[mood]} fallback={<PersonStanding />} />
    </div>
    {reaction && <div className="character-feedback" key={`${state.runId}-${state.answers.length}`} aria-hidden="true">
      <span className="character-reaction-cue">{reaction === 'correct' ? '+100' : 'Ayo, coba lagi!'}</span>
      {reaction === 'correct' && <><Sparkles className="character-spark spark-left" /><Sparkles className="character-spark spark-right" /></>}
    </div>}
  </div>
}

import { useCallback, useEffect, useRef, useState } from 'react'
import assets from '../data/assets.json'

type SfxName = 'click' | 'quiz_open' | 'correct' | 'wrong' | 'backpack' | 'use_item' | 'footsteps' | 'victory' | 'gameover'
const available = new Set<string>(assets.audio)
const safePlay = (audio: HTMLAudioElement) => {
  try { audio.play()?.catch(() => {}) } catch { /* Missing or blocked audio is optional. */ }
}
export function useAudio(danger: boolean) {
  const [muted, setMuted] = useState(() => { try { return localStorage.getItem('edugame_muted') === 'true' } catch { return false } })
  const [unlocked, setUnlocked] = useState(false)
  const sounds = useRef(new Map<string, HTMLAudioElement>())
  const bgm = useRef<HTMLAudioElement | null>(null)
  useEffect(() => {
    const unlock = () => setUnlocked(true)
    document.addEventListener('pointerdown', unlock, { once: true })
    document.addEventListener('keydown', unlock, { once: true })
    return () => { document.removeEventListener('pointerdown', unlock); document.removeEventListener('keydown', unlock) }
  }, [])
  useEffect(() => {
    try { localStorage.setItem('edugame_muted', String(muted)) } catch { /* Session-only setting. */ }
    for (const sound of sounds.current.values()) sound.muted = muted
  }, [muted])
  useEffect(() => {
    bgm.current?.pause()
    const src = `/assets/audio/${danger ? 'bgm_danger' : 'bgm_explore'}.mp3`
    if (!unlocked || muted || !available.has(src)) return
    try {
      const audio = new Audio(src)
      audio.loop = true
      audio.volume = 0.25
      audio.addEventListener('error', () => {}, { once: true })
      bgm.current = audio
      safePlay(audio)
      return () => { audio.pause(); audio.removeAttribute('src'); audio.load() }
    } catch { return }
  }, [danger, muted, unlocked])
  useEffect(() => {
    const cache = sounds.current
    return () => { for (const sound of cache.values()) { sound.pause(); sound.removeAttribute('src') }; cache.clear() }
  }, [])
  const play = useCallback((name: SfxName) => {
    setUnlocked(true)
    const src = `/assets/audio/sfx_${name}.mp3`
    if (muted || !available.has(src)) return
    try {
      let audio = sounds.current.get(src)
      if (!audio) { audio = new Audio(src); audio.volume = 0.65; audio.addEventListener('error', () => {}, { once: true }); sounds.current.set(src, audio) }
      audio.currentTime = 0
      audio.muted = false
      safePlay(audio)
    } catch { /* Browsers may reject audio without user activation. */ }
  }, [muted])
  return { muted, play, toggleMute: () => { setUnlocked(true); setMuted(previous => !previous) } }
}

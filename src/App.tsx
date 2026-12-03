import { useEffect, useRef, useState } from 'react'
import { useAuth } from './hooks/useAuth'
import { useGameState } from './hooks/useGameState'
import { useAudio } from './hooks/useAudio'
import { eventById, questionById } from './data'
import type { Grade, ItemId } from './types/game'
import { MobileContainer } from './components/layout/MobileContainer'
import { StartScreen } from './components/screens/StartScreen'
import { VictoryScreen, GameOverScreen } from './components/screens/EndScreen'
import { SceneViewer } from './components/game/SceneViewer'
import { StatusBar } from './components/game/StatusBar'
import { ActionControls } from './components/game/ActionControls'
import { InventoryDrawer } from './components/game/InventoryDrawer'
import { QuizModal } from './components/modals/QuizModal'
import { EventModal } from './components/modals/EventModal'
import { GuideModal } from './components/modals/GuideModal'
import { LeaderboardModal } from './components/modals/LeaderboardModal'

export default function App() {
  const auth = useAuth()
  const { state, dispatch, restart, advance } = useGameState()
  const [screen, setScreen] = useState<'start' | 'game'>('start')
  const [menuModal, setMenuModal] = useState<'guide' | 'leaderboard' | null>(null)
  const [welcome, setWelcome] = useState('')
  const isPlaying = screen === 'game' && state.phase === 'playing'
  const audio = useAudio(isPlaying && (state.modal?.kind === 'event' || state.stats.hp < 30 || state.stats.temperature < 40 || state.stats.stamina < 25))
  const finishedAudio = useRef('')
  const username = auth.currentStudent?.username
  const { saveResult } = auth
  useEffect(() => {
    if (screen !== 'game' || state.phase === 'playing' || !username) return
    saveResult(username, { id: state.runId, date: new Date().toISOString(), score: state.score, victory: state.phase === 'victory', answered: state.answers.length, correct: state.answers.filter(answer => answer.correct).length })
    if (finishedAudio.current !== state.runId) { finishedAudio.current = state.runId; audio.play(state.phase === 'victory' ? 'victory' : 'gameover') }
  }, [screen, state.phase, state.runId, state.score, state.answers, username, saveResult, audio.play])
  useEffect(() => {
    if (!welcome) return
    const timer = window.setTimeout(() => setWelcome(''), 5000)
    return () => window.clearTimeout(timer)
  }, [welcome])
  const start = (name: string, grade: Grade) => {
    const result = auth.login(name, grade)
    if (!result) return
    restart()
    setMenuModal(null)
    setScreen('game')
    setWelcome(result.returning ? `Selamat datang kembali, ${result.student.username}! · ${result.student.expeditions} ekspedisi selesai · Skor tertinggi ${result.student.bestScore}` : `Selamat bergabung, ${result.student.username}! Petualanganmu dimulai.`)
    audio.play('click')
  }
  const openQuiz = () => { dispatch({ type: 'OPEN_QUIZ' }); audio.play('quiz_open') }
  const closeModal = () => { dispatch({ type: 'CLOSE_MODAL' }); audio.play('click') }
  const openLeaderboard = () => { setMenuModal('leaderboard'); audio.play('click') }
  const replay = () => { setMenuModal(null); setWelcome(''); restart(); audio.play('click') }
  const useItem = (itemId: ItemId) => { dispatch({ type: 'USE_ITEM', itemId }); audio.play('use_item') }
  const activeEvent = state.modal?.kind === 'event' ? eventById[state.modal.eventId] : undefined
  return <MobileContainer>
    {screen === 'start' || !auth.currentStudent ? <StartScreen students={auth.students} currentStudent={auth.currentStudent} onStart={start} onSwitch={auth.logout} onLeaderboard={openLeaderboard} onGuide={() => { setMenuModal('guide'); audio.play('click') }} muted={audio.muted} onMute={audio.toggleMute} storageAvailable={auth.storageAvailable} /> : state.phase === 'playing' ? <section className="playing-screen" aria-label="Ekspedisi berlangsung">
      <SceneViewer state={state} activeEvent={activeEvent} onObserve={openQuiz} />
      <StatusBar state={state} student={auth.currentStudent} muted={audio.muted} onMute={audio.toggleMute} onGuide={() => { dispatch({ type: 'OPEN_GUIDE' }); audio.play('click') }} />
      <ActionControls state={state} onQuiz={openQuiz} onInventory={() => { dispatch({ type: 'OPEN_INVENTORY' }); audio.play('backpack') }} onAdvance={() => { advance(); audio.play('footsteps') }} />
      {welcome && <div className="welcome-toast" role="status">{welcome}</div>}
      {state.modal?.kind === 'quiz' && <QuizModal question={questionById[state.modal.questionId]} selectedIndex={state.modal.selectedIndex} onAnswer={index => { if (state.modal?.kind !== 'quiz') return; audio.play(index === questionById[state.modal.questionId].correctIndex ? 'correct' : 'wrong'); dispatch({ type: 'ANSWER', index }) }} onContinue={() => { dispatch({ type: 'CONTINUE_QUIZ' }); audio.play('click') }} onClose={closeModal} />}
      {state.modal?.kind === 'event' && <EventModal event={eventById[state.modal.eventId]} inventory={state.inventory} onResolve={itemId => { dispatch({ type: 'RESOLVE_EVENT', itemId }); audio.play(itemId ? 'use_item' : 'wrong') }} />}
      {state.modal?.kind === 'inventory' && <InventoryDrawer state={state} onUse={useItem} onClose={closeModal} />}
      {state.modal?.kind === 'guide' && <GuideModal onClose={closeModal} />}
    </section> : state.phase === 'victory' ? <VictoryScreen state={state} student={auth.currentStudent} onReplay={replay} onLeaderboard={openLeaderboard} onHome={() => { setScreen('start'); setMenuModal(null) }} /> : <GameOverScreen state={state} student={auth.currentStudent} onReplay={replay} onLeaderboard={openLeaderboard} onHome={() => { setScreen('start'); setMenuModal(null) }} />}
    {!isPlaying && menuModal === 'guide' && <GuideModal onClose={() => setMenuModal(null)} />}
    {!isPlaying && menuModal === 'leaderboard' && <LeaderboardModal students={auth.students} currentStudent={auth.currentStudent} onClose={() => setMenuModal(null)} />}
  </MobileContainer>
}

import { ArrowRight, Backpack, Check, Compass, Footprints, Search } from 'lucide-react'
import type { GameState } from '../../types/game'
import { inventoryCount, remainingQuestions } from '../../lib/gameEngine'
import { nodes } from '../../data'

export function ActionControls({ state, onQuiz, onInventory, onAdvance }: { state: GameState; onQuiz: () => void; onInventory: () => void; onAdvance: () => void }) {
  const remaining = remainingQuestions(state).length
  return <footer className="action-panel">
    <div className="objective"><Compass /><div><small>MISI DI POS INI</small><span>{nodes[state.nodeIndex].objective}</span></div><span className="question-count">{3 - remaining}/3<small>diamati</small></span></div>
    <div className="action-buttons">
      <button className="button supply-button" onClick={onQuiz} disabled={!!state.modal || !remaining}>{remaining ? <Search /> : <Check />}<span>{remaining ? 'Cari Perbekalan' : 'Pos Selesai Dipelajari'}<small>{remaining ? `Jawab soal · ${remaining} tersisa` : 'Bekal pengetahuan terkumpul'}</small></span></button>
      <button className="button bag-button" onClick={onInventory} disabled={!!state.modal}><Backpack /><span>Tas Survival<small>Periksa & pakai bekal</small></span><b>{inventoryCount(state)}</b></button>
      <button className="button primary next-button" onClick={onAdvance} disabled={!!state.modal}><Footprints /><span>Lanjut ke Pos Berikutnya<small>−18 stamina · −5 suhu</small></span><ArrowRight /></button>
    </div>
  </footer>
}

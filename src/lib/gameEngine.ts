import { eventById, itemById, nodes, questionById } from '../data'
import type { GameState, ItemId, StatChange, Stats } from '../types/game'

export const clamp = (value: number) => Math.max(0, Math.min(100, value))
export const changeStats = (stats: Stats, change: StatChange): Stats => ({
  hp: clamp(stats.hp + (change.hp ?? 0)),
  stamina: clamp(stats.stamina + (change.stamina ?? 0)),
  temperature: clamp(stats.temperature + (change.temperature ?? 0)),
})
export const initialGame = (runId: string): GameState => ({
  runId, phase: 'playing', nodeIndex: 0, stats: { hp: 100, stamina: 100, temperature: 100 },
  score: 0, inventory: {}, answers: [], modal: null, answerReaction: null,
  notice: 'Selamat datang di basecamp. Siapkan bekal untuk perjalananmu!',
})
export const remainingQuestions = (state: GameState) => nodes[state.nodeIndex].availableQuestionIds.filter(id => !state.answers.some(answer => answer.questionId === id))
export const inventoryCount = (state: GameState) => Object.values(state.inventory).reduce((sum, count) => sum + (count ?? 0), 0)
export const isDepleted = (stats: Stats) => Object.values(stats).some(value => value <= 0)
export const canUseItem = (state: GameState, itemId: ItemId) => {
  const item = itemById[itemId]
  return !!item && item.type === 'consumable' && (state.inventory[itemId] ?? 0) > 0 &&
    Object.entries(item.effects).some(([stat, amount]) => amount > 0 && state.stats[stat as keyof Stats] < 100)
}
function finishIfNeeded(state: GameState, allowVictory = false): GameState {
  if (isDepleted(state.stats)) return { ...state, phase: 'gameover', modal: null }
  if (allowVictory && state.nodeIndex === nodes.length - 1) {
    return { ...state, phase: 'victory', modal: null, score: state.score + state.stats.hp + state.stats.stamina + state.stats.temperature }
  }
  return state
}
export type GameAction =
  | { type: 'RESET'; runId: string }
  | { type: 'OPEN_QUIZ' }
  | { type: 'ANSWER'; index: number }
  | { type: 'CONTINUE_QUIZ' }
  | { type: 'OPEN_INVENTORY' }
  | { type: 'OPEN_GUIDE' }
  | { type: 'CLOSE_MODAL' }
  | { type: 'USE_ITEM'; itemId: ItemId }
  | { type: 'ADVANCE'; eventId: string }
  | { type: 'RESOLVE_EVENT'; itemId?: ItemId }
  | { type: 'CLEAR_REACTION' }

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'RESET') return initialGame(action.runId)
  if (state.phase !== 'playing') return state
  switch (action.type) {
    case 'OPEN_QUIZ': {
      const questionId = remainingQuestions(state)[0]
      if (state.modal || !questionId) return state
      return { ...state, answerReaction: null, modal: { kind: 'quiz', questionId, selectedIndex: null } }
    }
    case 'ANSWER': {
      if (state.modal?.kind !== 'quiz' || state.modal.selectedIndex !== null) return state
      const question = questionById[state.modal.questionId]
      if (!Number.isInteger(action.index) || action.index < 0 || action.index >= question.options.length || state.answers.some(answer => answer.questionId === question.id)) return state
      const correct = action.index === question.correctIndex
      return {
        ...state,
        modal: { ...state.modal, selectedIndex: action.index },
        stats: correct ? state.stats : changeStats(state.stats, question.penalty),
        score: state.score + (correct ? 100 : 0),
        inventory: correct ? { ...state.inventory, [question.rewardItemId]: (state.inventory[question.rewardItemId] ?? 0) + 1 } : state.inventory,
        answers: [...state.answers, { questionId: question.id, correct, selectedIndex: action.index }],
        notice: correct ? `+100 poin · ${itemById[question.rewardItemId].shortName} masuk ke tasmu!` : 'Stamina −10. Baca pembahasannya, lalu terus belajar!',
      }
    }
    case 'CONTINUE_QUIZ': {
      if (state.modal?.kind !== 'quiz' || state.modal.selectedIndex === null) return state
      const correct = state.modal.selectedIndex === questionById[state.modal.questionId].correctIndex
      return finishIfNeeded({ ...state, modal: null, answerReaction: correct ? 'correct' : 'wrong' })
    }
    case 'OPEN_INVENTORY':
      return state.modal ? state : { ...state, answerReaction: null, modal: { kind: 'inventory' } }
    case 'OPEN_GUIDE':
      return state.modal ? state : { ...state, answerReaction: null, modal: { kind: 'guide' } }
    case 'CLOSE_MODAL':
      if (state.modal?.kind === 'event' || (state.modal?.kind === 'quiz' && state.modal.selectedIndex !== null)) return state
      return { ...state, modal: null }
    case 'USE_ITEM': {
      if (state.modal?.kind !== 'inventory' || !canUseItem(state, action.itemId)) return state
      const item = itemById[action.itemId]
      return { ...state, stats: changeStats(state.stats, item.effects), inventory: { ...state.inventory, [item.id]: state.inventory[item.id]! - 1 }, notice: `${item.shortName} dipakai. Kondisimu pulih!` }
    }
    case 'ADVANCE': {
      if (state.modal || state.nodeIndex >= nodes.length - 1) return state
      const nextIndex = state.nodeIndex + 1
      if (!nodes[nextIndex].possibleEventIds.includes(action.eventId)) return state
      return finishIfNeeded({ ...state, nodeIndex: nextIndex, stats: changeStats(state.stats, { stamina: -18, temperature: -5 }), score: state.score + 50, answerReaction: null, modal: { kind: 'event', eventId: action.eventId }, notice: 'Pos baru tercapai. Hadapi tantangan alam di depanmu!' })
    }
    case 'RESOLVE_EVENT': {
      if (state.modal?.kind !== 'event') return state
      const event = eventById[state.modal.eventId]
      if (action.itemId && (!event.solutionItemIds.includes(action.itemId) || !(state.inventory[action.itemId]! > 0))) return state
      const item = action.itemId ? itemById[action.itemId] : null
      const inventory = item?.type === 'consumable' ? { ...state.inventory, [item.id]: state.inventory[item.id]! - 1 } : state.inventory
      return finishIfNeeded({ ...state, inventory, stats: item ? state.stats : changeStats(state.stats, event.failPenalty), modal: null, notice: item ? event.successMessage : 'Kamu melewati tantangan dengan kondisi berkurang. Periksa bekalmu.' }, true)
    }
    case 'CLEAR_REACTION': return { ...state, answerReaction: null }
    default: return state
  }
}

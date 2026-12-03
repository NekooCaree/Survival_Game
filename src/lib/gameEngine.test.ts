import { describe, expect, it } from 'vitest'
import { events, items, nodes, questions } from '../data'
import { canUseItem, changeStats, gameReducer, initialGame, remainingQuestions } from './gameEngine'
import { normalizeUsername, parseStudents, validUsername } from '../hooks/useAuth'
import type { GameState, Student } from '../types/game'

describe('connected educational content', () => {
  it('contains 12 complete, unique questions and valid rewards', () => {
    expect(questions).toHaveLength(12)
    expect(new Set(questions.map(question => question.id)).size).toBe(12)
    expect(items.length).toBeGreaterThanOrEqual(6)
    for (const question of questions) {
      expect(question.options).toHaveLength(4)
      expect(question.correctIndex).toBeGreaterThanOrEqual(0)
      expect(question.correctIndex).toBeLessThan(4)
      expect(items.some(item => item.id === question.rewardItemId)).toBe(true)
      expect(question.penalty).toEqual({ stamina: -10 })
      expect(question.explanation.length).toBeGreaterThan(50)
    }
  })
  it('connects every route, question, event and solution without orphan IDs', () => {
    expect(nodes).toHaveLength(5)
    expect(events).toHaveLength(5)
    nodes.forEach((node, index) => {
      expect(node.nextNodeId).toBe(nodes[index + 1]?.id ?? null)
      node.availableQuestionIds.forEach(id => expect(questions.some(question => question.id === id)).toBe(true))
      node.possibleEventIds.forEach(id => expect(events.some(event => event.id === id)).toBe(true))
    })
    expect(new Set(nodes.slice(0, 4).flatMap(node => node.availableQuestionIds)).size).toBe(12)
    events.forEach(event => event.solutionItemIds.forEach(id => expect(items.some(item => item.id === id)).toBe(true)))
  })
})

describe('game rules and race guards', () => {
  it('clamps all stats at both ends', () => {
    expect(changeStats({ hp: 95, stamina: 5, temperature: 90 }, { hp: 35, stamina: -10, temperature: 50 })).toEqual({ hp: 100, stamina: 0, temperature: 100 })
  })
  it('grants an answer reward only once, even for duplicate clicks', () => {
    let state = gameReducer(initialGame('run'), { type: 'OPEN_QUIZ' })
    const correctIndex = questions.find(question => question.id === nodes[0].availableQuestionIds[0])!.correctIndex
    state = gameReducer(state, { type: 'ANSWER', index: correctIndex })
    const repeated = gameReducer(state, { type: 'ANSWER', index: correctIndex })
    expect(repeated).toBe(state)
    expect(state.score).toBe(100)
    expect(state.inventory.item_jas_hujan).toBe(1)
    expect(state.answers).toHaveLength(1)
  })
  it('rejects invalid answers without modifying game state', () => {
    const state = gameReducer(initialGame('run'), { type: 'OPEN_QUIZ' })
    expect(gameReducer(state, { type: 'ANSWER', index: -1 })).toBe(state)
    expect(gameReducer(state, { type: 'ANSWER', index: 4 })).toBe(state)
    expect(gameReducer(state, { type: 'ANSWER', index: 0.5 })).toBe(state)
  })
  it('requires reading feedback before a depleted quiz ends the expedition', () => {
    let state: GameState = { ...initialGame('run'), stats: { hp: 100, stamina: 5, temperature: 100 } }
    state = gameReducer(state, { type: 'OPEN_QUIZ' })
    state = gameReducer(state, { type: 'ANSWER', index: 1 })
    expect(state.stats.stamina).toBe(0)
    expect(state.phase).toBe('playing')
    expect(gameReducer(state, { type: 'CLOSE_MODAL' })).toBe(state)
    state = gameReducer(state, { type: 'CONTINUE_QUIZ' })
    expect(state.phase).toBe('gameover')
    expect(state.modal).toBeNull()
  })
  it('never stacks modals or moves behind a modal', () => {
    const state = gameReducer(initialGame('run'), { type: 'OPEN_QUIZ' })
    for (const type of ['OPEN_INVENTORY', 'OPEN_GUIDE', 'OPEN_QUIZ'] as const) expect(gameReducer(state, { type })).toBe(state)
    expect(gameReducer(state, { type: 'ADVANCE', eventId: 'evt_hujan_deras' })).toBe(state)
  })
  it('permits closing an unanswered quiz without rewarding or skipping it', () => {
    let state = gameReducer(initialGame('run'), { type: 'OPEN_QUIZ' })
    state = gameReducer(state, { type: 'CLOSE_MODAL' })
    expect(remainingQuestions(state)).toHaveLength(3)
    expect(state.score).toBe(0)
  })
  it('uses consumables once and keeps statistics bounded', () => {
    const state: GameState = { ...initialGame('run'), inventory: { item_ransum: 1 }, stats: { hp: 98, stamina: 75, temperature: 99 }, modal: { kind: 'inventory' } }
    const next = gameReducer(state, { type: 'USE_ITEM', itemId: 'item_ransum' })
    expect(next.stats).toEqual({ hp: 100, stamina: 100, temperature: 100 })
    expect(next.inventory.item_ransum).toBe(0)
    expect(gameReducer(next, { type: 'USE_ITEM', itemId: 'item_ransum' })).toBe(next)
  })
  it('does not waste a consumable at full health or use equipment as food', () => {
    const state: GameState = { ...initialGame('run'), inventory: { item_p3k: 1, item_senter: 1 }, modal: { kind: 'inventory' } }
    expect(canUseItem(state, 'item_p3k')).toBe(false)
    expect(gameReducer(state, { type: 'USE_ITEM', itemId: 'item_p3k' })).toBe(state)
    expect(gameReducer(state, { type: 'USE_ITEM', itemId: 'item_senter' })).toBe(state)
  })
  it('keeps protective equipment and avoids event penalties', () => {
    const state: GameState = { ...initialGame('run'), inventory: { item_jas_hujan: 1 }, modal: { kind: 'event', eventId: 'evt_hujan_deras' } }
    const next = gameReducer(state, { type: 'RESOLVE_EVENT', itemId: 'item_jas_hujan' })
    expect(next.stats).toEqual(state.stats)
    expect(next.inventory.item_jas_hujan).toBe(1)
    expect(next.modal).toBeNull()
  })
  it('consumes first aid when protecting against a slip', () => {
    const state: GameState = { ...initialGame('run'), inventory: { item_p3k: 1 }, modal: { kind: 'event', eventId: 'evt_terpeleset' } }
    expect(gameReducer(state, { type: 'RESOLVE_EVENT', itemId: 'item_p3k' }).inventory.item_p3k).toBe(0)
  })
  it('rejects missing and mismatched event items and cannot skip the event', () => {
    const state: GameState = { ...initialGame('run'), inventory: { item_senter: 1 }, modal: { kind: 'event', eventId: 'evt_hujan_deras' } }
    expect(gameReducer(state, { type: 'RESOLVE_EVENT', itemId: 'item_senter' })).toBe(state)
    expect(gameReducer(state, { type: 'RESOLVE_EVENT', itemId: 'item_jas_hujan' })).toBe(state)
    expect(gameReducer(state, { type: 'CLOSE_MODAL' })).toBe(state)
  })
  it('applies unprotected penalties once and ends at zero', () => {
    const state: GameState = { ...initialGame('run'), stats: { hp: 15, stamina: 80, temperature: 60 }, modal: { kind: 'event', eventId: 'evt_terpeleset' } }
    const next = gameReducer(state, { type: 'RESOLVE_EVENT' })
    expect(next.stats).toEqual({ hp: 0, stamina: 70, temperature: 60 })
    expect(next.phase).toBe('gameover')
    expect(gameReducer(next, { type: 'RESOLVE_EVENT' })).toBe(next)
  })
  it('wins a complete 12-question route and cannot award the summit twice', () => {
    let state = initialGame('run')
    for (let index = 0; index < 4; index++) {
      for (const questionId of nodes[index].availableQuestionIds) {
        state = gameReducer(state, { type: 'OPEN_QUIZ' })
        const question = questions.find(value => value.id === questionId)!
        state = gameReducer(state, { type: 'ANSWER', index: question.correctIndex })
        state = gameReducer(state, { type: 'CONTINUE_QUIZ' })
      }
      const event = events.find(value => value.id === nodes[index + 1].possibleEventIds[0])!
      state = gameReducer(state, { type: 'ADVANCE', eventId: event.id })
      const itemId = event.solutionItemIds.find(id => (state.inventory[id] ?? 0) > 0)
      expect(itemId).toBeDefined()
      state = gameReducer(state, { type: 'RESOLVE_EVENT', itemId })
    }
    expect(state.phase).toBe('victory')
    expect(state.answers.filter(answer => answer.correct)).toHaveLength(12)
    expect(state.score).toBe(1608)
    expect(gameReducer(state, { type: 'RESOLVE_EVENT' })).toBe(state)
    const reset = gameReducer(state, { type: 'RESET', runId: 'run2' })
    expect(reset).toEqual(initialGame('run2'))
  })
  it('rejects an event that does not belong to the next route node', () => {
    const state = initialGame('run')
    expect(gameReducer(state, { type: 'ADVANCE', eventId: 'evt_asap_belerang' })).toBe(state)
  })
})

describe('local account recovery', () => {
  const student: Student = { username: 'Budi_8A', grade: 8, expeditions: 1, victories: 1, bestScore: 100, history: [] }
  it('normalizes usernames without merging different names', () => {
    expect(normalizeUsername(' BUDI_8a ')).toBe(normalizeUsername('Budi_8A'))
    expect(validUsername('<script>')).toBe(false)
    expect(validUsername('A')).toBe(false)
    expect(validUsername('Rimba_9A')).toBe(true)
  })
  it('recovers from corrupt JSON and invalid account fields', () => {
    expect(parseStudents('{broken')).toEqual([])
    expect(parseStudents('{"username":"Budi"}')).toEqual([])
    expect(parseStudents(JSON.stringify([null, { ...student, grade: 12 }, { ...student, bestScore: -1 }, student]))).toEqual([student])
  })
  it('deduplicates accounts and drops malformed history entries', () => {
    const parsed = parseStudents(JSON.stringify([{ ...student, history: [null, 2, 'invalid'] }, { ...student, username: 'BUDI_8A' }]))
    expect(parsed).toHaveLength(1)
    expect(parsed[0].history).toEqual([])
  })
})

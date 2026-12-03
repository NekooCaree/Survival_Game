import { useEffect, useReducer } from 'react'
import { gameReducer, initialGame } from '../lib/gameEngine'
import { nodes } from '../data'

const createRunId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

export function useGameState() {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => initialGame(createRunId()))
  useEffect(() => {
    if (!state.answerReaction) return
    const timer = window.setTimeout(() => dispatch({ type: 'CLEAR_REACTION' }), 4500)
    return () => window.clearTimeout(timer)
  }, [state.answerReaction, state.answers.length, state.runId])
  const restart = () => dispatch({ type: 'RESET', runId: createRunId() })
  const advance = () => {
    const next = nodes[state.nodeIndex + 1]
    if (!next) return
    const eventId = next.possibleEventIds[Math.floor(Math.random() * next.possibleEventIds.length)]
    dispatch({ type: 'ADVANCE', eventId })
  }
  return { state, dispatch, restart, advance }
}

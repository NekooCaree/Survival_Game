export type Grade = 7 | 8 | 9
export type Stats = { hp: number; stamina: number; temperature: number }
export type StatChange = Partial<Stats>
export type ItemId = 'item_jas_hujan' | 'item_p3k' | 'item_ransum' | 'item_senter' | 'item_jaket_termal' | 'item_masker_kain'
export type Item = {
  id: ItemId
  name: string
  shortName: string
  type: 'equipment' | 'consumable'
  description: string
  icon: string
  image?: string
  effects: StatChange
}
export type Question = {
  id: string
  topic: string
  difficulty: 'Mudah' | 'Sedang' | 'Menantang'
  question: string
  options: string[]
  correctIndex: number
  rewardItemId: ItemId
  penalty: StatChange
  explanation: string
}
export type NatureEvent = {
  id: string
  name: string
  description: string
  visualEffect: 'rain' | 'fog' | 'shake'
  solutionItemIds: ItemId[]
  failPenalty: StatChange
  successMessage: string
  scienceNote: string
}
export type RouteNode = {
  id: string
  name: string
  shortName: string
  altitude: string
  background: string
  description: string
  objective: string
  observation: string
  weather: string
  availableQuestionIds: string[]
  possibleEventIds: string[]
  nextNodeId: string | null
}
export type AnswerRecord = { questionId: string; correct: boolean; selectedIndex: number }
export type GameModal = { kind: 'quiz'; questionId: string; selectedIndex: number | null } | { kind: 'event'; eventId: string } | { kind: 'inventory' } | { kind: 'guide' } | null
export type GameState = {
  runId: string
  phase: 'playing' | 'victory' | 'gameover'
  nodeIndex: number
  stats: Stats
  score: number
  inventory: Partial<Record<ItemId, number>>
  answers: AnswerRecord[]
  modal: GameModal
  answerReaction: 'correct' | 'wrong' | null
  notice: string
}
export type RunSummary = {
  id: string
  date: string
  score: number
  victory: boolean
  correct: number
  answered: number
}
export type Student = {
  username: string
  grade: Grade
  bestScore: number
  expeditions: number
  victories: number
  history: RunSummary[]
}

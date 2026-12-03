import itemData from './items.json'
import questionData from './questions.json'
import eventData from './events.json'
import nodeData from './nodes.json'
import type { Item, ItemId, NatureEvent, Question, RouteNode } from '../types/game'

export const items = itemData as Item[]
export const questions = questionData as Question[]
export const events = eventData as NatureEvent[]
export const nodes = nodeData as RouteNode[]
export const itemById = Object.fromEntries(items.map(item => [item.id, item])) as Record<ItemId, Item>
export const questionById = Object.fromEntries(questions.map(question => [question.id, question])) as Record<string, Question>
export const eventById = Object.fromEntries(events.map(event => [event.id, event])) as Record<string, NatureEvent>

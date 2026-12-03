import { useCallback, useEffect, useState } from 'react'
import type { Grade, RunSummary, Student } from '../types/game'

export const STUDENTS_KEY = 'edugame_students'
const SESSION_KEY = 'edugame_current_student'
export const normalizeUsername = (username: string) => username.trim().normalize('NFKC').toLocaleLowerCase('id-ID')
export const validUsername = (username: string) => /^[\p{L}\p{N}_. -]{2,20}$/u.test(username.trim().normalize('NFKC'))
const nonnegative = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0

export function parseStudents(raw: string | null): Student[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? '[]')
    if (!Array.isArray(parsed)) return []
    const unique = new Set<string>()
    return parsed.filter((entry): entry is Student => {
      if (!entry || typeof entry !== 'object' || typeof entry.username !== 'string' || !validUsername(entry.username) || ![7, 8, 9].includes(entry.grade) || !nonnegative(entry.bestScore) || !nonnegative(entry.expeditions) || !nonnegative(entry.victories) || !Array.isArray(entry.history)) return false
      const key = normalizeUsername(entry.username)
      if (unique.has(key)) return false
      unique.add(key)
      entry.history = entry.history.filter((run: Partial<RunSummary> | null) => run && typeof run.id === 'string' && typeof run.date === 'string' && typeof run.victory === 'boolean' && nonnegative(run.score) && nonnegative(run.correct) && nonnegative(run.answered)).slice(-20)
      return true
    })
  } catch { return [] }
}
function readStorage(key: string) {
  try { return localStorage.getItem(key) } catch { return null }
}
export function useAuth() {
  const [students, setStudents] = useState<Student[]>(() => parseStudents(readStorage(STUDENTS_KEY)))
  const [currentUsername, setCurrentUsername] = useState<string | null>(() => readStorage(SESSION_KEY))
  const [storageAvailable, setStorageAvailable] = useState(true)
  const currentStudent = students.find(student => normalizeUsername(student.username) === normalizeUsername(currentUsername ?? '')) ?? null
  useEffect(() => {
    try { localStorage.setItem(STUDENTS_KEY, JSON.stringify(students)) } catch { setStorageAvailable(false) }
  }, [students])
  useEffect(() => {
    try {
      if (currentUsername) localStorage.setItem(SESSION_KEY, currentUsername)
      else localStorage.removeItem(SESSION_KEY)
    } catch { setStorageAvailable(false) }
  }, [currentUsername])
  const login = (username: string, grade: Grade) => {
    const clean = username.trim().normalize('NFKC')
    if (!validUsername(clean)) return null
    const existing = students.find(student => normalizeUsername(student.username) === normalizeUsername(clean))
    const student: Student = existing ?? { username: clean, grade, bestScore: 0, expeditions: 0, victories: 0, history: [] }
    if (!existing) setStudents(previous => [...previous, student])
    setCurrentUsername(student.username)
    return { student, returning: !!existing }
  }
  const saveResult = useCallback((username: string, summary: RunSummary) => {
    setStudents(previous => previous.map(student => {
      if (normalizeUsername(student.username) !== normalizeUsername(username) || student.history.some(run => run.id === summary.id)) return student
      return { ...student, bestScore: Math.max(student.bestScore, summary.score), expeditions: student.expeditions + 1, victories: student.victories + (summary.victory ? 1 : 0), history: [...student.history, summary].slice(-20) }
    }))
  }, [])
  const logout = () => setCurrentUsername(null)
  return { students, currentStudent, login, logout, saveResult, storageAvailable }
}

import { FoodDiaryEntry } from '../../types/diary'
import { readStorage, removeStorage, writeStorage } from '../local/storage'
import { generateId } from '../../utils/id'

const VERSION = 1

function diaryKey(dateKey: string): string {
  return `diary:${dateKey}`
}

export function getDiaryEntries(dateKey: string): FoodDiaryEntry[] {
  return readStorage<FoodDiaryEntry[]>(diaryKey(dateKey), VERSION, [])
}

function persistDiaryEntries(dateKey: string, entries: FoodDiaryEntry[]): void {
  writeStorage(diaryKey(dateKey), VERSION, entries)
}

export function addDiaryEntry(dateKey: string, entry: FoodDiaryEntry): void {
  persistDiaryEntries(dateKey, [...getDiaryEntries(dateKey), entry])
}

export function updateDiaryEntry(dateKey: string, entry: FoodDiaryEntry): void {
  const entries = getDiaryEntries(dateKey).map((existing) =>
    existing.id === entry.id ? entry : existing,
  )
  persistDiaryEntries(dateKey, entries)
}

export function deleteDiaryEntry(dateKey: string, entryId: string): void {
  persistDiaryEntries(
    dateKey,
    getDiaryEntries(dateKey).filter((entry) => entry.id !== entryId),
  )
}

// Moves an entry to a different meal type and/or date (used for both
// "move to another meal" and, if ever needed, moving across days).
export function moveDiaryEntry(
  fromDateKey: string,
  entryId: string,
  toDateKey: string,
  toMealType: FoodDiaryEntry['mealType'],
): void {
  const sourceEntries = getDiaryEntries(fromDateKey)
  const entry = sourceEntries.find((item) => item.id === entryId)
  if (!entry) return

  persistDiaryEntries(
    fromDateKey,
    sourceEntries.filter((item) => item.id !== entryId),
  )

  const moved = { ...entry, mealType: toMealType }

  if (fromDateKey === toDateKey) {
    persistDiaryEntries(toDateKey, [...getDiaryEntries(toDateKey), moved])
  } else {
    addDiaryEntry(toDateKey, moved)
  }
}

export function copyDiaryDay(fromDateKey: string, toDateKey: string): void {
  const sourceEntries = getDiaryEntries(fromDateKey)
  const copies = sourceEntries.map((entry) => ({
    ...entry,
    id: generateId(),
    createdAt: new Date().toISOString(),
  }))
  persistDiaryEntries(toDateKey, [...getDiaryEntries(toDateKey), ...copies])
}

export function deleteDiaryDay(dateKey: string): void {
  removeStorage(diaryKey(dateKey))
}

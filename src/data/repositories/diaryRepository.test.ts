import { beforeEach, describe, expect, it } from 'vitest'
import {
  addDiaryEntry,
  copyDiaryDay,
  deleteDiaryDay,
  deleteDiaryEntry,
  getDiaryEntries,
  moveDiaryEntry,
  updateDiaryEntry,
} from './diaryRepository'
import { FoodDiaryEntry } from '../../types/diary'

function makeEntry(overrides: Partial<FoodDiaryEntry> = {}): FoodDiaryEntry {
  return {
    id: overrides.id ?? 'entry-1',
    foodName: 'Chicken breast',
    amountGrams: 150,
    calories: 248,
    proteinGrams: 46.5,
    carbohydratesGrams: 0,
    fatGrams: 5.4,
    fiberGrams: 0,
    mealType: 'Lunch',
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

beforeEach(() => {
  localStorage.clear()
})

describe('diaryRepository', () => {
  it('adds and reads back entries for a given date', () => {
    addDiaryEntry('2026-07-22', makeEntry())
    expect(getDiaryEntries('2026-07-22')).toHaveLength(1)
  })

  it('keeps entries separated by date key', () => {
    addDiaryEntry('2026-07-22', makeEntry({ id: 'a' }))
    addDiaryEntry('2026-07-23', makeEntry({ id: 'b' }))

    expect(getDiaryEntries('2026-07-22').map((e) => e.id)).toEqual(['a'])
    expect(getDiaryEntries('2026-07-23').map((e) => e.id)).toEqual(['b'])
  })

  it('edits an existing entry in place', () => {
    addDiaryEntry('2026-07-22', makeEntry({ id: 'a', amountGrams: 100 }))
    updateDiaryEntry('2026-07-22', makeEntry({ id: 'a', amountGrams: 200 }))

    const [entry] = getDiaryEntries('2026-07-22')
    expect(entry.amountGrams).toBe(200)
  })

  it('deletes an entry', () => {
    addDiaryEntry('2026-07-22', makeEntry({ id: 'a' }))
    deleteDiaryEntry('2026-07-22', 'a')
    expect(getDiaryEntries('2026-07-22')).toHaveLength(0)
  })

  it('moves an entry to another meal type', () => {
    addDiaryEntry('2026-07-22', makeEntry({ id: 'a', mealType: 'Lunch' }))
    moveDiaryEntry('2026-07-22', 'a', '2026-07-22', 'Dinner')

    const [entry] = getDiaryEntries('2026-07-22')
    expect(entry.mealType).toBe('Dinner')
  })

  it('copies a day of entries into a new date with new ids', () => {
    addDiaryEntry('2026-07-22', makeEntry({ id: 'a' }))
    copyDiaryDay('2026-07-22', '2026-07-23')

    const copied = getDiaryEntries('2026-07-23')
    expect(copied).toHaveLength(1)
    expect(copied[0].id).not.toBe('a')
    expect(copied[0].foodName).toBe('Chicken breast')
  })

  it('deletes all entries for a day after confirmation', () => {
    addDiaryEntry('2026-07-22', makeEntry({ id: 'a' }))
    deleteDiaryDay('2026-07-22')
    expect(getDiaryEntries('2026-07-22')).toHaveLength(0)
  })

  it('restores entries from localStorage across repository calls (simulated reload)', () => {
    addDiaryEntry('2026-07-22', makeEntry({ id: 'a' }))

    // Simulate a fresh page load: nothing but localStorage persists.
    const restored = getDiaryEntries('2026-07-22')
    expect(restored).toHaveLength(1)
    expect(restored[0].id).toBe('a')
  })

  it('ignores corrupted storage instead of crashing', () => {
    localStorage.setItem('nutrition-tracker:diary:2026-07-22', '{not json')
    expect(() => getDiaryEntries('2026-07-22')).not.toThrow()
    expect(getDiaryEntries('2026-07-22')).toEqual([])
  })
})

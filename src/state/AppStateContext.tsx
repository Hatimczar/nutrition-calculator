import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { FoodDiaryEntry, MealType } from '../types/diary'
import { FoodItem } from '../types/food'
import { SavedMeal } from '../types/meal'
import { NutritionResult } from '../types/nutrition'
import { todayKey } from '../utils/dates'
import { generateId } from '../utils/id'
import {
  addDiaryEntry,
  copyDiaryDay,
  deleteDiaryDay,
  deleteDiaryEntry,
  getDiaryEntries,
  moveDiaryEntry,
  updateDiaryEntry,
} from '../data/repositories/diaryRepository'
import {
  deleteCustomFood,
  getAllFoods,
  recordFoodUsed,
  saveCustomFood,
} from '../data/repositories/foodRepository'
import { deleteMeal, getSavedMeals, saveMeal } from '../data/repositories/mealRepository'
import { getPersistedTargets, savePersistedTargets } from '../data/repositories/targetsRepository'

type NewDiaryEntryInput = Omit<FoodDiaryEntry, 'id' | 'createdAt'>

type AppState = {
  selectedDateKey: string
  setSelectedDateKey: (dateKey: string) => void
  diaryEntries: FoodDiaryEntry[]
  addEntry: (entry: NewDiaryEntryInput, foodId?: string) => void
  editEntry: (entry: FoodDiaryEntry) => void
  removeEntry: (entryId: string) => void
  moveEntry: (entryId: string, mealType: MealType) => void
  duplicateEntry: (entryId: string) => void
  copyYesterday: () => void
  clearDay: () => void

  foods: FoodItem[]
  refreshFoods: () => void
  saveFood: (food: FoodItem) => void
  removeFood: (foodId: string) => void

  meals: SavedMeal[]
  refreshMeals: () => void
  saveMealItem: (meal: SavedMeal) => void
  removeMeal: (mealId: string) => void

  targets: NutritionResult | null
  targetName: string
  targetGoal: string
  targetWeightInput: string
  setTargets: (weight: string, name: string, goal: string, result: NutritionResult | null) => void
}

const AppStateContext = createContext<AppState | null>(null)

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey())
  const [diaryEntries, setDiaryEntries] = useState<FoodDiaryEntry[]>(() =>
    getDiaryEntries(todayKey()),
  )
  const [foods, setFoods] = useState<FoodItem[]>(() => getAllFoods())
  const [meals, setMeals] = useState<SavedMeal[]>(() => getSavedMeals())

  const persistedTargets = useMemo(() => getPersistedTargets(), [])
  const [targetName, setTargetName] = useState(persistedTargets.name)
  const [targetGoal, setTargetGoal] = useState(persistedTargets.goal)
  const [targetWeightInput, setTargetWeightInput] = useState(persistedTargets.weight)
  const [targets, setTargetsState] = useState<NutritionResult | null>(persistedTargets.result)

  const loadDay = useCallback((dateKey: string) => {
    setSelectedDateKey(dateKey)
    setDiaryEntries(getDiaryEntries(dateKey))
  }, [])

  const refreshDiary = useCallback(() => {
    setDiaryEntries(getDiaryEntries(selectedDateKey))
  }, [selectedDateKey])

  const addEntry = useCallback(
    (entry: NewDiaryEntryInput, foodId?: string) => {
      const full: FoodDiaryEntry = {
        ...entry,
        id: generateId(),
        createdAt: new Date().toISOString(),
      }
      addDiaryEntry(selectedDateKey, full)
      if (foodId) recordFoodUsed(foodId)
      refreshDiary()
    },
    [selectedDateKey, refreshDiary],
  )

  const editEntry = useCallback(
    (entry: FoodDiaryEntry) => {
      updateDiaryEntry(selectedDateKey, entry)
      refreshDiary()
    },
    [selectedDateKey, refreshDiary],
  )

  const removeEntry = useCallback(
    (entryId: string) => {
      deleteDiaryEntry(selectedDateKey, entryId)
      refreshDiary()
    },
    [selectedDateKey, refreshDiary],
  )

  const moveEntry = useCallback(
    (entryId: string, mealType: MealType) => {
      moveDiaryEntry(selectedDateKey, entryId, selectedDateKey, mealType)
      refreshDiary()
    },
    [selectedDateKey, refreshDiary],
  )

  const duplicateEntry = useCallback(
    (entryId: string) => {
      const entry = diaryEntries.find((item) => item.id === entryId)
      if (!entry) return
      addDiaryEntry(selectedDateKey, {
        ...entry,
        id: generateId(),
        createdAt: new Date().toISOString(),
      })
      refreshDiary()
    },
    [diaryEntries, selectedDateKey, refreshDiary],
  )

  const copyYesterday = useCallback(() => {
    const [year, month, day] = selectedDateKey.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    date.setDate(date.getDate() - 1)
    const yesterdayKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    copyDiaryDay(yesterdayKey, selectedDateKey)
    refreshDiary()
  }, [selectedDateKey, refreshDiary])

  const clearDay = useCallback(() => {
    deleteDiaryDay(selectedDateKey)
    refreshDiary()
  }, [selectedDateKey, refreshDiary])

  const refreshFoods = useCallback(() => setFoods(getAllFoods()), [])

  const saveFoodItem = useCallback(
    (food: FoodItem) => {
      saveCustomFood(food)
      refreshFoods()
    },
    [refreshFoods],
  )

  const removeFood = useCallback(
    (foodId: string) => {
      deleteCustomFood(foodId)
      refreshFoods()
    },
    [refreshFoods],
  )

  const refreshMeals = useCallback(() => setMeals(getSavedMeals()), [])

  const saveMealItem = useCallback(
    (meal: SavedMeal) => {
      saveMeal(meal)
      refreshMeals()
    },
    [refreshMeals],
  )

  const removeMeal = useCallback(
    (mealId: string) => {
      deleteMeal(mealId)
      refreshMeals()
    },
    [refreshMeals],
  )

  const setTargets = useCallback(
    (weight: string, name: string, goal: string, result: NutritionResult | null) => {
      setTargetWeightInput(weight)
      setTargetName(name)
      setTargetGoal(goal)
      setTargetsState(result)
      savePersistedTargets({ weight, name, goal, result })
    },
    [],
  )

  const value: AppState = {
    selectedDateKey,
    setSelectedDateKey: loadDay,
    diaryEntries,
    addEntry,
    editEntry,
    removeEntry,
    moveEntry,
    duplicateEntry,
    copyYesterday,
    clearDay,
    foods,
    refreshFoods,
    saveFood: saveFoodItem,
    removeFood,
    meals,
    refreshMeals,
    saveMealItem,
    removeMeal,
    targets,
    targetName,
    targetGoal,
    targetWeightInput,
    setTargets,
  }

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState(): AppState {
  const context = useContext(AppStateContext)
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider')
  }
  return context
}

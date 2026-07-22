import { NutritionResult } from '../../types/nutrition'
import { readStorage, writeStorage } from '../local/storage'

const TARGETS_KEY = 'targets'
const VERSION = 1

export type PersistedTargets = {
  name: string
  goal: string
  weight: string
  result: NutritionResult | null
}

const DEFAULT_TARGETS: PersistedTargets = {
  name: '',
  goal: '',
  weight: '',
  result: null,
}

export function getPersistedTargets(): PersistedTargets {
  return readStorage<PersistedTargets>(TARGETS_KEY, VERSION, DEFAULT_TARGETS)
}

export function savePersistedTargets(targets: PersistedTargets): void {
  writeStorage(TARGETS_KEY, VERSION, targets)
}

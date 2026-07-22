import { FoodItem } from '../../types/food'

// Architecture placeholder for future barcode scanning. No external barcode
// database is wired up — the local mock always resolves null so calling
// code can already branch on "not found" without inventing product data.
export interface FoodLookupService {
  lookupByBarcode(barcode: string): Promise<FoodItem | null>
}

export class LocalMockFoodLookupService implements FoodLookupService {
  async lookupByBarcode(_barcode: string): Promise<FoodItem | null> {
    return null
  }
}

export const foodLookupService: FoodLookupService = new LocalMockFoodLookupService()

# Daily Nutrition Calculator

A mobile-friendly nutrition calculator based on body weight (kg), plus a full food diary: log
foods and meals, build reusable recipes, and compare consumption against your daily targets. All
calculations run locally in the browser — no external API calls. Data is stored only in
`localStorage` on your device; nothing is sent anywhere.

## Setup & Run

```bash
npm install
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`).

Run the test suite:

```bash
npm test
```

Build for production:

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
  types/
    nutrition.ts     NutritionResult / ValidationResult (target calculator)
    food.ts            FoodItem, FoodNutritionResult, NutritionPerServing (packaged labels)
    diary.ts             FoodDiaryEntry, MealType, DailyNutritionTotals, NutritionRemaining
    meal.ts                SavedMeal, SavedMealIngredient
  utils/
    nutritionCalculator.ts   Target formulas (calculateNutrition) — single source of truth
    validation.ts             Weight input validation (validateWeight)
    foodValidation.ts          Food/packaged-label/servings/portion validation
    id.ts                       ID generation
    dates.ts                     Local-timezone date-key helpers (diary is keyed per calendar day)
  domain/calculations/
    foodNutrition.ts    Per-100g, packaged-label, meal, per-serving, and partial-portion math
    dailyTotals.ts        Daily totals across a diary + remaining-vs-target comparison
  data/
    seed/starterFoods.ts       ~20 approximate starter foods (clearly not exact/medical data)
    local/storage.ts             Versioned localStorage read/write wrapper
    repositories/                foodRepository, diaryRepository, mealRepository, targetsRepository
    services/foodLookupService.ts   FoodLookupService interface + local mock (barcode placeholder)
  state/
    AppStateContext.tsx   Shared app state (selected date, diary, foods, meals, targets)
  components/            Shared UI: ResultCard, ProgressBar, ConfirmDialog, EmptyState, etc.
  features/
    targets/          The original weight → target calculator (unchanged formulas/behavior)
    dashboard/         Targets vs. consumed, remaining amounts, progress bars, quick add
    food-search/        Search across starter + custom foods, recent-first ordering
    food-entry/           Saved-food picker, manual entry, packaged-label entry (all with live preview)
    diary/                  Date selector, per-meal sections, entry edit/delete/move/duplicate
    meals/                     Create/edit/delete saved meals/recipes, add full or partial portion
    custom-foods/               Manage custom foods (create/edit/delete/search)
  App.tsx               Tab navigation across all of the above
```

Calculation and validation logic are fully separated from UI components. The six target formulas
live only in `utils/nutritionCalculator.ts` — every screen that needs a target (Dashboard, food
entry previews) imports it rather than re-implementing it.

## Target Formulas (W = body weight in kg) — unchanged

| Metric | Formula | Rounding |
|---|---|---|
| Calories | `W × 26` | nearest whole kcal |
| Protein | `W × 2` | nearest whole gram |
| Fat | `Calories ÷ 30` | 1 decimal |
| Fiber | `(Calories ÷ 1000) × 14` | 1 decimal |
| Carbohydrates | `(Calories − Protein×4 − Fat×9) ÷ 4` | 1 decimal |
| Water | `W ÷ 30` | 2 decimals |

The selected Goal (Maintenance / Fat Loss / Muscle Gain) is display-only and never changes these
formulas.

## Food Nutrition Formulas

| Case | Formula |
|---|---|
| Food eaten (per 100 g) | `nutrient × (amountGrams ÷ 100)` |
| Packaged food | `nutrientPerServing × servingsEaten` |
| Packaged → per-100g equivalent | `nutrientPerServing ÷ servingSizeGrams × 100` |
| Meal total | sum of each ingredient's own per-100g contribution |
| Recipe per serving | `mealTotal ÷ numberOfServings` |
| Partial meal portion (%) | `mealTotal × (portionPercent ÷ 100)` |
| Partial meal portion (grams) | `mealTotal × (gramsConsumed ÷ mealTotalWeightGrams)` |

Rounding for display only (internal math stays full precision): calories → whole number; protein,
carbohydrates, fat, fiber → 1 decimal.

## Validation Rules

**Weight target calculator** (unchanged): required, positive, decimals allowed, 20–300 kg range,
never renders `NaN`/`Infinity`.

**Food entry**: food name required; all per-100g/per-serving nutrient values must be non-negative
numbers (fiber may be 0); amount eaten, serving size, servings eaten, and recipe servings must all
be greater than zero; unrealistic magnitudes are rejected (e.g. calories per 100 g > 900) rather
than silently clamped. Every invalid case shows a plain-language, field-level message and never
crashes the app.

## Storage & Migration Notes

Everything is persisted to `localStorage` under keys prefixed `nutrition-tracker:`, each wrapped in
a `{ version, data }` envelope (see `data/local/storage.ts`):

- `targets` — weight/name/goal + last computed `NutritionResult`
- `customFoods` — user-created foods
- `meals` — saved meals/recipes
- `diary:<YYYY-MM-DD>` — one array of entries per calendar day (local timezone, not UTC, so the
  diary always matches the day the user actually sees)
- `recentFoods` — recently-logged food IDs, most recent first, for search ordering

If a stored value's version doesn't match what the app expects, or the JSON fails to parse, it's
discarded and the app falls back to an empty/default value instead of crashing. **To migrate a
schema change**: bump the `VERSION` constant in the relevant repository file and, if old data
should be preserved, add a transform step in `readStorage`'s version-mismatch branch (currently it
just discards — this is the hook point for a real migration later).

## Test Coverage

`npm test` runs Vitest (jsdom environment) over:

- `domain/calculations/foodNutrition.test.ts` — per-100g scaling (incl. the spec example: chicken
  breast 165/31/0/3.6/0 per 100g → 150g → 248 kcal / 46.5g protein / 0g carbs / 5.4g fat / 0g
  fiber), packaged-food math + per-100g derivation, meal totals, per-serving division, partial
  portions by percentage and by grams, zero-fiber foods, decimal gram amounts
- `domain/calculations/dailyTotals.test.ts` — daily/per-meal totals, remaining-vs-target
  (never negative), over-target "exceeded by" values, progress clamped to 100%, water shown as
  not-yet-logged
- `data/repositories/diaryRepository.test.ts` — add/edit/delete/move/duplicate entries, date
  separation, copy-a-day, delete-a-day, corrupted-storage recovery, and restoration after a
  simulated reload

Also manually verified end-to-end in-browser: full add-food → diary → dashboard flow, multi-
ingredient saved meal creation and partial-portion logging, dark mode and mobile layout, and full
page reload persistence of targets, diary, and saved meals.

## Barcode Scanning (architecture placeholder)

`data/services/foodLookupService.ts` defines a `FoodLookupService` interface
(`lookupByBarcode(barcode): Promise<FoodItem | null>`) with a local mock that always resolves
`null`. No external barcode database is wired up — this only reserves the integration point for a
future version.

## Disclaimer

Shown throughout the app: results are general estimates, not a substitute for advice from a
qualified doctor, dietitian, or nutrition professional, and nutrition values may vary by brand,
portion size, ingredients, and preparation method.

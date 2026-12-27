export type HeightOption = { value: string; label: string }

const MIN_FEET = 4
const MAX_FEET = 7

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cm / 2.54)
  return { feet: Math.floor(totalInches / 12), inches: totalInches % 12 }
}

export function feetInchesToCm(feet: number, inches: number): number {
  return Math.round((feet * 12 + inches) * 2.54)
}

/** Display height stored in cm the Indian way, for example 5'6". */
export function formatHeightFeet(value?: number | string | null): string {
  if (value == null || value === '') return ''
  const cm = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(cm) || cm <= 0) return ''
  const { feet, inches } = cmToFeetInches(cm)
  return `${feet}'${inches}"`
}

export const HEIGHT_OPTIONS: HeightOption[] = (() => {
  const options: HeightOption[] = []
  for (let feet = MIN_FEET; feet <= MAX_FEET; feet += 1) {
    for (let inches = 0; inches < 12; inches += 1) {
      options.push({
        value: String(feetInchesToCm(feet, inches)),
        label: `${feet}'${inches}"`,
      })
    }
  }
  return options
})()

/** Height choices in feet/inches (cm values for the API), keeping any existing non-standard value selectable. */
export function heightOptions(currentValue?: string | number | null): HeightOption[] {
  if (currentValue == null || currentValue === '') return HEIGHT_OPTIONS
  const value = String(currentValue)
  if (HEIGHT_OPTIONS.some((option) => option.value === value)) return HEIGHT_OPTIONS
  return [...HEIGHT_OPTIONS, { value, label: formatHeightFeet(value) }].sort(
    (a, b) => Number(a.value) - Number(b.value)
  )
}

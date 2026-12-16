import type { FormValues } from '@/hooks'
import type { ServiceData } from '@/infra/http/service.type'
import type { ColumnBehavior } from './types'

export const areFieldValuesEqual = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false

    const remaining = [...b]
    return a.every(value => {
      const index = remaining.findIndex(other =>
        areFieldValuesEqual(value, other),
      )
      if (index === -1) return false
      remaining.splice(index, 1)
      return true
    })
  }

  return (
    typeof a === 'object' &&
    a !== null &&
    'id' in a &&
    typeof b === 'object' &&
    b !== null &&
    'id' in b &&
    Object.is(a.id, b.id)
  )
}

export const getComparableValue = (
  value: unknown,
  column: Pick<ColumnBehavior['usefulDef'], 'type' | 'isMultiple' | 'withTime'>,
): unknown => {
  if (value == null && column.type !== 'ref') return null

  if (column.type === 'ref') {
    const getId = (ref: unknown) =>
      typeof ref === 'object' && ref !== null && 'id' in ref ? ref.id : ref

    if (column.isMultiple) {
      return Array.isArray(value)
        ? value.map(getId).filter(id => id != null)
        : value == null
          ? []
          : value
    }

    return value == null ? undefined : getId(value)
  }

  if (column.type === 'datetime' && typeof value === 'string') {
    if (!column.withTime) return value.slice(0, 10)

    const timestamp = Date.parse(value)
    if (Number.isFinite(timestamp)) {
      return new Date(timestamp).toISOString().slice(0, 16)
    }
  }

  if (
    column.type === 'number' &&
    (typeof value === 'number' || typeof value === 'string')
  ) {
    return String(value)
  }

  return value
}

export const getChangedFormData = (
  formValues: FormValues,
  column: ColumnBehavior,
  currentValues: unknown[],
  clearEmpty: boolean,
): ServiceData => {
  if (column.usefulDef.input.isHidden) return {}

  const fieldData: ServiceData = {}
  column.writeFormValue(formValues, fieldData, clearEmpty)

  const updateData: ServiceData = {}
  Object.entries(fieldData).forEach(([key, value]) => {
    const comparableValue = getComparableValue(value, column.usefulDef)
    if (
      currentValues.some(
        currentValue =>
          !areFieldValuesEqual(
            getComparableValue(currentValue, column.usefulDef),
            comparableValue,
          ),
      )
    ) {
      updateData[key] = value
    }
  })

  return updateData
}

import { startTransition, useEffect, useMemo, useState } from 'react'
import type {
  ColumnKey,
  RowKey,
  TableState,
} from '../contexts/Table/table.store'
import type { ColumnBehavior } from '@/shared/core/types'

type Row = object
type TableColumn = ColumnBehavior
export type RenderedRow = { key: string; row: Record<string, unknown> }

export const getRowValue = (row: Row, key: string): unknown =>
  Reflect.get(row, key)

export const toTableRow = (
  row: Row,
  rowKey: ColumnKey,
  renderedColumns: TableColumn[],
) => ({
  key: String(getRowValue(row, rowKey)),
  row: renderedColumns.reduce<Record<string, unknown>>(
    (renderedRow, { usefulDef: { key } }) => {
      if (Object.prototype.hasOwnProperty.call(row, key)) {
        Reflect.set(renderedRow, key, getRowValue(row, key))
      }
      return renderedRow
    },
    { [rowKey]: getRowValue(row, rowKey) },
  ),
})

export const compareRows = (
  first: Row,
  second: Row,
  sorting: {
    columnKey: ColumnKey
    sort: 'asc' | 'desc'
    compare?: (first: unknown, second: unknown) => number
  }[],
) => {
  // Evalúa los criterios por prioridad; los valores vacíos siempre quedan al final.
  for (const { columnKey, sort, compare } of sorting) {
    const firstValue = getRowValue(first, columnKey)
    const secondValue = getRowValue(second, columnKey)

    if (firstValue == null || secondValue == null) {
      if (firstValue == null && secondValue == null) continue
      return firstValue == null ? 1 : -1
    }

    const comparison = compare?.(firstValue, secondValue) ?? 0
    if (comparison !== 0) return sort === 'asc' ? comparison : -comparison
  }

  return 0
}

export const useRenderedRows = (
  rows: Row[],
  rowKey: ColumnKey,
  renderedColumns: TableColumn[],
  columnFilters: TableState['columnFilters'],
  columnsByKey: Map<ColumnKey, TableColumn>,
  sorting: Parameters<typeof compareRows>[2],
) => {
  const input = useMemo(
    () => ({
      rows,
      rowKey,
      renderedColumns,
      columnFilters,
      columnsByKey,
      sorting,
    }),
    [rows, rowKey, renderedColumns, columnFilters, columnsByKey, sorting],
  )
  const [result, setResult] = useState<{
    input: typeof input
    rows: RenderedRow[]
    keys: RowKey[]
    error?: unknown
  }>()

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    const filteredRows: Row[] = []
    const renderedRows: RenderedRow[] = []
    const keys: RowKey[] = []
    let index = 0
    let phase: 'filter' | 'sort' | 'render' = 'filter'
    let source = filteredRows
    let target: Row[] = []
    let width = 1
    let left = 0
    let first = 0
    let second = 0
    let output = 0

    const work = () => {
      try {
        // Cede el hilo entre bloques para permitir eventos y repintados.
        const deadline = performance.now() + 8
        let steps = 0
        while (steps++ < 500 && performance.now() < deadline) {
          if (phase === 'filter') {
            if (index === rows.length) {
              index = 0
              phase =
                sorting.length && filteredRows.length > 1 ? 'sort' : 'render'
              continue
            }
            const row = rows[index++]
            if (
              columnFilters.every(({ columnKey, filters }) => {
                const value = getRowValue(row, columnKey)
                const isEmpty =
                  value == null || (Array.isArray(value) && value.length === 0)
                if (filters.valueState === 'null') return isEmpty
                if (filters.valueState === 'value' && isEmpty) return false
                const column = columnsByKey.get(columnKey)
                return (
                  !column?.applyTableFilter ||
                  column.applyTableFilter(value, filters.custom)
                )
              })
            ) {
              filteredRows.push(row)
            }
          } else if (phase === 'sort') {
            // Merge sort estable e incremental, sin mutar las filas originales.
            if (left >= source.length) {
              source = target
              target = []
              width *= 2
              left = 0
              first = 0
              second = Math.min(width, source.length)
              output = 0
              if (width >= source.length) phase = 'render'
              continue
            }
            const middle = Math.min(left + width, source.length)
            const end = Math.min(left + 2 * width, source.length)
            if (output === left) {
              first = left
              second = middle
            }
            if (
              first < middle &&
              (second >= end ||
                compareRows(source[first], source[second], sorting) <= 0)
            ) {
              target[output++] = source[first++]
            } else {
              target[output++] = source[second++]
            }
            if (output === end) left = end
          } else {
            if (index === source.length) {
              startTransition(() => {
                if (!cancelled) setResult({ input, rows: renderedRows, keys })
              })
              return
            }
            const row = toTableRow(source[index++], rowKey, renderedColumns)
            renderedRows.push(row)
            keys.push(row.key)
          }
        }
        if (!cancelled) timer = setTimeout(work, 0)
      } catch (error) {
        if (!cancelled) setResult({ input, rows: [], keys: [], error })
      }
    }

    timer = setTimeout(work, 0)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [
    input,
    rows,
    rowKey,
    renderedColumns,
    columnFilters,
    columnsByKey,
    sorting,
  ])

  if (result?.input === input && 'error' in result) throw result.error

  return {
    renderedRows: result?.rows ?? [],
    filteredRowKeys: result?.keys ?? [],
    isRendering: result?.input !== input,
  }
}

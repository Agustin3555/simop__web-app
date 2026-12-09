import { useMemo } from 'react'
import { useTable } from '../contexts/Table/useTable.hook'
import type { ColumnKey, RowKey } from '../contexts/Table/table.store'
import {
  compareRows,
  getRowValue,
  toTableRow,
  useRenderedRows,
} from './useRenderedRows.hook'
import type { ColumnBehavior } from '@/shared/core/types'
import type { DragEndEvent } from '@dnd-kit/react'
import { isSortable } from '@dnd-kit/react/sortable'

type Row = object
type TableColumn = ColumnBehavior
type TableRow = { row: Record<string, unknown> }

export type CalcResults = (
  { calc: string; label: string; result: unknown } | undefined
)[]

const getCalcResults = (
  rows: TableRow[],
  columns: TableColumn[],
  columnCalcs: { columnKey: ColumnKey; calc: string }[],
): CalcResults =>
  columns.map(({ usefulDef: { key }, getTableFooterCalcs }) => {
    if (!getTableFooterCalcs) return

    const { calc } = columnCalcs.find(c => c.columnKey === key) ?? {}
    if (!calc) return

    const values = rows.map(({ row }) => row[key])
    const { label, getResult } = getTableFooterCalcs()[calc]
    return { calc, label, result: getResult(values) }
  })

const validateRows = (
  data: Row[],
  rowKey: ColumnKey,
): {
  rows: Row[]
  keys: RowKey[]
} => {
  const rows: Row[] = []
  const keys: RowKey[] = []

  for (const row of data) {
    const key = getRowValue(row, rowKey)
    // La selección de filas necesita una clave estable y compatible con React.
    if (typeof key !== 'string' && typeof key !== 'number') {
      throw new Error(
        `Table: rowKey "${rowKey}" must reference a string or number in every data row.`,
      )
    }

    keys.push(String(key))
    rows.push(row)
  }

  return { rows, keys }
}

const sortColumnsByOrder = (
  columns: TableColumn[],
  columnOrder: ColumnKey[],
) => {
  const order = new Map<ColumnKey, number>()

  // Si el orden contiene claves repetidas, prevalece su primera aparición.
  columnOrder.forEach((key, index) => {
    if (!order.has(key)) order.set(key, index)
  })

  return columns
    .map((column, index) => ({
      column,
      index,
      order: order.get(column.usefulDef.key) ?? Number.POSITIVE_INFINITY,
    }))
    .sort((a, b) => a.order - b.order || a.index - b.index)
    .map(({ column }) => column)
}

const getOrderedColumns = (
  columns: TableColumn[],
  columnVisibility: ColumnKey[],
  columnOrder: ColumnKey[],
) => {
  const hiddenColumnKeys = new Set(columnVisibility)
  const hiddenColumns = columns.filter(({ usefulDef: { key } }) =>
    hiddenColumnKeys.has(key),
  )
  const renderedColumns = columns.filter(
    ({ usefulDef: { key } }) => !hiddenColumnKeys.has(key),
  )

  return {
    renderedColumns: sortColumnsByOrder(renderedColumns, columnOrder),
    hiddenColumns: sortColumnsByOrder(hiddenColumns, columnOrder),
  }
}

const reorderColumnKeys = (
  columns: TableColumn[],
  visibleColumns: TableColumn[],
  columnOrder: ColumnKey[],
  fromIndex: number,
  toIndex: number,
) => {
  const columnKeys = new Set<ColumnKey>(
    columns.map(({ usefulDef: { key } }) => key),
  )
  const includedKeys = new Set<ColumnKey>()
  const completeOrder: ColumnKey[] = []

  // Elimina claves obsoletas y duplicadas, y agrega columnas nuevas al final.
  for (const key of columnOrder) {
    if (!columnKeys.has(key) || includedKeys.has(key)) continue
    completeOrder.push(key)
    includedKeys.add(key)
  }

  for (const key of columnKeys) {
    if (includedKeys.has(key)) continue
    completeOrder.push(key)
  }

  const reorderedVisibleKeys = visibleColumns.map(
    ({ usefulDef: { key } }) => key,
  )
  const [movedKey] = reorderedVisibleKeys.splice(fromIndex, 1)
  reorderedVisibleKeys.splice(toIndex, 0, movedKey)

  // Solo reemplaza los espacios visibles para preservar el orden de las ocultas.
  const visibleKeySet = new Set<ColumnKey>(reorderedVisibleKeys)
  let visibleIndex = 0

  return completeOrder.map(key => {
    if (!visibleKeySet.has(key)) return key
    return reorderedVisibleKeys[visibleIndex++]
  })
}

export const useTableModel = (data: Row[], rowKey: ColumnKey) => {
  const validation = useMemo(() => validateRows(data, rowKey), [data, rowKey])

  const columns = useTable(s => s.columns)
  const columnOrder = useTable(s => s.columnOrder)
  const columnVisibility = useTable(s => s.columnVisibility)
  const columnWidths = useTable(s => s.columnWidths)
  const columnFilters = useTable(s => s.columnFilters)
  const columnSorting = useTable(s => s.columnSorting)
  const columnCalcs = useTable(s => s.columnCalcs)
  const rowSelection = useTable(s => s.rowSelection)
  const setColumnOrder = useTable(s => s.setColumnOrder)

  const { renderedColumns, hiddenColumns } = useMemo(
    () => getOrderedColumns(columns, columnVisibility, columnOrder),
    [columnOrder, columnVisibility, columns],
  )

  const columnsByKey = useMemo(
    () =>
      new Map<ColumnKey, TableColumn>(
        columns.map(column => [column.usefulDef.key, column]),
      ),
    [columns],
  )

  const sorting = useMemo(
    () =>
      [...columnSorting]
        .sort((a, b) => a.order - b.order)
        .map(sort => ({
          ...sort,
          compare: columnsByKey.get(sort.columnKey)?.compareTableValues,
        })),
    [columnSorting, columnsByKey],
  )

  const handleColumnDragEnd = (event: DragEndEvent) => {
    if (event.canceled) return

    const { source } = event.operation
    if (!isSortable(source)) return

    const fromIndex = renderedColumns.findIndex(
      ({ usefulDef: { key } }) => key === source.id,
    )
    const toIndex = source.sortable.index
    if (
      fromIndex < 0 ||
      toIndex < 0 ||
      toIndex >= renderedColumns.length ||
      fromIndex === toIndex
    )
      return

    setColumnOrder(
      reorderColumnKeys(
        columns,
        renderedColumns,
        columnOrder,
        fromIndex,
        toIndex,
      ),
    )
  }

  const { renderedRows, filteredRowKeys, isRendering } = useRenderedRows(
    validation.rows,
    rowKey,
    renderedColumns,
    columnFilters,
    columnsByKey,
    sorting,
  )

  const selectedRowKeys = useMemo(() => new Set(rowSelection), [rowSelection])

  const selectedRows = useMemo(() => {
    const rows = validation.rows.filter(row =>
      selectedRowKeys.has(String(getRowValue(row, rowKey))),
    )
    if (sorting.length) rows.sort((a, b) => compareRows(a, b, sorting))
    return rows.map(row => toTableRow(row, rowKey, renderedColumns))
  }, [renderedColumns, rowKey, selectedRowKeys, sorting, validation.rows])

  const columnSizeVars = useMemo(() => {
    const widthsByKey = new Map<ColumnKey, number>(
      columnWidths.map(({ columnKey, points }) => [columnKey, points]),
    )

    // Prioriza el ancho ajustado por el usuario y usa el tamaño definido como respaldo.
    return Object.fromEntries(
      columns.map(({ usefulDef: { key, column } }) => [
        `col-${key}-size`,
        `calc(${widthsByKey.get(key) ?? column.size} * 1rem)`,
      ]),
    )
  }, [columnWidths, columns])

  const renderedCalcResults: CalcResults = useMemo(
    () => getCalcResults(renderedRows, renderedColumns, columnCalcs),
    [columnCalcs, renderedColumns, renderedRows],
  )

  const selectedCalcResults: CalcResults = useMemo(
    () => getCalcResults(selectedRows, renderedColumns, columnCalcs),
    [columnCalcs, renderedColumns, selectedRows],
  )

  return {
    renderedColumns,
    hiddenColumns,
    columnSizeVars,
    handleColumnDragEnd,

    renderedRows,
    isRendering,
    selectedRows,
    allRowKeys: validation.keys,
    filteredRowKeys,

    renderedCalcResults,
    selectedCalcResults,
  }
}

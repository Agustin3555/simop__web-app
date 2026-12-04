import './LocalEdit.css'
import { useMemo } from 'react'
import { useSubmitAction } from '@/hooks'
import { useTableDef } from '../../hooks/useTableDef.hook'
import { useTable } from '@/shared/components/Table/contexts/Table/useTable.hook'
import {
  getEditQueryKey,
  useTableQuery,
} from '../../hooks/useTableQuery.hook'
import { useQuery } from '@tanstack/react-query'
import { Icon, Loader } from '@/components'
import Form from '../Form/Form'
import { Explanation } from './components'
import { ColumnDef } from '@/shared/core/types'
import { clsx } from '@/helpers'

const areFieldValuesEqual = (a: unknown, b: unknown): boolean => {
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

const getComparableValue = (value: unknown, column: ColumnDef): unknown => {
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

const LocalEditBody = () => {
  const rowSelection = useTable(s => s.rowSelection)
  const deselectAllRows = useTable(s => s.deselectAllRows)

  const isMultiple = 1 < rowSelection.length

  const {
    tableDef: {
      key,
      anchorColumnKey,
      columnDefs,
      mutationColumns,
      mutationColumnGroups,
      services,
    },
    columns,
  } = useTableDef()

  const { data: selectedEntities } = useQuery({
    queryKey: getEditQueryKey(key, rowSelection),
    queryFn: async () => await services.getMany(rowSelection.map(Number)),
  })

  const { updateManyItems } = useTableQuery()

  const fieldGroups = useMemo(() => {
    if (!selectedEntities) return

    return mutationColumnGroups.map(({ columnKeys, ...rest }) => ({
      fields: columnKeys.map(columnKey => {
        const value = selectedEntities[0][columnKey]
        const mix = selectedEntities.some(
          e => !areFieldValuesEqual(value, e[columnKey]),
        )

        return columns
          .find(c => c.usefulDef.key === columnKey)!
          .getFormField(mix ? undefined : value, { editMode: true, mix })
      }),
      ...rest,
    }))
  }, [selectedEntities, mutationColumnGroups, columns])

  const submitActionResult = useSubmitAction(
    async ({ formValues, setError, setSuccess }) => {
      try {
        if (!selectedEntities?.length) return

        const updateData: Record<string, unknown> = {}

        mutationColumns.forEach(columnKey => {
          const column = columns.find(c => c.usefulDef.key === columnKey)!
          const columnDef = columnDefs.find(c => c.key === columnKey)!
          const fieldData: Record<string, unknown> = {}
          const mix = selectedEntities.some(
            e =>
              !areFieldValuesEqual(
                selectedEntities[0][columnKey],
                e[columnKey],
              ),
          )
          column.writeFormValue(formValues, fieldData, !mix)

          Object.entries(fieldData).forEach(([key, value]) => {
            const newValue = getComparableValue(value, columnDef)
            if (
              selectedEntities.some(
                entity =>
                  !areFieldValuesEqual(
                    getComparableValue(entity[columnKey], columnDef),
                    newValue,
                  ),
              )
            ) {
              updateData[key] = value
            }
          })
        })

        if (Object.keys(updateData).length > 0) {
          await updateManyItems(rowSelection.map(Number), updateData)
        }
        deselectAllRows()

        await setSuccess()
      } catch (error) {
        await setError()
      }
    },
  )

  return selectedEntities ? (
    <>
      <header>
        <div className={clsx('card', { isMultiple })}>
          {isMultiple && (
            <div className="alert">
              <Icon iconClass="fa-solid fa-triangle-exclamation" />
              <p>
                <strong>Edición multiple activada</strong>
                <small>{selectedEntities.length} elementos seleccionados</small>
              </p>
            </div>
          )}
          <span>Editando:</span>
          <ol className="ui-s scroll-fade">
            {selectedEntities.map(entity => (
              <li key={entity.id}>{entity[anchorColumnKey]}</li>
            ))}
          </ol>
        </div>
      </header>
      <Form
        key={JSON.stringify([key, rowSelection])}
        enableReset
        holdToConfirm={isMultiple}
        {...submitActionResult}
        {...{ fieldGroups }}
      />
    </>
  ) : (
    <Loader />
  )
}

export const LocalEdit = () => {
  const rowSelection = useTable(s => s.rowSelection)

  return (
    <div className="cmp-local-edit">
      {/* <div className="alert text">
        En mantenimiento, disculpe las molestias 🙏🏻
      </div> */}
      {rowSelection.length ? <LocalEditBody /> : <Explanation />}
    </div>
  )
}

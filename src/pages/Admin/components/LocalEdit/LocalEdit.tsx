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
import { clsx } from '@/helpers'
import {
  areFieldValuesEqual,
  getChangedFormData,
} from '@/shared/core/form.helper'

const LocalEditBody = () => {
  const rowSelection = useTable(s => s.rowSelection)
  const deselectAllRows = useTable(s => s.deselectAllRows)

  const isMultiple = 1 < rowSelection.length

  const {
    tableDef: {
      key,
      anchorColumnKey,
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
          const mix = selectedEntities.some(
            e =>
              !areFieldValuesEqual(
                selectedEntities[0][columnKey],
                e[columnKey],
              ),
          )
          Object.assign(
            updateData,
            getChangedFormData(
              formValues,
              column,
              selectedEntities.map(entity => entity[columnKey]),
              !mix,
            ),
          )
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

import './Cell.css'
import { useSubmitAction } from '@/hooks'
import { ServiceData } from '@/infra/http/service.type'
import { ColumnBehavior } from '@/shared/core/types'
import { Button } from '@/shared/components/Button/Button'
import { TableProps } from '@/shared/components/Table/Table'

interface CellProps extends Pick<TableProps, 'updater'> {
  rowId: string
  column: ColumnBehavior
  value: unknown
  editMode: boolean
}

export const Cell = ({
  rowId,
  column: {
    usefulDef: {
      key,
      input: { isHidden },
    },
    getFormField,
    writeFormValue,
    getTableCell,
  },
  value,
  updater,
  editMode,
}: CellProps) => {
  const { handleSubmit, actionState } = useSubmitAction(
    async ({ formValues, setSuccess, setError }) => {
      try {
        const data: ServiceData = {}
        writeFormValue(formValues, data, true)
        await updater!(rowId, data)

        await setSuccess()
      } catch (error) {
        await setError()
      }
    },
  )

  return (
    <div className="cmp-cell" style={{ width: `var(--col-${key}-size)` }}>
      {updater && editMode && !isHidden ? (
        <form onSubmit={handleSubmit}>
          {getFormField(value, { showLabel: false, editMode: true })}
          <Button
            iconClass="fa-solid fa-check"
            size="s"
            submit
            {...{ actionState }}
          />
        </form>
      ) : (
        getTableCell(value)
      )}
    </div>
  )
}

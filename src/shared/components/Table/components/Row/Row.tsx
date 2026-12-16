import './Row.css'
import { useSubmitAction } from '@/hooks/useSubmitAction.hook'
import { useTable } from '../../contexts/Table/useTable.hook'
import { Button } from '@/shared/components/Button/Button'
import { Checker } from '@/shared/components/Checker/Checker'
import { Cell } from './components'
import { ColumnBehavior } from '@/shared/core/types'
import { RenderedRow } from '../../hooks/useRenderedRows.hook'
import { TableProps } from '../../Table'

export interface RowProps {
  renderedColumns: ColumnBehavior[]
  data: RenderedRow
  editMode: boolean
  updater: TableProps['updater']
}

export const Row = ({
  renderedColumns,
  editMode,
  data: { key, row },
  updater,
}: RowProps) => {
  const rowSelection = useTable(s => s.rowSelection)
  const setRowSelection = useTable(s => s.setRowSelection)

  const selected = rowSelection.includes(key)
  const isReadyForEdit = editMode && selected

  const submitEditAction = useSubmitAction(
    async ({ formValues, setError, setSuccess }) => {
      try {
        await setSuccess()
      } catch (error) {
        await setError()
      }
    },
  )

  const content = (
    <>
      <div className="sticky-column">
        {!editMode && (
          <label title="Alternar selección">
            <input
              type="checkbox"
              checked={selected}
              hidden
              onChange={() => setRowSelection(key)}
            />
            <Checker />
          </label>
        )}
        {isReadyForEdit && (
          <Button
            iconClass="fa-solid fa-check"
            size="s"
            submit
            actionState={submitEditAction.actionState}
          />
        )}
      </div>
      {renderedColumns.map(c => (
        <Cell
          key={`${key}-${c.usefulDef.key}`}
          rowId={key}
          column={c}
          value={row[c.usefulDef.key]}
          editMode={isReadyForEdit}
          {...{ updater }}
        />
      ))}
    </>
  )

  return (
    <li className="cmp-row">
      {isReadyForEdit ? (
        <form onSubmit={submitEditAction.handleSubmit}>{content}</form>
      ) : (
        content
      )}
    </li>
  )
}

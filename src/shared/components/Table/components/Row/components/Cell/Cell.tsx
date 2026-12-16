import './Cell.css'
import { ColumnBehavior } from '@/shared/core/types'
import { TableProps } from '@/shared/components/Table/Table'

interface CellProps extends Pick<TableProps, 'updater'> {
  rowId: string
  column: ColumnBehavior
  value: unknown
  editMode: boolean
}

export const Cell = ({
  column: {
    usefulDef: {
      key,
      input: { isHidden },
    },
    getFormField,
    getTableCell,
  },
  value,
  updater,
  editMode,
}: CellProps) => {
  return (
    <div className="cmp-cell" style={{ width: `var(--col-${key}-size)` }}>
      {updater && editMode && !isHidden
        ? getFormField(value, { showLabel: false, editMode: true })
        : getTableCell(value)}
    </div>
  )
}

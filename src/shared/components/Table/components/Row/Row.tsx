import './Row.css'
import { Cell, RowSelectorCell } from './components'
import { ColumnBehavior } from '@/shared/core/types'
import { RenderedRow } from '../../hooks/useRenderedRows.hook'
import { ServiceData } from '@/infra/http/service.type'

export interface TableProps {
  renderedColumns: ColumnBehavior[]
  data: RenderedRow
  editMode: boolean
  updater?: (id: string, data: ServiceData) => Promise<void>
}

export const Row = ({
  renderedColumns,
  editMode,
  data: { key, row },
  updater,
}: TableProps) => {
  return (
    <li className="cmp-row">
      <RowSelectorCell rowKey={key} />
      {renderedColumns.map(c => (
        <Cell
          key={`${key}-${c.usefulDef.key}`}
          rowId={key}
          column={c}
          value={row[c.usefulDef.key]}
          {...{ updater, editMode }}
        />
      ))}
    </li>
  )
}

import './ColumnHeader.css'
import { useRef } from 'react'
import { useSortable } from '@dnd-kit/react/sortable'
import { useTable } from '../../contexts/Table/useTable.hook'
import { Toggle } from '@/components'
import { FilterMenu, SizeInput, SortButton } from './components'
import { ColumnBehavior } from '@/shared/core/types'
import { clsx } from '@/helpers'
import { Button } from '@/shared/components/Button/Button'

interface ColumnHeaderProps {
  propBuilders: ColumnBehavior
  index?: number
  control?: boolean
  hidden?: boolean
}

// Las columnas ocultas no deben registrarse como ordenables: alteran los índices.
export const ColumnHeader = (props: ColumnHeaderProps) =>
  props.hidden ? (
    <ColumnHeaderView {...props} />
  ) : (
    <SortableColumnHeader {...props} />
  )

const SortableColumnHeader = (props: ColumnHeaderProps) => {
  const gripAreaRef = useRef<HTMLDivElement>(null)

  const { ref, isDragging } = useSortable({
    id: props.propBuilders.usefulDef.key,
    index: props.index ?? 0,
    handle: gripAreaRef,
  })

  return (
    <ColumnHeaderView
      {...props}
      gripAreaRef={gripAreaRef}
      sortableRef={ref}
      isDragging={isDragging}
    />
  )
}

interface ColumnHeaderViewProps extends ColumnHeaderProps {
  gripAreaRef?: React.RefObject<HTMLDivElement | null>
  sortableRef?: (element: Element | null) => void
  isDragging?: boolean
}

const ColumnHeaderView = ({
  propBuilders,
  control = true,
  hidden = false,
  gripAreaRef,
  sortableRef,
  isDragging = false,
}: ColumnHeaderViewProps) => {
  const {
    usefulDef: { key, title },
  } = propBuilders

  const setColumnVisibility = useTable(s => s.setColumnVisibility)

  return (
    <div
      className={clsx('cmp-column-header', { hidden, isDragging })}
      style={hidden ? undefined : { width: `var(--col-${key}-size)` }}
      ref={control ? sortableRef : undefined}
    >
      {control && (
        <div className="header">
          {!hidden && (
            <div className="grip-area" ref={gripAreaRef}>
              <span />
            </div>
          )}
          <Button
            title={hidden ? 'Mostrar' : 'Ocultar'}
            iconClass={`fa-solid fa-eye${hidden ? '' : '-slash'}`}
            size="xs"
            onAction={() => setColumnVisibility(key, hidden)}
          />
        </div>
      )}
      <div className="main">
        <h2 className="text">{title}</h2>
        {!hidden && (
          <div className="actions">
            {/* <Toggle title="Graficar" iconClass="fa-solid fa-chart-pie" /> */}
            <FilterMenu {...{ propBuilders }} />
            <SortButton {...{ propBuilders }} />
          </div>
        )}
      </div>
      {control && !hidden && <SizeInput columnKey={key} />}
    </div>
  )
}

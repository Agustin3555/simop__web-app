import './Toolbar.css'
import { useTable } from '../../contexts/Table/useTable.hook'
import { Dispatch, SetStateAction } from 'react'
import { Icon, Toggle } from '@/components'
import { ToggleProps } from '@/components/Toggle/Toggle'
import { ColumnBehavior } from '@/shared/core/types'
import { CalcResults } from '../../hooks/useTableModel.hook'
import { Button } from '@/shared/components/Button/Button'
import { ExportDropdown } from './components'

export type ToggleKey = 'columnControl' | 'stickHeader' | 'stickFooter'
export type TogglesState = Record<ToggleKey, boolean>

const TOGGLES_INFO: Record<
  ToggleKey,
  Required<Pick<ToggleProps, 'title' | 'iconClass'>>
> = {
  columnControl: {
    title: 'Controlar columnas',
    iconClass: 'fa-solid fa-table-columns',
  },
  stickHeader: {
    title: 'Fijar cabecera de tabla',
    iconClass: 'fa-regular fa-window-maximize',
  },
  stickFooter: {
    title: 'Fijar pie de tabla',
    iconClass: 'fa-regular fa-window-maximize fa-rotate-180',
  },
}

export interface ToolbarProps {
  renderedColumns: ColumnBehavior[]
  renderedRows: { key: string; row: Record<string, unknown> }[]
  selectedRows: { key: string; row: Record<string, unknown> }[]
  renderedCalcResults: CalcResults
  selectedCalcResults: CalcResults
  dataLength: number
  editModeState?: [boolean, Dispatch<SetStateAction<boolean>>]
  togglesState: [TogglesState, Dispatch<SetStateAction<TogglesState>>]
  isRendering: boolean
}

export const Toolbar = ({
  renderedColumns,
  renderedRows,
  selectedRows,
  renderedCalcResults,
  selectedCalcResults,
  dataLength,
  editModeState,
  togglesState: [toggles, setToggles],
  isRendering,
}: ToolbarProps) => {
  const columnFilters = useTable(s => s.columnFilters)
  const cleanFilters = useTable(s => s.cleanFilters)

  const handleToggleChange = (key: ToggleKey) => () => {
    setToggles(prev => ({ ...prev, [key]: !toggles[key] }))
  }

  return (
    <div className="cmp-toolbar">
      <div className="left">
        {Object.entries(TOGGLES_INFO).map(([key, props]) => (
          <Toggle
            key={key}
            value={toggles[key as ToggleKey]}
            onChange={handleToggleChange(key as ToggleKey)}
            {...props}
          />
        ))}
        {editModeState && (
          <Toggle
            handlingClass="edit-mode"
            text="Edición rápida"
            title="Modo de edición rápida"
            iconClass="fa-solid fa-pen"
            value={editModeState[0]}
            setValue={editModeState[1]}
          />
        )}
        {/* <Button
          title="Simplificar coincidencias"
          iconClass="fa-solid fa-compress"
          size="s"
          border
          onAction={handleHiddenColumnMatches}
        /> */}
      </div>
      <div className="center ui-s">
        {columnFilters.length !== 0 && (
          <div className="filtered">
            <div className="field">
              {renderedRows.length}
              <Icon iconClass="fa-solid fa-filter" />
            </div>
            <Button
              title="Eliminar filtros"
              iconClass="fa-solid fa-xmark"
              size="s"
              border
              onAction={cleanFilters}
            />
          </div>
        )}
        <div className="field total">
          {dataLength}
          <Icon iconClass="fa-solid fa-cubes-stacked" />
        </div>
      </div>
      <div className="right" inert={isRendering}>
        <ExportDropdown
          {...{
            renderedColumns,
            renderedRows,
            selectedRows,
            renderedCalcResults,
            selectedCalcResults,
          }}
        />
      </div>
    </div>
  )
}

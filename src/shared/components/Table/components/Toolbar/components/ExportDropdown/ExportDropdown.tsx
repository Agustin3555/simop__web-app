import './ExportDropdown.css'
import { useMemo, useState } from 'react'
import { Dropdown } from '@/shared/components/Dropdown/Dropdown'
import { Button } from '@/shared/components/Button/Button'
import {
  OptionGroup,
  Option,
} from '@/shared/components/OptionGroup/OptionGroup'
import { CsvButton, ReportModal, ToonButton } from './components'
import { ColumnBehavior } from '@/shared/core/types'
import { CalcResults } from '@/shared/components/Table/hooks/useTableModel.hook'
import { Icon } from '@/components'

interface ExportDropdownProps {
  renderedColumns: ColumnBehavior[]
  renderedRows: { key: string; row: Record<string, unknown> }[]
  selectedRows: { key: string; row: Record<string, unknown> }[]
  renderedCalcResults: CalcResults
  selectedCalcResults: CalcResults
}

export const ExportDropdown = ({
  renderedColumns,
  renderedRows,
  selectedRows,
  renderedCalcResults,
  selectedCalcResults,
}: ExportDropdownProps) => {
  const [selectionType, setSelectionType] = useState<'rendered' | 'selected'>(
    'selected',
  )

  const options: Option[] = [
    {
      label: `En vista`,
      inputHtmlAttrs: {
        checked: selectionType === 'rendered',
        onChange: () => setSelectionType('rendered'),
      },
    },
    {
      label: `Seleccionados`,
      inputHtmlAttrs: {
        checked: selectionType === 'selected',
        onChange: () => setSelectionType('selected'),
      },
    },
  ]

  const dataSet = useMemo(
    () =>
      selectionType === 'selected'
        ? { rows: selectedRows, calcResults: selectedCalcResults }
        : { rows: renderedRows, calcResults: renderedCalcResults },
    [
      selectionType,
      selectedRows,
      selectedCalcResults,
      renderedRows,
      renderedCalcResults,
    ],
  )

  return (
    <Dropdown
      handlingClass="cmp-export-dropdown"
      opener={attrs => (
        <Button
          text="Exportar"
          iconClass="fa-solid fa-arrow-right"
          size="s"
          htmlAttrs={attrs}
        />
      )}
    >
      <OptionGroup inputType="radio" size="s" {...{ options }} />
      <div className="rows">
        <p>{dataSet.rows.length}</p>
        <small>Filas a exportar</small>
        {200 < dataSet.rows.length && (
          <div className="warning ui-xs">
            <Icon iconClass="fa-solid fa-triangle-exclamation" />
            <small>Puede tardar unos segundos.</small>
          </div>
        )}
      </div>
      <div className="actions">
        <ReportModal {...{ dataSet, renderedColumns }} />
        {/* <Button
          text=".xlsx (Excel)"
          title="Descargar .xlsx"
          iconClass="fa-solid fa-file-excel"
          border
          bodyStretch
        /> */}
        <CsvButton {...{ dataSet, renderedColumns }} />
        {/* <ToonButton {...{ dataSet, renderedColumns }} /> */}
      </div>
    </Dropdown>
  )
}

import './ExportDropdown.css'
import { useMemo, useState } from 'react'
import { Dropdown } from '@/shared/components/Dropdown/Dropdown'
import { Button } from '@/shared/components/Button/Button'
import { Field } from '@/shared/components/Field/Field'
import {
  OptionGroup,
  Option,
} from '@/shared/components/OptionGroup/OptionGroup'
import { ReportModal } from './components'
import { ColumnBehavior } from '@/shared/core/types'
import { CalcResults } from '@/shared/components/Table/hooks/useTableModel.hook'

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
      label: `En vista (${renderedRows.length})`,
      inputHtmlAttrs: {
        checked: selectionType === 'rendered',
        onChange: () => setSelectionType('rendered'),
      },
    },
    {
      label: `Seleccionados (${selectedRows.length})`,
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
          iconClass="fa-solid fa-file-arrow-down"
          size="s"
          border
          htmlAttrs={attrs}
        />
      )}
    >
      <OptionGroup inputType="radio" size="s" {...{ options }} />
      <div className="actions">
        <ReportModal {...{ dataSet, renderedColumns }} />
        <Button
          text="Excel"
          title="Descargar .xlsx"
          iconClass="fa-regular fa-file-excel"
          border
          bodyStretch
        />
        <Button
          text="Para IA"
          title="Copiar formato TOON"
          iconClass="fa-regular fa-copy"
          border
          bodyStretch
        />
      </div>
    </Dropdown>
  )
}

import './ReportModal.css'
import { useCallback, useState } from 'react'
import { useSubmitAction } from '@/hooks'
import { useTableDef } from '@/pages/Admin/hooks/useTableDef.hook'
import { useTable } from '@/shared/components/Table/contexts/Table/useTable.hook'
import { Modal } from '@/shared/components/Modal/Modal'
import { Button } from '@/shared/components/Button/Button'
import { Input } from '@/shared/components/Input/Input'
import { pdf } from '@react-pdf/renderer'
import { sleep } from '@/helpers'
import ReportInTable, {
  ReportInTableProps,
} from '@/pages/Admin/components/ReportInTable/ReportInTable'
import { ColumnBehavior } from '@/shared/core/types'
import { CalcResults } from '@/shared/components/Table/hooks/useTableModel.hook'
import { getSelectedRefIds } from '@/shared/core/columns/ref'
import { TABLE_DEFS } from '@/pages/Admin/constants/metaModelDefinitions.const'
import { Field } from '@/shared/components/Field/Field'
import { Checkbox } from '@/shared/components/Checkbox/Checkbox'

interface GenerateReportConfig {
  title: string
  rowNumber: boolean
}

interface ReportModalProps {
  renderedColumns: ColumnBehavior[]
  dataSet: {
    rows: { key: string; row: Record<string, unknown> }[]
    calcResults: CalcResults
  }
}

export const ReportModal = ({ renderedColumns, dataSet }: ReportModalProps) => {
  const [progress, setProgress] = useState(0)

  const {
    tableDef: { title, columnDefs },
    columns: columnBehaviors,
  } = useTableDef()

  const columnWidths = useTable(s => s.columnWidths)
  const columnFilters = useTable(s => s.columnFilters)

  const generateReport = useCallback(
    async ({ title, rowNumber }: GenerateReportConfig) => {
      setProgress(0)

      const filters = (
        await Promise.all(
          columnFilters.map(async ({ columnKey: key, filters: allFilters }) => {
            const column = columnBehaviors.find(f => f.usefulDef.key === key)
            if (!column) return

            const { valueState, custom } = allFilters
            // TODO: agregar el filtro de valueState

            const columnDef = columnDefs.find(def => def.key === key)

            if (columnDef?.type === 'ref') {
              const ids = getSelectedRefIds(custom).map(Number)
              if (ids.length === 0) return

              const { rows } =
                await TABLE_DEFS[columnDef.tableRefKey].services.getRefs(ids)
              return column.getReportTableFilter(custom, rows)
            }

            return column.getReportTableFilter(custom)
          }),
        )
      ).filter(Boolean) as ReportInTableProps['props']

      const columns: ReportInTableProps['columns'] = renderedColumns.map(
        ({ usefulDef: { key, title } }) => ({
          title,
          size:
            (columnWidths.find(c => c.columnKey === key)!.points * 16) / 2.6,
        }),
      )

      const footer: ReportInTableProps['footer'] = renderedColumns.map(
        ({ getReportTableCell }, i) => {
          const calcResult = dataSet.calcResults[i]
          if (!calcResult) return

          const { label, result } = calcResult
          return { label, cell: getReportTableCell(result) }
        },
      )

      const rows: ReportInTableProps['rows'] = []
      const total = dataSet.rows.length

      for (let i = 0; i < total; i++) {
        const r = dataSet.rows[i]

        const cells = renderedColumns.map(({ usefulDef, getReportTableCell }) =>
          getReportTableCell(r.row[usefulDef.key]),
        )

        rows.push(cells)
        setProgress(((i + 1) / total) * 100)
        if (i % 10 === 0) await sleep()
      }

      return (
        <ReportInTable
          props={filters}
          {...{ title, columns, rows, footer, rowNumber }}
        />
      )
    },
    [
      columnFilters,
      renderedColumns,
      dataSet,
      columnBehaviors,
      columnDefs,
      columnWidths,
    ],
  )

  const { handleSubmit, actionState } = useSubmitAction(
    async ({ formValues, setError, setSuccess }) => {
      try {
        const config = {
          title: formValues.get.string('title'),
          rowNumber: formValues.get.boolean('rowNumber'),
        }

        const component = await generateReport(config)
        if (!component) return

        const blob = await pdf(component).toBlob()
        const pdfUrl = URL.createObjectURL(blob)
        window.open(pdfUrl, '_blank')

        await setSuccess()
      } catch (error) {
        await setError()
      } finally {
        setProgress(0)
      }
    },
  )

  return (
    <Modal
      handlingClass="cmp-report-modal"
      opener={attrs => (
        <Button
          text=".pdf (Informe)"
          title="Generar .pdf"
          iconClass="fa-solid fa-file-pdf"
          border
          bodyStretch
          htmlAttrs={attrs}
        />
      )}
    >
      <form onSubmit={handleSubmit}>
        <Field title="Título">
          <Input
            htmlAttrs={{
              name: 'title',
              defaultValue: `Lista de ${title.plural}`,
            }}
          />
        </Field>
        <Field title="Columna índice">
          <Checkbox htmlAttrs={{ name: 'rowNumber', defaultChecked: true }} />
        </Field>
        <Button
          text="Generar"
          iconClass="fa-solid fa-file-pdf"
          submit
          {...{ progress, actionState }}
        />
      </form>
    </Modal>
  )
}

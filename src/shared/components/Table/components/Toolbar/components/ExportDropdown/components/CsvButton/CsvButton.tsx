import { useHandleAction } from '@/hooks'
import { useTableDef } from '@/pages/Admin/hooks/useTableDef.hook'
import { Button } from '@/shared/components/Button/Button'
import { ColumnBehavior } from '@/shared/core/types'
import { CalcResults } from '@/shared/components/Table/hooks/useTableModel.hook'
import { encodeCsv, getCellText } from '../../helpers'

interface CsvButtonProps {
  renderedColumns: ColumnBehavior[]
  dataSet: {
    rows: { key: string; row: Record<string, unknown> }[]
    calcResults: CalcResults
  }
}

export const CsvButton = ({ renderedColumns, dataSet }: CsvButtonProps) => {
  const {
    tableDef: { title },
  } = useTableDef()

  const downloadFileAction = useHandleAction(
    async ({ setSuccess, setError }) => {
      try {
        const headers = renderedColumns.map(({ usefulDef: { title } }) => title)

        const rows = dataSet.rows.map(({ row }) =>
          renderedColumns.map(({ usefulDef: { key }, getReportTableCell }) =>
            getCellText(getReportTableCell(row[key])),
          ),
        )

        const csv = encodeCsv([headers, ...rows])
        const url = URL.createObjectURL(
          new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }),
        )

        try {
          const date = new Date()
          const day = date.getDate()
          const month = date.getMonth() + 1
          const year = date.getFullYear()

          const fileName = `${title.plural} ${dataSet.rows.length} (${[day, month, year].join('-')})`

          const link = document.createElement('a')
          link.href = url
          link.download = `${fileName}.csv`
          document.body.appendChild(link)

          try {
            link.click()
          } finally {
            link.remove()
          }
        } finally {
          URL.revokeObjectURL(url)
        }

        await setSuccess()
      } catch {
        await setError()
      }
    },
  )

  return (
    <Button
      text=".csv"
      title="Descargar .csv"
      iconClass="fa-solid fa-file-csv"
      border
      bodyStretch
      {...downloadFileAction}
    />
  )
}

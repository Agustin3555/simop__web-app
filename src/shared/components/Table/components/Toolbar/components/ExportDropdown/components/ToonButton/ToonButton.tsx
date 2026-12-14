import { useHandleAction } from '@/hooks'
import { Button } from '@/shared/components/Button/Button'
import { ColumnBehavior } from '@/shared/core/types'
import { CalcResults } from '@/shared/components/Table/hooks/useTableModel.hook'
import { encode } from '@toon-format/toon'
import { getCellText } from '../../helpers'

interface ToonButtonProps {
  renderedColumns: ColumnBehavior[]
  dataSet: {
    rows: { key: string; row: Record<string, unknown> }[]
    calcResults: CalcResults
  }
}

export const ToonButton = ({ renderedColumns, dataSet }: ToonButtonProps) => {
  const copyToClipboardAction = useHandleAction(
    async ({ setSuccess, setError }) => {
      try {
        const columns = renderedColumns.map(
          ({ usefulDef: { key, title } }) => ({ key, title }),
        )

        const rows = dataSet.rows.map(({ row }) =>
          Object.fromEntries(
            renderedColumns.map(
              ({ usefulDef: { key }, getReportTableCell }) => [
                key,
                getCellText(getReportTableCell(row[key])),
              ],
            ),
          ),
        )

        const calculations = renderedColumns.flatMap(
          ({ usefulDef: { key }, getReportTableCell }, i) => {
            const calcResult = dataSet.calcResults[i]
            if (!calcResult) return []
            return [
              {
                column: key,
                label: calcResult.label,
                value: getCellText(getReportTableCell(calcResult.result)),
              },
            ]
          },
        )

        await navigator.clipboard.writeText(
          encode({ columns, rows, calculations }),
        )
        await setSuccess()
      } catch (error) {
        await setError()
      }
    },
  )

  return (
    <Button
      text="TOON"
      title="Copiar TOON"
      iconClass="fa-regular fa-copy"
      border
      bodyStretch
      {...copyToClipboardAction}
    />
  )
}

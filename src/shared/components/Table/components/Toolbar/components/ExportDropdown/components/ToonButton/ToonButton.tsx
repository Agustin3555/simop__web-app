import { isValidElement, type ReactNode } from 'react'
import { useHandleAction } from '@/hooks'
import { Button } from '@/shared/components/Button/Button'
import { ColumnBehavior } from '@/shared/core/types'
import { CalcResults } from '@/shared/components/Table/hooks/useTableModel.hook'
import { encode } from '@toon-format/toon'

const getCellText = (node: ReactNode): string => {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(getCellText).join('')
  if (isValidElement<{ children?: ReactNode }>(node))
    return getCellText(node.props.children)

  throw new Error('Unsupported report cell content')
}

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
      text="Para IA"
      title="Copiar formato TOON"
      iconClass="fa-regular fa-copy"
      border
      bodyStretch
      {...copyToClipboardAction}
    />
  )
}

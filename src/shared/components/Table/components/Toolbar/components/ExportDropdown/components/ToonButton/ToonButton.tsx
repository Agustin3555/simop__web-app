import { Button } from '@/shared/components/Button/Button'
import { ColumnBehavior } from '@/shared/core/types'
import { CalcResults } from '@/shared/components/Table/hooks/useTableModel.hook'

interface ToonButtonProps {
  renderedColumns: ColumnBehavior[]
  dataSet: {
    rows: { key: string; row: Record<string, unknown> }[]
    calcResults: CalcResults
  }
}

export const ToonButton = ({ renderedColumns, dataSet }: ToonButtonProps) => {
  return (
    <Button
      text="Para IA"
      title="Copiar formato TOON"
      iconClass="fa-regular fa-copy"
      border
      bodyStretch
    />
  )
}

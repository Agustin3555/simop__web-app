import './StylizedNumber.css'
import { NumberColumn } from '@/shared/core/columns/number'

interface StylizedNumberProps extends Pick<NumberColumn, 'pre' | 'sub'> {
  value: number | string
}

export const StylizedNumber = ({ value, pre, sub }: StylizedNumberProps) => {
  return (
    <p className="cmp-stylized-number">
      {pre && <small className="pre">{pre}</small>}
      {value}
      {sub && <small className="sub">{sub}</small>}
    </p>
  )
}

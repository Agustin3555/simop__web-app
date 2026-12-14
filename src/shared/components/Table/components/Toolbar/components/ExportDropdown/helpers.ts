import { isValidElement, type ReactNode } from 'react'

export const getCellText = (node: ReactNode): string => {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(getCellText).join('')
  if (isValidElement<{ children?: ReactNode }>(node))
    return getCellText(node.props.children)

  throw new Error('Unsupported report cell content')
}

export const encodeCsv = (rows: string[][]): string =>
  rows
    .map(row =>
      row
        .map(cell =>
          /[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell,
        )
        .join(','),
    )
    .join('\r\n')

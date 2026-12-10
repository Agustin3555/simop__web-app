import { createContext, ReactNode, useMemo } from 'react'
import { createTableStore, TableProps, TableStore } from './table.store'

export const TableContext = createContext<TableStore | null>(null)

interface TableProviderProps {
  init?: TableProps
  children: ReactNode
}

export const TableProvider = ({ init, children }: TableProviderProps) => {
  const store = useMemo(() => createTableStore(init), [init])

  return <TableContext.Provider value={store}>{children}</TableContext.Provider>
}

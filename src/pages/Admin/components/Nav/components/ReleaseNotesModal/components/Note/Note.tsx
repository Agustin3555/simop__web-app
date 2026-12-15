import './Note.css'
import ReactMarkdown from 'react-markdown'
import { format } from '@formkit/tempo'
import { clsx } from '@/helpers'

export interface NoteProps {
  type?: 'new' | 'old'
  version: string
  date: string
  content: string
}

export const Note = ({ type = 'new', version, date, content }: NoteProps) => (
  <article className={clsx('cmp-note', type)}>
    <header>
      <h2>{version}</h2>
      <small>{format(date, 'medium')}</small>
    </header>
    <ReactMarkdown>{content}</ReactMarkdown>
  </article>
)

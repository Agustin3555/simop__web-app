import './ReleaseNotesModal.css'
import { useEffect, useRef } from 'react'
import { useToggle } from '@/pages/Admin/hooks/useToggle.hook'
import { useLatestVersionUsed } from './latestVersionUsed.store'
import { Icon } from '@/components'
import { Button } from '@/shared/components/Button/Button'
import { Modal } from '@/shared/components/Modal/Modal'
import { Note, NoteProps } from './components'
import { clsx } from '@/helpers'
import changelogRaw from '@/../CHANGELOG.md?raw'
import pkg from '@/../package.json'

const parseChangelog = (md: string) => {
  const normalized = md.replace(/\r\n/g, '\n')

  // Añade un sentinel al final para asegurar un límite claro
  const sentinel = '\n## __END__'
  const source = normalized.endsWith('\n')
    ? normalized + '## __END__'
    : normalized + sentinel

  const versionRegex =
    /^## `(.*?)` - ([^\n]+)\n([\s\S]*?)(?=^## |\n## __END__)/gm

  const entries: NoteProps[] = []
  let match: RegExpExecArray | null

  while ((match = versionRegex.exec(source)) !== null) {
    const [, version, date, content] = match
    entries.push({ version, date, content })
  }

  return entries
}

const createIcon = (iconClass: string) => {
  const icon = window.document.createElement('i')
  icon.classList.add('cmp-icon', 'fa-solid', iconClass)
  return icon
}

const TYPES_MATCHER: Record<string, HTMLElement> = {
  'Nuevas características': createIcon('fa-diamond'), // feat
  Mejoras: createIcon('fa-arrow-trend-up'), // impr
  Correcciones: createIcon('fa-bug-slash'), // fix
  Obsoleto: createIcon('fa-ban'), // depr
}

const [latestNote, ...oldNotes] = parseChangelog(changelogRaw)

const ReleaseNotesModal = () => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const latestVersionUsed = useLatestVersionUsed(s => s.version)
  const setLatestVersionUsed = useLatestVersionUsed(s => s.setVersion)
  const [oldsExpanded, handleToggleClick, setOldsExpanded] = useToggle()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !latestNote || latestVersionUsed === latestNote.version)
      return

    if (!dialog.open) {
      dialog.showModal()
      const focused = document.activeElement
      if (focused instanceof HTMLElement && dialog.contains(focused))
        focused.blur()
    }

    setLatestVersionUsed(latestNote.version)
  }, [latestVersionUsed, setLatestVersionUsed])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => setOldsExpanded(false)
    dialog.addEventListener('close', handleClose)

    return () => dialog.removeEventListener('close', handleClose)
  }, [setOldsExpanded])

  useEffect(() => {
    const notes = window.document.querySelectorAll('.notes')

    notes.forEach(note => {
      const h3Elements = note.querySelectorAll('h3')

      h3Elements.forEach(h3 => {
        if (h3.children.length) return
        const icon = TYPES_MATCHER[h3.textContent]
        icon && h3.prepend(icon.cloneNode())
      })
    })
  }, [])

  return (
    <Modal
      handlingClass={clsx('cmp-release-notes-modal', { oldsExpanded })}
      ref={dialogRef}
      opener={attrs => (
        <Button text={`v${pkg.version}`} size="s" border htmlAttrs={attrs} />
      )}
    >
      <div className="scroll-fade">
        <h2>Notas de versión</h2>
        {latestNote && (
          <section className="notes">
            <Note {...latestNote} />
          </section>
        )}
        {oldNotes.length !== 0 && (
          <section className="notes olds">
            {oldNotes.map(note => (
              <Note key={note.version} type="old" {...note} />
            ))}
          </section>
        )}
      </div>
      <button className="ui-m" onClick={handleToggleClick}>
        {oldsExpanded ? 'Cerrar versiones pasadas' : 'Ver versiones pasadas'}
        <Icon iconClass="fa-solid fa-angle-down" />
      </button>
    </Modal>
  )
}

export default ReleaseNotesModal

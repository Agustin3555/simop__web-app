import './Field.css'
import { ReactNode, useMemo } from 'react'
import { clsx } from '@/helpers'
import { Icon } from '@/components'

type RenderType = 'label' | 'fieldset' | 'div'

interface FieldProps {
  title: string
  render?: RenderType
  showLabel?: boolean
  mix?: boolean
  children: ReactNode
}

export const Field = ({
  title,
  render = 'label',
  showLabel = true,
  mix = false,
  children,
}: FieldProps) => {
  const content = useMemo(() => {
    const titleClassName = clsx('title', { visuallyHidden: !showLabel })

    const titleContent = (
      <>
        <div className="text">{title}</div>
        <Icon iconClass="fa-solid fa-asterisk" />
        {mix && <div className="mix-indicator ui-xs">Varios</div>}
      </>
    )

    const renderMatch: Record<RenderType, ReactNode> = {
      label: (
        <label>
          <span className={titleClassName}>{titleContent}</span>
          {children}
        </label>
      ),
      fieldset: (
        <fieldset>
          <legend className={titleClassName}>{titleContent}</legend>
          {children}
        </fieldset>
      ),
      div: (
        <div>
          <span className={titleClassName}>{titleContent}</span>
          {children}
        </div>
      ),
    }

    return renderMatch[render]
  }, [showLabel, title, mix, children, render])

  return <div className="cmp-field">{content}</div>
}

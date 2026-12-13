import type { ReactNode } from 'react'

/** Dark image footnote badge with green accent bar; shared by hero photo and gallery cards. */
export default function ImageFootnote({
  children,
  className = '',
  as: Tag = 'span',
  ...rest
}: {
  children: ReactNode
  className?: string
  as?: 'span' | 'figcaption'
  'aria-hidden'?: boolean | 'true' | 'false'
}) {
  return (
    <Tag className={`tgwm-footnote ${className}`} {...rest}>
      {children}
    </Tag>
  )
}

import type { ComponentType } from 'react'

export default function IconTile({
  icon: Icon,
  size = 26,
  strokeWidth = 1.5,
  className = '',
}: {
  icon: ComponentType<{ size?: number; strokeWidth?: number }>
  size?: number
  strokeWidth?: number
  className?: string
}) {
  return (
    <span className={`tgwm-tile ${className}`.trim()} aria-hidden="true">
      <Icon size={size} strokeWidth={strokeWidth} />
    </span>
  )
}

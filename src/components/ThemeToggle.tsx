import { MoonIcon, SunIcon } from './icons'
import type { Theme } from '../lib/theme'

export default function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const toDark = theme === 'light'
  return (
    <button
      type="button"
      className="tgwm-icon-btn"
      onClick={onToggle}
      aria-pressed={theme === 'dark'}
      aria-label={toDark ? 'Switch to dark mode' : 'Switch to light mode'}
      title={toDark ? 'Dark mode' : 'Light mode'}
    >
      <span className="tgwm-theme-icons" aria-hidden="true">
        <span className="tgwm-theme-icon tgwm-theme-icon--moon" data-active={toDark}>
          <MoonIcon />
        </span>
        <span className="tgwm-theme-icon tgwm-theme-icon--sun" data-active={!toDark}>
          <SunIcon />
        </span>
      </span>
    </button>
  )
}

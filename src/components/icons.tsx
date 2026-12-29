import type { SVGProps } from 'react'
import {
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  HeartPulse,
  KeyRound,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Play,
  Smartphone,
  Star,
  Sun,
  Users,
  X,
  type LucideProps,
} from 'lucide-react'

/**
 * Single icon entry point: every glyph is a lucide-react icon (the Facebook
 * brand mark is the only exception; lucide dropped brand icons). Colour,
 * stroke and transitions come from CSS tokens via currentColor.
 */
type IconProps = LucideProps & { size?: number }

const wrap = (Icon: React.ComponentType<LucideProps>, extra: LucideProps = {}) =>
  function Wrapped({ size = 20, ...p }: IconProps) {
    return <Icon size={size} aria-hidden="true" focusable="false" {...extra} {...p} />
  }

export const PhoneIcon = wrap(Smartphone)
export const MessageIcon = wrap(MessageCircle)
export const MenuIcon = wrap(Menu)
export const CloseIcon = wrap(X)
export const SunIcon = wrap(Sun)
export const MoonIcon = wrap(Moon)
export const HeartPulseIcon = wrap(HeartPulse)
export const DumbbellIcon = wrap(Dumbbell)
export const KeyIcon = wrap(KeyRound)
export const CoachIcon = wrap(Users)
export const CheckIcon = wrap(Check)
export const MapPinIcon = wrap(MapPin)
export const MailIcon = wrap(Mail)
export const ClockIcon = wrap(Clock)
export const CameraIcon = wrap(Camera)
export const StarIcon = wrap(Star, { fill: 'currentColor', strokeWidth: 1 })
export const PlayIcon = wrap(Play, { fill: 'currentColor', strokeWidth: 1.5 })
export const ChevronLeftIcon = wrap(ChevronLeft, { strokeWidth: 2.5 })
export const ChevronRightIcon = wrap(ChevronRight, { strokeWidth: 2.5 })

export const ArrowRightIcon = ({ className, size = 20, ...p }: IconProps) => (
  <ArrowRight
    size={size}
    aria-hidden="true"
    focusable="false"
    {...p}
    className={['tgwm-arrow', className].filter(Boolean).join(' ')}
  />
)

export const FacebookIcon = ({
  size = 20,
  ...rest
}: SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
    {...rest}
  >
    <path d="M13.5 22v-8.2h2.77l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14A22.6 22.6 0 0 0 14.31 4C11.86 4 10.2 5.49 10.2 8.23v2.37H7.42v3.2h2.78V22z" />
  </svg>
)

export const InstagramIcon = ({
  size = 20,
  ...rest
}: SVGProps<SVGSVGElement> & { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    {...rest}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
)

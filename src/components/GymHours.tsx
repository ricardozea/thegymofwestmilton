import hours from '../data/hours.json'

export type HoursFormat = 'full' | 'range' | 'short'

export function formatHours(format: HoursFormat = 'full') {
  if (format === 'short') return `${hours.openShort} - ${hours.closeShort}`
  if (format === 'range') return `${hours.openTime} - ${hours.closeTime}`
  return `${hours.openTime} to ${hours.closeTime}`
}

export default function GymHours({ format = 'full' }: { format?: HoursFormat }) {
  return <>{formatHours(format)}</>
}

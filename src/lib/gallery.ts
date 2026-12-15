import { withBase } from './url'

/**
 * Zero-maintenance gallery loader.
 * Drop images/videos directly into public/images/gallery/ and they appear on /gallery.
 * Move a file into public/images/gallery/unused/ to hide it without deleting it:
 * the glob below is intentionally non-recursive (`*`, never `**`).
 */
export type GalleryKind = 'photo' | 'video'

export type GalleryItem = {
  id: string
  src: string
  kind: GalleryKind
  /** Full alt text, e.g. "The GYM of West Milton - Free Weights Area" */
  alt: string
  /** Short human title, e.g. "Free Weights Area" */
  title: string
}

export const MAX_GALLERY_ITEMS = 30
/** Items shown in the page grid; the rest stay reachable in the lightbox */
export const PAGE_GRID_COUNT = 12

const modules = import.meta.glob('/public/images/gallery/*.{jpg,jpeg,png,webp,avif,mp4,webm}')

const VIDEO_EXT = /\.(mp4|webm)$/i
const BRAND = 'The GYM of West Milton'

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)

/** "01-free-weights_area.jpg" -> "Free Weights Area" (empty string for number-only names). */
function humanizeFilename(filename: string): string {
  return filename
    .replace(/\.[^.]+$/, '') // extension
    .replace(/^\d+[\s._-]*/, '') // leading number: "01-"
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map(capitalize)
    .join(' ')
}

/** Builds alt text + short title from a file path. */
export function describeMedia(path: string, position: number): Pick<GalleryItem, 'alt' | 'title' | 'kind'> {
  const filename = decodeURIComponent(path.split('/').pop() ?? '')
  const kind: GalleryKind = VIDEO_EXT.test(filename) ? 'video' : 'photo'
  const readable = humanizeFilename(filename)
  if (readable) return { kind, title: readable, alt: `${BRAND} - ${readable}` }

  const leading = filename.match(/^\d+/)
  const n = leading ? Number.parseInt(leading[0], 10) : position + 1
  const fallback = kind === 'video' ? `Facility Video ${n}` : `Facility Photo ${n}`
  return { kind, title: fallback, alt: `${BRAND} - ${fallback}` }
}

const naturalCompare = (a: string, b: string) =>
  a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' })

export const galleryItems: GalleryItem[] = Object.keys(modules)
  .sort((a, b) => naturalCompare(a.split('/').pop() ?? a, b.split('/').pop() ?? b))
  .slice(0, MAX_GALLERY_ITEMS)
  .map((path, i) => ({
    id: path,
    src: withBase(path.replace(/^\/public/, '')),
    ...describeMedia(path, i),
  }))

/** The curated showcase rendered on the page (files 01- through 12-). */
export const featuredItems: GalleryItem[] = galleryItems.slice(0, PAGE_GRID_COUNT)

'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

import type { ClubPhoto } from './types'
import { useSwipe } from './useSwipe'

const roundButton =
  'grid size-12 cursor-pointer place-items-center rounded-full bg-black/60 text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

function Lightbox({
  photos,
  index,
  onChange,
  onClose,
}: {
  photos: ClubPhoto[]
  index: number
  onChange: (photo: ClubPhoto) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const photo = photos[index]
  const step = (direction: 1 | -1) => onChange(photos[(index + direction + photos.length) % photos.length])
  const swipe = useSwipe(step)

  // A native modal dialog gives focus trapping, Escape and focus return for free.
  // Layout effect: close() must run while the dialog is still in the page, or focus isn't returned.
  useLayoutEffect(() => {
    const node = dialog.current
    node?.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      node?.close()
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-label={photo.title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1)
        if (event.key === 'ArrowLeft') step(-1)
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-slate-950 text-white"
    >
      <div className="flex h-full flex-col">
        <div className="relative min-h-0 flex-1 touch-pan-y" {...swipe}>
          <img
            key={photo.id}
            src={photo.src}
            srcSet={photo.srcSet}
            sizes="100vw"
            alt={photo.caption || photo.title}
            className="club-fade absolute inset-0 size-full object-contain"
          />
          <button type="button" onClick={onClose} aria-label="Close photo" className={`absolute top-3 right-3 ${roundButton}`}>
            <X className="size-6" aria-hidden />
          </button>
          {photos.length > 1 ? (
            <>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`absolute top-1/2 left-3 -translate-y-1/2 ${roundButton}`}>
                <ChevronLeft className="size-6" aria-hidden />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`absolute top-1/2 right-3 -translate-y-1/2 ${roundButton}`}>
                <ChevronRight className="size-6" aria-hidden />
              </button>
            </>
          ) : null}
        </div>
        <div className="flex items-start justify-between gap-6 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6" aria-live="polite">
          <div>
            <p className="font-bold">{photo.title}</p>
            {photo.caption ? <p className="text-sm text-white/80">{photo.caption}</p> : null}
          </div>
          <p className="shrink-0 text-sm text-white/80 tabular-nums">
            {index + 1} of {photos.length}
          </p>
        </div>
      </div>
    </dialog>
  )
}

/**
 * Year filter, photo grid and full-screen viewer.
 * The open photo is controlled by the page, so each photo can have its own link.
 */
export function PhotoGallery({
  photos,
  openId,
  onOpenChange,
}: {
  photos: ClubPhoto[]
  openId: string | null
  onOpenChange: (id: string | null) => void
}) {
  const [year, setYear] = useState<string | null>(null)
  const years = [...new Set(photos.map((p) => p.year))].sort((a, b) => b.localeCompare(a))
  const shown = year ? photos.filter((p) => p.year === year) : photos

  // A shared link may point at a photo outside the current filter.
  const inFilter = shown.findIndex((p) => p.id === openId)
  const viewing = inFilter >= 0 ? shown : photos
  const openIndex = inFilter >= 0 ? inFilter : photos.findIndex((p) => p.id === openId)

  const chip = (active: boolean) =>
    `inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-bold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--club-link) ${
      active
        ? 'bg-(--club-primary) text-white'
        : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
    }`

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter photos by year">
        <button type="button" aria-pressed={year === null} onClick={() => setYear(null)} className={chip(year === null)}>
          All <span className="opacity-80">{photos.length}</span>
        </button>
        {years.map((y) => (
          <button key={y} type="button" aria-pressed={year === y} onClick={() => setYear(y)} className={chip(year === y)}>
            {y}
          </button>
        ))}
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((photo) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => onOpenChange(photo.id)}
              className="group block w-full cursor-pointer overflow-hidden rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--club-link)"
            >
              <img
                src={photo.src}
                srcSet={photo.srcSet}
                sizes="(min-width: 1024px) 18rem, (min-width: 768px) 33vw, 50vw"
                alt={photo.caption || photo.title}
                loading="lazy"
                decoding="async"
                className="aspect-square w-full bg-slate-200 object-cover transition-[filter] duration-200 group-hover:brightness-90 dark:bg-slate-800"
              />
            </button>
            <p className="mt-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200">{photo.title}</p>
          </li>
        ))}
      </ul>

      {openIndex >= 0 ? (
        <Lightbox photos={viewing} index={openIndex} onChange={(p) => onOpenChange(p.id)} onClose={() => onOpenChange(null)} />
      ) : null}
    </>
  )
}

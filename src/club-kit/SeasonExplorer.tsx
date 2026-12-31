'use client'

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import type { ClubSeason } from './types'
import { useSwipe } from './useSwipe'

function KitShirt({ body, sleeves }: ClubSeason['kit']) {
  return (
    <svg viewBox="0 0 48 44" className="h-auto w-full max-w-10 sm:max-w-12" aria-hidden>
      <g stroke="rgb(255 255 255 / 0.55)" strokeWidth="1.25" strokeLinejoin="round">
        <path d="M15 4 3 12l5 10 7-4z" fill={sleeves} />
        <path d="m33 4 12 8-5 10-7-4z" fill={sleeves} />
        <path d="M15 4h4c1.5 4 8.5 4 10 0h4v37H15z" fill={body} />
      </g>
      <path d="M19 4c1.5 4 8.5 4 10 0" fill="none" stroke={sleeves} strokeWidth="3" />
    </svg>
  )
}

/**
 * Homepage opener: pick a season by its kit and the photo changes with it.
 * Works with tap, swipe and arrow keys. `seasons` runs oldest to newest; the newest shows first.
 */
export function SeasonExplorer({ seasons, children }: { seasons: ClubSeason[]; children: ReactNode }) {
  const [index, setIndex] = useState(seasons.length - 1)
  // The first photo paints at once; only later choices fade in.
  const [changed, setChanged] = useState(false)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const id = useId()
  const season = seasons[index]

  function select(next: number) {
    setIndex(Math.min(seasons.length - 1, Math.max(0, next)))
    setChanged(true)
  }
  const swipe = useSwipe((direction) => select(index + direction))

  function onKeyDown(event: KeyboardEvent) {
    const next = {
      ArrowRight: Math.min(seasons.length - 1, index + 1),
      ArrowLeft: Math.max(0, index - 1),
      Home: 0,
      End: seasons.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    select(next)
    tabs.current[next]?.focus()
  }

  return (
    <section className="bg-(--club-deep) text-white">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="flex flex-col justify-center px-4 py-8 sm:px-[var(--club-gutter,1.5rem)] sm:py-12 lg:py-16 lg:pr-10 lg:pl-[max(var(--club-gutter,2rem),calc((100vw-72rem)/2+var(--club-gutter,2rem)))]">
          {children}
        </div>

        {season ? (
          <div
            id={`${id}-panel`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${season.year}`}
            className="relative aspect-[4/3] touch-pan-y overflow-hidden bg-black/30 sm:aspect-[16/10] lg:aspect-auto lg:min-h-[30rem]"
            {...swipe}
          >
            <img
              key={season.year}
              src={season.photo.src}
              srcSet={season.photo.srcSet}
              sizes="(min-width: 1024px) 55vw, 100vw"
              alt={season.photo.caption || season.photo.title}
              fetchPriority="high"
              className={`absolute inset-0 size-full object-cover ${changed ? 'club-fade' : ''}`}
            />
            <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pt-12 pb-3 text-sm font-semibold sm:px-6">
              {season.photo.title}
            </p>
          </div>
        ) : null}
      </div>

      {seasons.length > 1 ? (
        <div className="border-t border-white/15">
          <div
            role="tablist"
            aria-label="Choose a season"
            onKeyDown={onKeyDown}
            className="mx-auto grid max-w-6xl"
            style={{ gridTemplateColumns: `repeat(${seasons.length}, minmax(0, 1fr))` }}
          >
            {seasons.map((item, i) => {
              const selected = i === index
              return (
                <button
                  key={item.year}
                  ref={(node) => {
                    tabs.current[i] = node
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${item.year}`}
                  aria-selected={selected}
                  aria-controls={`${id}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => select(i)}
                  className={`flex cursor-pointer flex-col items-center gap-1 border-t-4 px-1 pt-3 pb-3 text-sm font-bold tabular-nums transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white sm:flex-row sm:justify-center sm:gap-2 sm:py-4 lg:gap-3 lg:text-lg ${
                    selected
                      ? 'border-(--club-accent) bg-white/10 text-white'
                      : 'border-transparent text-white/70 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <KitShirt {...item.kit} />
                  {item.year}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </section>
  )
}

'use client'

import { useRef, type TouchEvent } from 'react'

const MIN_DISTANCE = 45

/** Horizontal swipe that ignores vertical scrolling and pinch gestures. */
export function useSwipe(onSwipe: (direction: 1 | -1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null)

  return {
    onTouchStart: (event: TouchEvent) => {
      const touch = event.touches[0]
      start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
    },
    onTouchEnd: (event: TouchEvent) => {
      const from = start.current
      start.current = null
      if (!from) return
      const dx = event.changedTouches[0].clientX - from.x
      const dy = event.changedTouches[0].clientY - from.y
      if (Math.abs(dx) >= MIN_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5) onSwipe(dx < 0 ? 1 : -1)
    },
  }
}

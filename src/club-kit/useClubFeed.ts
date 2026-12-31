'use client'

import { useCallback, useEffect, useState } from 'react'

import { EMPTY_FEED, loadClubFeed, type FeedResult } from './mc360'

const FRESH_MS = 60_000
const cache = new Map<string, { at: number; request: Promise<FeedResult> }>()

function cachedFeed(baseUrl: string, slug: string) {
  const key = `${baseUrl}|${slug}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < FRESH_MS) return hit.request
  const request = loadClubFeed(baseUrl, slug)
  cache.set(key, { at: Date.now(), request })
  // Never hold on to a partial answer: the next page view should try again.
  void request.then(({ failed }) => {
    if (failed.length > 0 && cache.get(key)?.request === request) cache.delete(key)
  })
  return request
}

/** Live club data, shared between pages for a minute so moving around the site doesn't refetch. */
export function useClubFeed({ baseUrl, slug }: { baseUrl: string; slug: string }) {
  const [result, setResult] = useState<FeedResult | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    void cachedFeed(baseUrl, slug).then((next) => {
      if (current) setResult(next)
    })
    return () => {
      current = false
    }
  }, [baseUrl, slug, attempt])

  const retry = useCallback(() => {
    setResult(null)
    setAttempt((n) => n + 1)
  }, [])

  return {
    loading: result === null,
    feed: result?.feed ?? EMPTY_FEED,
    failed: result?.failed ?? [],
    retry,
  }
}

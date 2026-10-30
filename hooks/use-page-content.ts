'use client'

import { useEffect, useState } from 'react'
import type { ContentKey } from '@/lib/content-types'

export function usePageContent<T>(key: ContentKey, fallback: T) {
  const [data, setData] = useState(fallback)
  useEffect(() => {
    const controller = new AbortController()
    function load() {
      fetch(`/api/content/${key}`, { cache: 'no-store', signal: controller.signal }).then(async response => {
        if (!response.ok) return
        const result = await response.json(); setData(result.data)
      }).catch(() => { /* Original content remains available when the database is offline. */ })
    }
    load(); window.addEventListener('focus', load)
    return () => { controller.abort(); window.removeEventListener('focus', load) }
  }, [key])
  return data
}

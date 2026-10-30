export function blogImage(value: unknown): string {
  const candidates = (Array.isArray(value) ? value : [value]).flat()
  for (const candidate of candidates) {
    const url = typeof candidate === 'string' ? candidate : candidate && typeof candidate === 'object' && 'url' in candidate ? candidate.url : ''
    if (typeof url === 'string' && (/^https?:\/\//i.test(url) || /^\/(?!\/)/.test(url))) return url
  }
  return '/images/blog-1.jpg'
}

'use client'

export async function submitLead(fields: Record<string, unknown>) {
  const response = await fetch('/api/leads', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...fields, sourceRoute: window.location.pathname, sourceTitle: document.title.slice(0, 1000) }),
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || 'Unable to send your request. Please try again.')
  return result as { id: string; message: string }
}

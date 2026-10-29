'use client'
export default function AdminError({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-xl p-12"><h1 className="text-2xl font-bold">Unable to load administration</h1><p className="my-4">The database may be temporarily unavailable. Please try again.</p><button onClick={reset} className="rounded-lg bg-blue-900 px-5 py-3 text-white">Try again</button></main>
}

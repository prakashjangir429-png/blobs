import { GridFSBucket, ObjectId } from 'mongodb'
import { Readable } from 'node:stream'
import { database } from '@/lib/server/database'

export const runtime = 'nodejs'
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params
  if (!/^[a-f0-9]{24}$/i.test(id)) return new Response('Image not found.', { status: 404 })
  try {
    const bucket = new GridFSBucket(await database(), { bucketName: 'images' })
    const file = await bucket.find({ _id: new ObjectId(id) }).next()
    if (!file) return new Response('Image not found.', { status: 404 })
    const type = file.metadata?.contentType
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(type)) return new Response('Unsupported image.', { status: 415 })
    return new Response(Readable.toWeb(bucket.openDownloadStream(file._id)) as ReadableStream, { headers: {
      'Content-Type': type, 'Content-Length': String(file.length), 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline',
    } })
  } catch { return new Response('Image temporarily unavailable.', { status: 503 }) }
}

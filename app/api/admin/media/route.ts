import { NextRequest, NextResponse } from 'next/server'
import { GridFSBucket } from 'mongodb'
import { requireAdmin } from '@/lib/server/auth'
import { database } from '@/lib/server/database'
import { apiError, HttpError, sameOrigin } from '@/lib/server/http'

export const runtime = 'nodejs'
export async function POST(request: NextRequest) {
  try {
    sameOrigin(request)
    await requireAdmin()
    if (Number(request.headers.get('content-length')) > 6 * 1024 * 1024) throw new HttpError(413, 'Choose an image smaller than 5 MB.')
    const form = await request.formData()
    const file = form.get('image')
    if (!(file instanceof File) || file.size <= 0 || file.size > 5 * 1024 * 1024) throw new HttpError(400, 'Choose a PNG, JPEG, WebP, or GIF image under 5 MB.')
    const buffer = Buffer.from(await file.arrayBuffer())
    const hex = buffer.subarray(0, 12).toString('hex')
    const type = hex.startsWith('89504e470d0a1a0a') ? 'image/png' : hex.startsWith('ffd8ff') ? 'image/jpeg' : buffer.subarray(0, 6).toString() === 'GIF87a' || buffer.subarray(0, 6).toString() === 'GIF89a' ? 'image/gif' : buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP' ? 'image/webp' : null
    if (!type || file.type !== type) throw new HttpError(400, 'This image format is not supported. Use PNG, JPEG, WebP, or GIF.')
    const bucket = new GridFSBucket(await database(), { bucketName: 'images' })
    const name = file.name.replace(/[^a-z0-9._-]/gi, '-').slice(0, 120) || 'image'
    const upload = bucket.openUploadStream(name, { metadata: { contentType: type, uploadedAt: new Date() } })
    await new Promise<void>((resolve, reject) => { upload.on('finish', () => resolve()); upload.on('error', reject); upload.end(buffer) })
    return NextResponse.json({ url: `/api/media/${upload.id}`, name, size: buffer.length }, { status: 201 })
  } catch (error) { return apiError(error) }
}

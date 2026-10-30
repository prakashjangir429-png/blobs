import { NextRequest, NextResponse } from 'next/server'
import { GridFSBucket, ObjectId } from 'mongodb'
import { requireAdmin } from '@/lib/server/auth'
import { database } from '@/lib/server/database'
import { apiError, HttpError, sameOrigin } from '@/lib/server/http'

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    sameOrigin(request)
    await requireAdmin()
    const { id } = await context.params
    if (!/^[a-f0-9]{24}$/i.test(id)) throw new HttpError(400, 'Invalid image ID.')
    const db = await database()
    const url = `/api/media/${id}`
    for await (const document of db.collection('page_content').find({}, { projection: { data: 1 } })) {
      if (JSON.stringify(document.data).includes(url)) throw new HttpError(409, 'This image is used in saved page content. Replace it there before deleting it.')
    }
    const bucket = new GridFSBucket(db, { bucketName: 'images' })
    if (!await bucket.find({ _id: new ObjectId(id) }).next()) throw new HttpError(404, 'Image not found.')
    await bucket.delete(new ObjectId(id))
    return NextResponse.json({ ok: true })
  } catch (error) { return apiError(error) }
}

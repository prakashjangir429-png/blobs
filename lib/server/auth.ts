import { cookies } from 'next/headers'
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { database } from './database'
import { HttpError } from './http'

export const SESSION_COOKIE = 'digitonix_admin'
export const SESSION_SECONDS = 60 * 60 * 8
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')
const credentialVersion = () => hashToken(`${process.env.ADMIN_EMAIL}:${process.env.ADMIN_PASSWORD_HASH}`)

export async function ensureConfiguredAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const passwordHash = process.env.ADMIN_PASSWORD_HASH
  if (!email || !passwordHash) throw new HttpError(503, 'Admin access has not been configured.')
  const admins = (await database()).collection('admins')
  await admins.createIndex({ email: 1 }, { unique: true })
  const version = credentialVersion()
  const now = new Date()
  const admin = await admins.findOneAndUpdate({ email }, {
    $setOnInsert: { name: 'Digitonix Administrator', role: 'admin', active: true, passwordHash, credentialVersion: version, createdAt: now, updatedAt: now },
  }, { upsert: true, returnDocument: 'after' })
  if (!admin) throw new HttpError(503, 'Unable to configure admin access.')
  if (admin.credentialVersion !== version) {
    await admins.updateOne({ _id: admin._id }, { $set: { passwordHash, credentialVersion: version, updatedAt: now } })
  }
  if (!admin.active) throw new HttpError(401, 'This administrator account is inactive.')
  return admin
}

export function verifyPassword(password: string, encoded: string) {
  const [salt, hex] = encoded.split(':')
  if (!salt || !hex || !/^[a-f0-9]{128}$/.test(hex)) return false
  const expected = Buffer.from(hex, 'hex')
  return timingSafeEqual(scryptSync(password, salt, 64), expected)
}

export async function adminSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null
  const db = await database()
  const session = await db.collection('admin_sessions').findOne({ tokenHash: hashToken(token), credentialVersion: credentialVersion(), expiresAt: { $gt: new Date() } }, { projection: { email: 1, expiresAt: 1 } })
  if (!session) return null
  const admin = await db.collection('admins').findOne({ email: session.email, active: true, role: 'admin', credentialVersion: credentialVersion() }, { projection: { _id: 1 } })
  return admin ? session : null
}

export async function requireAdmin() {
  const session = await adminSession()
  if (!session) throw new HttpError(401, 'Please sign in to continue.')
  return session
}

export async function createSession(email: string) {
  const db = await database()
  const sessions = db.collection('admin_sessions')
  await sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
  await sessions.createIndex({ tokenHash: 1 }, { unique: true })
  const token = randomBytes(32).toString('hex')
  await sessions.insertOne({ email, tokenHash: hashToken(token), credentialVersion: credentialVersion(), createdAt: new Date(), expiresAt: new Date(Date.now() + SESSION_SECONDS * 1000) })
  return token
}

export async function revokeSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (token) await (await database()).collection('admin_sessions').deleteOne({ tokenHash: hashToken(token) })
}

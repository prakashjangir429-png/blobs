import mongoose from 'mongoose'

const state = globalThis as typeof globalThis & { leadDatabase?: Promise<typeof mongoose> }

export async function database() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not configured')
  if (!state.leadDatabase) {
    state.leadDatabase = mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB || 'digitonix',
      serverSelectionTimeoutMS: 10000,
    }).catch(error => { state.leadDatabase = undefined; throw error })
  }
  await state.leadDatabase
  return mongoose.connection.db!
}

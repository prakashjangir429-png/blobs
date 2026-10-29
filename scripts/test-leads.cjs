// Run against the local development server:
// node --env-file=.env.local scripts/test-leads.cjs http://localhost:3002
const assert = require('node:assert/strict')
const fs = require('node:fs')
const { createHash } = require('node:crypto')
const mongoose = require('mongoose')
const base = process.argv[2] || 'http://localhost:3002'
const access = fs.readFileSync('ADMIN-ACCESS.local.txt', 'utf8')
const email = access.match(/^Email: (.+)$/m)[1]
const password = access.match(/^Password: (.+)$/m)[1]
const testEmail = `integration-${Date.now()}@example.com`
const ids = []
let cookie = ''
let savedCookie = ''
let checks = 0

async function request(path, method = 'GET', body, expected = 200, useAuth = true, origin = base) {
  const response = await fetch(`${base}${path}`, { method, headers: { Origin: origin, ...(body ? { 'Content-Type': 'application/json' } : {}), ...(useAuth && cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined, redirect: 'manual' })
  const data = await response.json().catch(() => ({}))
  assert.equal(response.status, expected, `${method} ${path}: expected ${expected}, got ${response.status}`)
  checks++
  return { response, data }
}

async function main() {
  try {
    await request('/api/admin/leads', 'GET', undefined, 401)
    await request('/api/admin/login', 'POST', { email, password }, 403, false, 'https://untrusted.example')
    await request('/api/admin/login', 'POST', { email, password: 'incorrect-password' }, 401)
    await request('/api/leads', 'POST', { email: 'invalid', sourceRoute: '/contact' }, 400)
    await request('/api/leads', 'POST', { name: 'Test', email: testEmail, sourceRoute: '/\\untrusted.example' }, 400)
    const login = await request('/api/admin/login', 'POST', { email, password })
    const setCookie = login.response.headers.get('set-cookie')
    assert.match(setCookie, /HttpOnly/i); assert.match(setCookie, /SameSite=lax/i)
    cookie = setCookie.split(';')[0]; savedCookie = cookie

    for (const [kind, sourceRoute] of [['enquiry', '/services/web-development'], ['newsletter', '/blog'], ['career', '/careers/apply/1']]) {
      const created = await request('/api/leads', 'POST', { kind, name: kind === 'newsletter' ? '' : 'Integration Test', email: testEmail, phone: '+91 9000000000', message: 'Automated integration check. Remove after verification.', sourceRoute, sourceTitle: 'Integration verification' }, 201)
      ids.push(created.data.id)
    }
    const listing = await request(`/api/admin/leads?q=${encodeURIComponent(testEmail)}`)
    assert.equal(listing.data.total, 3)
    assert(listing.data.items.some(lead => lead.sourceRoute === '/services/web-development'))
    const lead = listing.data.items.find(lead => lead.kind === 'enquiry')
    await request(`/api/admin/leads/${lead._id}`, 'PATCH', { status: 'qualified', notes: 'Integration test follow-up' }, 200)
    await request(`/api/admin/leads/${lead._id}`, 'PATCH', { status: 'invalid', notes: '' }, 400)
    await request(`/api/admin/leads/${lead._id}`, 'PATCH', { status: 'new', notes: '' }, 401, false)
    await request(`/api/admin/leads/${lead._id}`, 'PATCH', { status: 'new', notes: '' }, 403, true, 'https://untrusted.example')
    const filtered = await request(`/api/admin/leads?status=qualified&source=${encodeURIComponent('/services/web-development')}&q=${encodeURIComponent(testEmail)}`)
    assert.equal(filtered.data.total, 1)
    assert.equal(filtered.data.items[0].notes, 'Integration test follow-up')
    const literal = await request('/api/admin/leads?q=%5B%2E%2A%28')
    assert.equal(typeof literal.data.total, 'number')
    await request('/api/admin/leads?page=1.5', 'GET', undefined, 400)
    await request('/api/admin/logout', 'POST')
    await request('/api/admin/leads', 'GET', undefined, 401)
    console.log(`PASS: ${checks} API checks; login, cookie protection, validation, MongoDB persistence, route capture, search, filters, status/notes, access control and logout.`)
  } finally {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB || 'digitonix', serverSelectionTimeoutMS: 10000 })
    const db = mongoose.connection.db
    const result = await db.collection('leads').deleteMany({ email: testEmail, sourceTitle: 'Integration verification' })
    if (savedCookie) await db.collection('admin_sessions').deleteOne({ tokenHash: createHash('sha256').update(savedCookie.split('=')[1]).digest('hex') })
    console.log(`Cleaned up ${result.deletedCount} integration leads.`)
    await mongoose.disconnect()
  }
}
main().catch(error => { console.error('FAIL:', error.message); process.exitCode = 1 })

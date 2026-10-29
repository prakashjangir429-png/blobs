// Usage: node scripts/configure-admin.cjs [email]
// Creates or rotates local admin access without storing a plaintext password in source control.
const fs = require('node:fs')
const { randomBytes, scryptSync } = require('node:crypto')
const email = (process.argv[2] || 'admin@digitonix.in').trim().toLowerCase()
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Provide a valid admin email.')
const password = randomBytes(24).toString('base64url')
const salt = randomBytes(16).toString('hex')
const hash = `${salt}:${scryptSync(password, salt, 64).toString('hex')}`
const path = '.env.local'
let env = fs.existsSync(path) ? fs.readFileSync(path, 'utf8') : ''
for (const [key, value] of Object.entries({ ADMIN_EMAIL: email, ADMIN_PASSWORD_HASH: hash })) {
  const expression = new RegExp(`^${key}=.*$`, 'm')
  env = expression.test(env) ? env.replace(expression, `${key}=${value}`) : `${env.trimEnd()}\n${key}=${value}\n`
}
fs.writeFileSync(path, env.trimStart())
fs.writeFileSync('ADMIN-ACCESS.local.txt', `Digitonix admin access\n\nURL: /admin\nEmail: ${email}\nPassword: ${password}\n\nKeep this file private. It is ignored by Git.\nTo rotate access: node scripts/configure-admin.cjs your-email@example.com\nRestart Next.js after rotation. Rotation invalidates existing sessions.\n`)
console.log('Admin access configured. Credentials saved in ADMIN-ACCESS.local.txt (ignored by Git). Restart Next.js to apply.')

import {spawn, spawnSync} from 'node:child_process'
import {rmSync} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'

const testDir = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(testDir, '../..')
const python = process.env.PYTHON ?? 'python3'
const corepack = process.env.COREPACK_BIN ?? 'corepack'
const runId = randomUUID()
const database = path.join(os.tmpdir(), `tandoor-ui-baseline-${runId}.sqlite3`)
const mediaRoot = path.join(os.tmpdir(), `tandoor-ui-baseline-media-${runId}`)
const children = []

const env = {
  ...process.env,
  DJANGO_SETTINGS_MODULE: 'tests.browser.settings',
  SECRET_KEY: 'test-only-goal-01-browser-secret',
  DB_ENGINE: 'django.db.backends.sqlite3',
  POSTGRES_DB: database,
  DATABASE_URL: '',
  DEBUG: '1',
  DEBUG_TOOLBAR: '0',
  ALLOWED_HOSTS: '127.0.0.1,localhost',
  MEDIA_ROOT: mediaRoot,
  ENABLE_SIGNUP: '1',
  ACCOUNT_EMAIL_VERIFICATION: 'none',
  EMAIL_BACKEND: 'django.core.mail.backends.locmem.EmailBackend',
}

function run(command, args, cwd, runEnv = env) {
  const result = spawnSync(command, args, {cwd, env: runEnv, stdio: 'inherit'})
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} exited with ${result.status}`)
}

function start(command, args, cwd, runEnv = env) {
  const child = spawn(command, args, {cwd, env: runEnv, stdio: 'inherit'})
  children.push(child)
  child.on('exit', code => {
    if (code !== null && code !== 0 && !shuttingDown) {
      console.error(`Browser test service exited early (${command}, code ${code})`)
      shutdown(code)
    }
  })
  return child
}

async function waitFor(url, child, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`Service exited before ${url} became ready`)
    try {
      const response = await fetch(url)
      if (response.ok || response.status < 500) return
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 300))
  }
  throw new Error(`Timed out waiting for ${url}`)
}

let shuttingDown = false
function shutdown(code = 0) {
  if (shuttingDown) return
  shuttingDown = true
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM')
  }
  setTimeout(() => {
    rmSync(database, {force: true})
    rmSync(mediaRoot, {recursive: true, force: true})
    process.exit(code)
  }, 250)
}

process.on('SIGINT', () => shutdown(130))
process.on('SIGTERM', () => shutdown(143))

try {
  run(corepack, ['yarn', 'build'], path.join(repoRoot, 'vue3'))
  run(python, ['manage.py', 'migrate', '--noinput'], repoRoot)
  run(python, ['tests/browser/seed-fixtures.py'], repoRoot)
  const django = start(python, ['manage.py', 'runserver', '127.0.0.1:8000', '--noreload'], repoRoot)
  await waitFor('http://127.0.0.1:8000/account/login', django, 120_000)
  console.log('Isolated Tandoor browser fixture server is ready at http://127.0.0.1:8000')
} catch (error) {
  console.error(error)
  shutdown(1)
}

await new Promise(() => {})

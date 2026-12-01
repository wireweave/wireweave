import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PassThrough } from 'node:stream'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { formatCommand, type FormatCommandOptions } from './format.js'

const original = "\ufefflanguage \"4.0.0\"\r\n// trivia\r\npage '배송 e\u0301' { text 'Ready' }"
const canonical = 'page "배송 e\u0301" {\n  text "Ready"\n}\n'
let directory: string
let file: string

beforeEach(async () => {
  directory = await fs.mkdtemp(join(tmpdir(), 'wireweave-format-'))
  file = join(directory, 'source.wf')
})

afterEach(async () => {
  await fs.rm(directory, { recursive: true, force: true })
})

async function run(options: Omit<FormatCommandOptions, 'file'> = {}) {
  const stdout = new PassThrough()
  const stderr = new PassThrough()
  let output = ''
  let diagnostics = ''
  stdout.setEncoding('utf8').on('data', (data: string) => (output += data))
  stderr.setEncoding('utf8').on('data', (data: string) => (diagnostics += data))
  const status = await formatCommand({ file, stdout, stderr, ...options })
  return { status, output, diagnostics }
}

it('checks exact bytes and prints canonical source without touching a read-only original', async () => {
  await fs.writeFile(file, original, { mode: 0o444 })
  const snapshot = await fs.stat(file)
  expect(await run({ check: true })).toMatchObject({ status: 1, output: '' })
  expect(await run()).toEqual({ status: 0, output: canonical, diagnostics: '' })
  expect(await fs.readFile(file)).toEqual(Buffer.from(original))
  expect(await fs.stat(file)).toMatchObject({ ino: snapshot.ino, mtimeMs: snapshot.mtimeMs })
  expect(await fs.readdir(directory)).toEqual(['source.wf'])
})

it('atomically replaces a noncanonical fragment, keeps permissions, and leaves a no-op alone', async () => {
  await fs.writeFile(file, original, { mode: 0o640 })
  const snapshot = await fs.stat(file)
  expect(await run({ write: true })).toEqual({ status: 0, output: '', diagnostics: '' })
  expect(await fs.readFile(file, 'utf8')).toBe(canonical)
  const committed = await fs.stat(file)
  expect(committed.ino).not.toBe(snapshot.ino)
  expect(committed.mode & 0o777).toBe(snapshot.mode & 0o777)
  expect(await run({ check: true })).toEqual({ status: 0, output: '', diagnostics: '' })
  expect((await run({ write: true })).status).toBe(0)
  expect(await fs.stat(file)).toMatchObject({ ino: committed.ino, mtimeMs: committed.mtimeMs })
  expect(await fs.readdir(directory)).toEqual(['source.wf'])
})

it.each([
  ['syntax', Buffer.from('page "Broken" {'), 'WW_SYNTAX'],
  ['encoding', Buffer.from([0x70, 0xff]), 'WW_ENCODING'],
  [
    'module digest',
    Buffer.from('module review namespace=review { page "Review" {} }'),
    'WW_FORMAT',
  ],
])('preserves the old file when %s is rejected', async (_reason, bytes, expectedCode) => {
  await fs.writeFile(file, bytes)
  const snapshot = await fs.stat(file)
  const result = await run({ write: true })
  expect(result).toMatchObject({ status: 2, output: '' })
  expect(JSON.parse(result.diagnostics)).toMatchObject([
    { code: expectedCode, sourceId: 'source.wf' },
  ])
  expect(await fs.stat(file)).toMatchObject({ ino: snapshot.ino, mtimeMs: snapshot.mtimeMs })
  expect(await fs.readFile(file)).toEqual(bytes)
  expect(await fs.readdir(directory)).toEqual(['source.wf'])
})

it('reports successful formats as JSON or a summary without changing the source', async () => {
  await fs.writeFile(file, original)
  const printed = await run({ format: 'json' })
  expect(printed).toMatchObject({ status: 0, diagnostics: '' })
  expect(JSON.parse(printed.output)).toEqual({
    changed: true,
    byteLength: Buffer.byteLength(canonical),
    digest: `sha256:${createHash('sha256').update(canonical).digest('hex')}`,
    source: canonical,
  })
  expect(await run({ format: 'summary' })).toEqual({
    status: 0,
    diagnostics: '',
    output: `V4 format: changes available (${Buffer.byteLength(canonical)} UTF-8 bytes)\n`,
  })
  expect(await fs.readFile(file, 'utf8')).toBe(original)
  const written = await run({ format: 'json', write: true })
  expect(written.status).toBe(0)
  expect(JSON.parse(written.output)).toMatchObject({ changed: true, path: file })
  expect(JSON.parse(written.output)).not.toHaveProperty('source')
  const checked = await run({ format: 'json', check: true })
  expect(checked.status).toBe(0)
  expect(JSON.parse(checked.output)).toMatchObject({ changed: false })
})

it('keeps check diagnostics separate from the source and never emits a success for a failed check', async () => {
  await fs.writeFile(file, original, { mode: 0o444 })
  const diagnostics = join(directory, 'check.json')
  expect(await run({ diagnostics, check: true, format: 'json' })).toEqual({
    status: 1,
    diagnostics: '',
    output: '',
  })
  expect(JSON.parse(await fs.readFile(diagnostics, 'utf8'))).toMatchObject([
    { code: 'WW_FORMAT', messageKey: 'cli.noncanonical-source' },
  ])
  expect(await fs.readFile(file, 'utf8')).toBe(original)
  const failed = await run({ diagnostics, format: 'summary' })
  expect(failed).toMatchObject({ status: 1, output: '' })
  expect(failed.diagnostics).toContain('cannot write requested diagnostics file')
  const success = join(directory, 'success.json')
  expect((await run({ diagnostics: success })).status).toBe(0)
  expect(await fs.readFile(success, 'utf8')).toBe('[]\n')
})

it('preserves the source when diagnostic output is the input or already exists', async () => {
  await fs.writeFile(file, original)
  const existing = join(directory, 'existing.json')
  const alias = join(directory, 'source-alias.wf')
  await fs.writeFile(existing, 'existing diagnostic data')
  await fs.link(file, alias)
  for (const diagnostics of [file, alias, existing]) {
    expect(await run({ diagnostics, write: true, format: 'json' })).toMatchObject({
      status: 1,
      output: '',
    })
    expect(await fs.readFile(file, 'utf8')).toBe(original)
  }
  expect(await fs.readFile(existing, 'utf8')).toBe('existing diagnostic data')
})

it('writes parse errors as original diagnostics, with no successful stdout or replacement', async () => {
  const invalid = 'page "Broken" {'
  await fs.writeFile(file, invalid)
  const diagnostics = join(directory, 'syntax.json')
  expect(await run({ diagnostics, write: true, format: 'summary' })).toEqual({
    status: 2,
    diagnostics: '',
    output: '',
  })
  expect(JSON.parse(await fs.readFile(diagnostics, 'utf8'))).toMatchObject([
    { code: 'WW_SYNTAX', sourceId: 'source.wf' },
  ])
  expect(await fs.readFile(file, 'utf8')).toBe(invalid)
})

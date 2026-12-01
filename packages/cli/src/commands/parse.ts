import { createReadStream, promises as fs } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import type { Readable } from 'node:stream'
import { TextDecoder } from 'node:util'
import { tryParseV4, type V4Diagnostic } from '@wireweave/core/parser'
import { callTool, parseJsonResult, type BuildDispatchOptionsParams } from '../dispatch-config.js'

export interface ParseCommandOptions {
  file: string
  languageVersion?: string
  format?: 'json' | 'summary'
  diagnostics?: string
  stdin?: Readable
  stdout?: NodeJS.WritableStream
  stderr?: NodeJS.WritableStream
  fsLike?: Pick<typeof fs, 'readFile'>
  dispatchParams?: BuildDispatchOptionsParams
}

interface ParseToolResult {
  success: boolean
  ast?: unknown
  pageCount?: number
  error?: string
  location?: unknown
}

// Core applies the same whole-source limit before V4 tokenization.
const V4_SOURCE_BYTE_LIMIT = 64 * 1024 * 1024

const writeLine = (stream: NodeJS.WritableStream, text: string): void => {
  stream.write(text)
  stream.write('\n')
}

async function readV4Bytes(input: Readable): Promise<Buffer | null> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of input) {
    if (!Buffer.isBuffer(chunk)) throw new TypeError('V4 input stream must supply raw bytes')
    size += chunk.byteLength
    if (size > V4_SOURCE_BYTE_LIMIT) return null
    chunks.push(chunk)
  }
  return Buffer.concat(chunks, size)
}

function sourceDiagnostic(
  sourceId: string,
  code: 'WW_ENCODING' | 'WW_LIMIT',
  messageKey: string,
): V4Diagnostic {
  return {
    severity: 'error',
    code,
    phase: 'parse',
    sourceId,
    start: 0,
    end: 0,
    path: '',
    messageKey,
    details: {},
    related: [],
  }
}

async function writeDiagnosticFile(file: string, data: string): Promise<void> {
  const parent = await fs.realpath(dirname(file))
  const staging = await fs.mkdtemp(join(parent, '.wireweave-'))
  try {
    const staged = join(staging, 'diagnostics.json')
    await fs.writeFile(staged, data, { encoding: 'utf8', mode: 0o600 })
    if ((await fs.readFile(staged, 'utf8')) !== data) throw new Error('staged diagnostics changed')
    // Admit a new file atomically without replacing another output or an input file.
    await fs.link(staged, join(parent, basename(file)))
  } finally {
    await fs.rm(staging, { recursive: true, force: true })
  }
}

async function parseV4Command(
  opts: ParseCommandOptions,
  languageVersion: string,
  stdout: NodeJS.WritableStream,
  stderr: NodeJS.WritableStream,
): Promise<number> {
  const sourceId = opts.file === '-' ? 'stdin' : basename(opts.file)
  const report = async (diagnostics: readonly V4Diagnostic[], exit: number) => {
    const data = JSON.stringify(diagnostics)
    if (opts.diagnostics === undefined) {
      if (diagnostics.length) writeLine(stderr, data)
      return exit
    }
    try {
      await writeDiagnosticFile(opts.diagnostics, `${data}\n`)
      return exit
    } catch (err) {
      if (diagnostics.length) writeLine(stderr, data)
      writeLine(
        stderr,
        `parse failed: cannot write diagnostics ${opts.diagnostics}: ${formatError(err)}`,
      )
      return 1
    }
  }

  if (languageVersion !== '4.0.0') {
    const rejected = tryParseV4('', { sourceId, languageVersion })
    return report(rejected.diagnostics, 4)
  }
  let bytes: Buffer | null
  try {
    const input = opts.file === '-' ? (opts.stdin ?? process.stdin) : createReadStream(opts.file)
    bytes = await readV4Bytes(input)
  } catch (err) {
    writeLine(stderr, `parse failed: cannot read ${opts.file}: ${formatError(err)}`)
    return 1
  }
  if (bytes === null) {
    return report([sourceDiagnostic(sourceId, 'WW_LIMIT', 'parse.source-byte-limit')], 2)
  }
  let source: string
  try {
    // Retain the BOM and original line endings for Core's byte digests and spans.
    source = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  } catch {
    return report([sourceDiagnostic(sourceId, 'WW_ENCODING', 'parse.invalid-utf8')], 2)
  }
  const result = tryParseV4(source, { sourceId, languageVersion })
  if (!result.ok) return report(result.diagnostics, 2)
  const exit = await report(result.diagnostics, 0)
  if (exit !== 0) return exit
  const document = result.value
  const output =
    opts.format === 'summary'
      ? `Language: ${document.languageVersion}\nSchema: ${document.schemaVersion}\nModules: ${document.modules.length}`
      : JSON.stringify(document, null, 2)
  writeLine(stdout, output)
  return 0
}

export async function parseCommand(opts: ParseCommandOptions): Promise<number> {
  const stdout = opts.stdout ?? process.stdout
  const stderr = opts.stderr ?? process.stderr
  const fsLike = opts.fsLike ?? fs
  if (opts.languageVersion !== undefined) {
    return parseV4Command(opts, opts.languageVersion, stdout, stderr)
  }
  if (opts.diagnostics !== undefined || opts.format === 'summary') {
    writeLine(
      stderr,
      'parse failed: --diagnostics and --format summary require --language-version 4.0.0',
    )
    return 4
  }

  let source: string
  try {
    source = await fsLike.readFile(opts.file, 'utf8')
  } catch (err) {
    writeLine(stderr, `parse failed: cannot read ${opts.file}: ${formatError(err)}`)
    return 1
  }

  const result = await callTool('wireweave_parse', { source }, opts.dispatchParams)
  const payload = parseJsonResult<ParseToolResult>(result)

  if (!payload.success) {
    writeLine(stderr, `parse failed: ${payload.error ?? 'Unknown error'}`)
    if (payload.location) {
      writeLine(stderr, `  at: ${JSON.stringify(payload.location)}`)
    }
    return 1
  }

  writeLine(stdout, JSON.stringify({ pageCount: payload.pageCount, ast: payload.ast }, null, 2))
  return 0
}

function formatError(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

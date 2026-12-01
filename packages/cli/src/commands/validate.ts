import { createReadStream, promises as fs } from 'node:fs'
import { basename } from 'node:path'
import { TextDecoder } from 'node:util'
import { validateV4Fragment, type Diagnostic } from '@wireweave/core'
import { tryParseV4 } from '@wireweave/core/parser'
import { linkApp } from '@wireweave/core/app'
import { callTool, parseJsonResult, type BuildDispatchOptionsParams } from '../dispatch-config.js'
import { runBundleCommand } from './app-bundle.js'
import { readV4Bytes, V4_SOURCE_BYTE_LIMIT } from './v4-source.js'

export interface ValidateCommandOptions {
  file: string
  strict?: boolean
  languageVersion?: string
  mode?: 'fragment' | 'app'
  moduleSource?: readonly string[]
  stdout?: NodeJS.WritableStream
  stderr?: NodeJS.WritableStream
  fsLike?: Pick<typeof fs, 'readFile'>
  dispatchParams?: BuildDispatchOptionsParams
}

interface ValidateToolResult {
  valid: boolean
  pageCount?: number
  componentCount?: number
  error?: string
  strictErrors?: string[]
  location?: unknown
}

const writeLine = (stream: NodeJS.WritableStream, text: string): void => {
  stream.write(text)
  stream.write('\n')
}

async function validateFragmentFile(
  opts: ValidateCommandOptions,
  stdout: NodeJS.WritableStream,
  stderr: NodeJS.WritableStream,
): Promise<number> {
  const reject = (diagnostics: readonly Diagnostic[]): number => {
    writeLine(stderr, `validate failed: ${JSON.stringify(diagnostics)}`)
    return 2
  }
  let remaining = V4_SOURCE_BYTE_LIMIT
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
  const read = async (file: string) => {
    const sourceId = basename(file)
    const bytes = await readV4Bytes(createReadStream(file), remaining)
    const diagnostic = (code: string, messageKey: string): Diagnostic => ({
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
    })
    if (bytes === null) return { diagnostic: diagnostic('WW_LIMIT', 'validate.source-byte-limit') }
    remaining -= bytes.byteLength
    try {
      return { source: decoder.decode(bytes) }
    } catch {
      return { diagnostic: diagnostic('WW_ENCODING', 'validate.invalid-utf8') }
    }
  }

  const selections = new Map<string, string>()
  for (const selection of opts.moduleSource ?? []) {
    const separator = selection.indexOf('=')
    const id = selection.slice(0, separator)
    if (
      separator < 1 ||
      !/^[A-Za-z_][A-Za-z0-9_-]{0,127}$/u.test(id) ||
      separator === selection.length - 1 ||
      selections.has(id)
    ) {
      writeLine(stderr, 'validate failed: invalid --module-source selection')
      return 1
    }
    selections.set(id, selection.slice(separator + 1))
  }
  const sourceId = basename(opts.file)
  try {
    const primary = await read(opts.file)
    if (primary.diagnostic) return reject([primary.diagnostic])
    const parsed = tryParseV4(primary.source, { languageVersion: '4.0.0', sourceId })
    if (!parsed.ok) return reject(parsed.diagnostics)
    const moduleSources = new Map<string, string>()
    for (const [id, file] of selections) {
      const dependency = await read(file)
      if (dependency.diagnostic) return reject([dependency.diagnostic])
      moduleSources.set(id, dependency.source)
    }
    const result = validateV4Fragment(parsed.value, {
      moduleSources: Object.fromEntries(moduleSources),
    })
    if (!result.ok) return reject(result.diagnostics)
  } catch (error) {
    writeLine(stderr, `validate failed: ${formatError(error)}`)
    return 1
  }
  writeLine(stdout, `OK: ${opts.file}`)
  return 0
}

export async function validateCommand(opts: ValidateCommandOptions): Promise<number> {
  const stdout = opts.stdout ?? process.stdout
  const stderr = opts.stderr ?? process.stderr
  const fsLike = opts.fsLike ?? fs

  if (opts.languageVersion !== undefined && opts.languageVersion !== '4.0.0') {
    writeLine(stderr, 'validate failed: unsupported language version')
    return 4
  }
  if (opts.mode === 'app') {
    return runBundleCommand(
      'validate',
      { file: opts.file, moduleSource: opts.moduleSource, stdout, stderr },
      (bundle) => {
        const result = linkApp(bundle)
        return result.ok ? { ok: true, value: `OK: ${opts.file}` } : result
      },
    )
  }
  if (opts.languageVersion === '4.0.0') return validateFragmentFile(opts, stdout, stderr)
  if (opts.moduleSource?.length) {
    writeLine(stderr, 'validate failed: --module-source requires --mode app')
    return 1
  }

  let source: string
  try {
    source = await fsLike.readFile(opts.file, 'utf8')
  } catch (err) {
    writeLine(stderr, `validate failed: cannot read ${opts.file}: ${formatError(err)}`)
    return 1
  }

  const result = await callTool(
    'wireweave_validate',
    { source, strict: opts.strict === true },
    opts.dispatchParams,
  )
  const payload = parseJsonResult<ValidateToolResult>(result)

  if (!payload.valid) {
    writeLine(stderr, `validate failed: ${payload.error ?? 'Unknown error'}`)
    if (payload.strictErrors && payload.strictErrors.length > 0) {
      for (const message of payload.strictErrors) {
        writeLine(stderr, `  - ${message}`)
      }
    }
    if (payload.location) {
      writeLine(stderr, `  at: ${JSON.stringify(payload.location)}`)
    }
    return 1
  }

  writeLine(
    stdout,
    `OK: ${opts.file} (pages: ${payload.pageCount ?? 0}, components: ${payload.componentCount ?? 0})`,
  )
  return 0
}

function formatError(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

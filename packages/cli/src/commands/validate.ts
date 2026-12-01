import { promises as fs } from 'node:fs'
import { linkApp } from '@wireweave/core/app'
import { callTool, parseJsonResult, type BuildDispatchOptionsParams } from '../dispatch-config.js'
import { runBundleCommand } from './app-bundle.js'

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
  if (opts.moduleSource?.length) {
    writeLine(stderr, 'validate failed: --module-source requires --mode app')
    return 1
  }
  if (opts.languageVersion === '4.0.0') {
    writeLine(stderr, 'validate failed: V4 fragment validation is unavailable')
    return 4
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

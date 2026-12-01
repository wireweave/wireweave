import { createHash } from 'node:crypto'
import { constants, promises as fs, type BigIntStats } from 'node:fs'
import { basename, dirname, join, sep } from 'node:path'
import { TextDecoder } from 'node:util'
import { printV4Document } from '@wireweave/core'
import { getV4SourceSpan, tryParseV4, type V4Diagnostic } from '@wireweave/core/parser'
import { admitSourceDiagnostics } from './parse-output.js'
import { readV4Bytes, V4_SOURCE_BYTE_LIMIT } from './v4-source.js'

export interface FormatCommandOptions {
  file: string
  languageVersion?: string
  format?: 'json' | 'summary'
  diagnostics?: string
  limitProfile?: string
  check?: boolean
  write?: boolean
  stdout?: NodeJS.WritableStream
  stderr?: NodeJS.WritableStream
}

function sameFile(first: BigIntStats, second: BigIntStats): boolean {
  return first.dev === second.dev && first.ino === second.ino
}

function sameRevision(first: BigIntStats, second: BigIntStats): boolean {
  return (
    sameFile(first, second) &&
    first.size === second.size &&
    first.mtimeNs === second.mtimeNs &&
    first.ctimeNs === second.ctimeNs
  )
}

const readFlags = constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0)
const moduleByteLimit = 8 * 1024 * 1024

const sha256 = (bytes: Buffer) => `sha256:${createHash('sha256').update(bytes).digest('hex')}`

function writeResult(
  opts: FormatCommandOptions,
  stdout: NodeJS.WritableStream,
  output: Buffer,
  changed: boolean,
) {
  if (opts.format === 'json') {
    stdout.write(
      `${JSON.stringify({
        changed,
        byteLength: output.byteLength,
        digest: sha256(output),
        ...(!opts.check && !opts.write ? { source: output.toString('utf8') } : {}),
        ...(opts.write ? { path: opts.file } : {}),
      })}\n`,
    )
  } else if (opts.format === 'summary') {
    const disposition = !changed
      ? 'already canonical'
      : opts.write
        ? 'updated'
        : 'changes available'
    stdout.write(`V4 format: ${disposition} (${output.byteLength} UTF-8 bytes)\n`)
  } else if (!opts.check && !opts.write) {
    stdout.write(output)
  }
}

async function replaceSource(
  target: string,
  parent: BigIntStats,
  snapshot: BigIntStats,
  original: Buffer,
  output: Buffer,
): Promise<void> {
  const root = dirname(target)
  if (snapshot.nlink !== 1n) throw new Error('in-place formatting requires a file with one link')
  await fs.access(target, constants.W_OK)
  const staging = await fs.mkdtemp(join(root, '.wireweave-format-'))
  try {
    const staged = join(staging, 'source.wf')
    const mode = Number(snapshot.mode & 0o777n)
    const outputHandle = await fs.open(staged, 'wx', mode)
    try {
      await outputHandle.writeFile(output)
      await outputHandle.chmod(mode)
      await outputHandle.sync()
    } finally {
      await outputHandle.close()
    }
    if (!(await fs.readFile(staged)).equals(output)) throw new Error('staged source changed')

    const current = await fs.open(target, readFlags)
    try {
      const before = await current.stat({ bigint: true })
      if (!before.isFile() || !sameRevision(snapshot, before)) throw new Error('source changed')
      const bytes = await readV4Bytes(current.createReadStream({ autoClose: false }))
      const after = await current.stat({ bigint: true })
      const currentParent = await fs.lstat(root, { bigint: true })
      const currentPath = await fs.lstat(target, { bigint: true })
      if (
        !bytes?.equals(original) ||
        !sameRevision(before, after) ||
        !currentParent.isDirectory() ||
        !sameFile(parent, currentParent) ||
        !currentPath.isFile() ||
        !sameRevision(after, currentPath)
      ) {
        throw new Error('source or its directory changed')
      }
      await fs.rename(staged, target)
    } finally {
      await current.close()
    }
  } finally {
    await fs.rm(staging, { recursive: true, force: true })
  }
}

export async function formatCommand(opts: FormatCommandOptions): Promise<number> {
  const stdout = opts.stdout ?? process.stdout
  const stderr = opts.stderr ?? process.stderr
  const sourceId = basename(opts.file)
  const languageVersion = opts.languageVersion ?? '4.0.0'
  let writeDiagnostics: Awaited<ReturnType<typeof admitSourceDiagnostics>> | undefined
  const report = async (diagnostics: readonly V4Diagnostic[], exit: number) => {
    const text = `${JSON.stringify(diagnostics)}\n`
    if (writeDiagnostics) {
      try {
        await writeDiagnostics(Buffer.from(text))
        return exit
      } catch {
        stderr.write('format failed: cannot write requested diagnostics file\n')
        exit = 1
      }
    }
    if (diagnostics.length) stderr.write(text)
    return exit
  }
  const reject = (
    code: string,
    messageKey: string,
    details: V4Diagnostic['details'] = {},
    exit = 2,
  ) =>
    report(
      [
        {
          severity: 'error',
          code,
          phase: 'parse',
          sourceId,
          start: 0,
          end: 0,
          path: '',
          messageKey,
          details,
          related: [],
        },
      ],
      exit,
    )

  if (
    opts.file === '-' ||
    opts.file.endsWith('/') ||
    opts.file.endsWith(sep) ||
    opts.diagnostics === '-' ||
    (opts.check && opts.write)
  ) {
    stderr.write(
      'format requires one source file, a file path for --diagnostics, and at most one of --check and --write\n',
    )
    return 1
  }
  try {
    const root = await fs.realpath(dirname(opts.file))
    const parent = await fs.lstat(root, { bigint: true })
    const target = join(root, sourceId)
    const selected = opts.write ? await fs.lstat(target, { bigint: true }) : undefined
    if (selected && !selected.isFile())
      throw new Error('in-place formatting requires a regular file')
    const handle = await fs.open(
      target,
      opts.write ? readFlags : constants.O_RDONLY | (constants.O_NONBLOCK ?? 0),
    )
    let snapshot: BigIntStats
    let original: Buffer | null
    try {
      snapshot = await handle.stat({ bigint: true })
      if (!snapshot.isFile()) throw new Error('source must be a regular file')
      if (selected && !sameRevision(selected, snapshot)) throw new Error('selected source changed')
      if (opts.diagnostics !== undefined) {
        writeDiagnostics = await admitSourceDiagnostics(
          { path: await fs.realpath(target), stat: snapshot },
          opts.diagnostics,
        )
      }
      if (languageVersion !== '4.0.0')
        return report(tryParseV4('', { sourceId, languageVersion }).diagnostics, 4)
      if (opts.limitProfile !== undefined && opts.limitProfile !== 'standard-1')
        return reject(
          'WW_LIMIT',
          'cli.unsupported-limit-profile',
          { profile: opts.limitProfile },
          4,
        )
      original =
        snapshot.size > BigInt(V4_SOURCE_BYTE_LIMIT)
          ? null
          : await readV4Bytes(handle.createReadStream({ autoClose: false }))
      if (!sameRevision(snapshot, await handle.stat({ bigint: true })))
        throw new Error('source changed while reading')
    } finally {
      await handle.close()
    }
    if (original === null) return reject('WW_LIMIT', 'parse.source-byte-limit')
    let source: string
    try {
      source = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(original)
    } catch {
      return reject('WW_ENCODING', 'parse.invalid-utf8')
    }
    const parsed = tryParseV4(source, { sourceId, languageVersion })
    if (!parsed.ok) return report(parsed.diagnostics, 2)
    // Core checks declared module spans. A bare document uses the entire file
    // as its implicit module, so the same per-module cap applies to its bytes.
    const moduleStart = getV4SourceSpan(parsed.value.modules[0] ?? parsed.value)?.start
    const bare = moduleStart !== undefined && !source.startsWith('module', moduleStart)
    if (bare && original.byteLength > moduleByteLimit) {
      return reject('WW_LIMIT', 'parse.module-byte-limit')
    }
    let formatted: string
    try {
      formatted = printV4Document(parsed.value, { preserveExplicitModuleDigest: opts.write })
    } catch (error) {
      if (!(error instanceof TypeError)) throw error
      return reject('WW_FORMAT', 'cli.format-refused', { reason: error.message })
    }
    const output = Buffer.from(formatted)
    if (bare && output.byteLength > moduleByteLimit)
      return reject('WW_LIMIT', 'format.module-byte-limit')
    const unchanged = original.equals(output)
    if (opts.check && !unchanged) {
      return reject(
        'WW_FORMAT',
        'cli.noncanonical-source',
        { reason: 'source is not in canonical format' },
        1,
      )
    }
    if ((await report([], 0)) !== 0) return 1
    if (opts.write && !unchanged) await replaceSource(target, parent, snapshot, original, output)
    writeResult(opts, stdout, output, !unchanged)
    return 0
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    stderr.write(`format failed: ${reason}\n`)
    return 1
  }
}

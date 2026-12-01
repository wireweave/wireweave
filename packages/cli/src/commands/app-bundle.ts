import { promises as fs, type BigIntStats } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { isDeepStrictEqual, TextDecoder } from 'node:util'
import { createAppBundle, type AppBundle, type Diagnostic } from '@wireweave/core/app'
import { getV4SourceSpan, tryParseV4, type ParsedDocument } from '@wireweave/core/parser'

export interface BundleCommandOptions {
  file: string
  moduleSource?: readonly string[]
  output?: string
  stdout?: NodeJS.WritableStream
  stderr?: NodeJS.WritableStream
}

type ArtifactResult =
  { ok: true; value: string } | { ok: false; diagnostics: readonly Diagnostic[] }

class BundleRejection extends Error {
  constructor(
    readonly diagnostics: readonly Diagnostic[],
    readonly exitCode: 2 | 4 = 2,
  ) {
    super(diagnostics[0]?.messageKey)
  }
}

function reject(sourceId: string, messageKey: string, path = '', exitCode: 2 | 4 = 2): never {
  throw new BundleRejection(
    [
      {
        severity: 'error',
        code: exitCode === 4 ? 'WW_UNSUPPORTED_VERSION' : 'WW_SCHEMA',
        phase: 'schema',
        sourceId,
        start: 0,
        end: 0,
        path,
        messageKey,
        details: {},
        related: [],
      },
    ],
    exitCode,
  )
}

function decode(bytes: Uint8Array, sourceId: string): string {
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  } catch {
    return reject(sourceId, 'cli.invalid-utf8')
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function readManifest(bytes: Uint8Array, sourceId: string) {
  const source = decode(bytes, sourceId)
  let value: unknown
  try {
    value = JSON.parse(source.replace(/^\uFEFF/u, ''))
  } catch {
    return reject(sourceId, 'cli.invalid-bundle-json')
  }
  if (!isRecord(value)) return reject(sourceId, 'cli.invalid-bundle')
  for (const [key, expected] of [
    ['schemaVersion', '1.0.0'],
    ['languageVersion', '4.0.0'],
  ]) {
    if (typeof value[key] === 'string' && value[key] !== expected) {
      reject(sourceId, 'cli.unsupported-bundle-version', `/${key}`, 4)
    }
  }
  if (
    value.schemaVersion !== '1.0.0' ||
    value.languageVersion !== '4.0.0' ||
    typeof value.id !== 'string' ||
    !isRecord(value.entry) ||
    !isRecord(value.profile) ||
    !isRecord(value.registry) ||
    !Array.isArray(value.states) ||
    !Array.isArray(value.fixtures) ||
    !Array.isArray(value.modules) ||
    value.modules.length < 1 ||
    value.modules.length > 256 ||
    !value.modules.every(
      (module) =>
        isRecord(module) &&
        typeof module.id === 'string' &&
        /^[A-Za-z_][A-Za-z0-9_-]{0,127}$/u.test(module.id),
    )
  ) {
    return reject(sourceId, 'cli.invalid-bundle')
  }
  // Core verifies the configuration, module digests and canonical values against the source bytes.
  return value as unknown as Pick<
    AppBundle,
    | 'schemaVersion'
    | 'languageVersion'
    | 'id'
    | 'entry'
    | 'profile'
    | 'registry'
    | 'states'
    | 'fixtures'
    | 'modules'
  >
}

async function admitBundle(file: string, selections: readonly string[], bytes: Uint8Array) {
  const sourceId = basename(file)
  const manifest = readManifest(bytes, sourceId)
  const paths = new Map<string, string>()
  for (const selection of selections) {
    const separator = selection.indexOf('=')
    const id = selection.slice(0, separator)
    if (
      separator <= 0 ||
      separator === selection.length - 1 ||
      paths.has(id) ||
      !manifest.modules.some((module) => module.id === id)
    ) {
      reject(sourceId, 'cli.invalid-module-source-selection', '/modules')
    }
    paths.set(id, selection.slice(separator + 1))
  }
  const moduleSources = new Map<string, string>()
  for (const [id, path] of paths) {
    const moduleSourceId = `${id}.wf`
    const source = decode(await fs.readFile(path), moduleSourceId)
    const parsed = tryParseV4(source, { languageVersion: '4.0.0', sourceId: moduleSourceId })
    if (!parsed.ok) throw new BundleRejection(parsed.diagnostics)
    const matches = parsed.value.modules.filter((module) => module.id === id)
    const module = matches.length === 1 ? matches[0] : undefined
    const span = module && getV4SourceSpan(module)
    if (!span || !/^module\b/u.test(source.slice(span.start, span.end))) {
      reject(moduleSourceId, 'cli.selected-module-not-found')
    }
    moduleSources.set(id, source.slice(span.start, span.end))
  }
  const {
    schemaVersion,
    languageVersion,
    id,
    entry,
    profile,
    registry,
    states,
    fixtures,
    modules,
  } = manifest
  const result = createAppBundle(
    [
      {
        schemaVersion,
        languageVersion,
        app: { id, entry, profile },
        registry,
        states: [...states],
        fixtures: [...fixtures],
        modules: [...modules],
      } satisfies ParsedDocument,
    ],
    {
      id,
      entry,
      profile,
      registry,
      states: [...states],
      fixtures: [...fixtures],
      moduleSources: Object.fromEntries(moduleSources),
    },
  )
  if (!result.ok) throw new BundleRejection(result.diagnostics)
  if (!isDeepStrictEqual(JSON.parse(JSON.stringify(result.value)), manifest)) {
    reject(sourceId, 'cli.noncanonical-bundle')
  }
  return { bundle: result.value, inputPaths: [file, ...paths.values()] }
}

type FileIdentity = Pick<BigIntStats, 'dev' | 'ino'>

export function sameFileIdentity(input: FileIdentity, output: FileIdentity): boolean {
  return input.dev === output.dev && input.ino === output.ino
}

async function writeArtifact(output: string, value: string, inputPaths: string[]): Promise<void> {
  const parent = await fs.realpath(dirname(output))
  const target = join(parent, basename(output))
  const existing = await fs
    .lstat(target, { bigint: true })
    .catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error
      return undefined
    })
  if (existing && !existing.isFile()) throw new Error('output must be a regular file')
  const inputs = await Promise.all(inputPaths.map((path) => fs.realpath(path)))
  const inputIsOutput =
    inputs.includes(target) ||
    (existing !== undefined &&
      (await Promise.all(inputs.map((path) => fs.stat(path, { bigint: true })))).some((input) =>
        sameFileIdentity(input, existing),
      ))
  if (inputIsOutput) {
    throw new Error('output must differ from the input files')
  }
  const temporary = await fs.mkdtemp(join(parent, '.wireweave-'))
  try {
    const staged = join(temporary, 'artifact')
    await fs.writeFile(staged, value, { encoding: 'utf8', mode: Number(existing?.mode ?? 0o666n) })
    await fs.rename(staged, target)
  } finally {
    await fs.rm(temporary, { recursive: true, force: true })
  }
}

export async function runBundleCommand(
  command: 'compile' | 'export-svg' | 'validate',
  opts: BundleCommandOptions,
  render: (bundle: AppBundle) => ArtifactResult,
  input?: Uint8Array,
): Promise<number> {
  const stdout = opts.stdout ?? process.stdout
  const stderr = opts.stderr ?? process.stderr
  try {
    const bytes = input ?? (await fs.readFile(opts.file))
    const { bundle, inputPaths } = await admitBundle(opts.file, opts.moduleSource ?? [], bytes)
    const artifact = render(bundle)
    if (!artifact.ok) throw new BundleRejection(artifact.diagnostics)
    if (opts.output) {
      await writeArtifact(opts.output, artifact.value, inputPaths)
      stdout.write(`Wrote ${opts.output}\n`)
    } else {
      stdout.write(`${artifact.value}\n`)
    }
    return 0
  } catch (error) {
    const message =
      error instanceof BundleRejection
        ? JSON.stringify(error.diagnostics)
        : error instanceof Error
          ? error.message
          : String(error)
    stderr.write(`${command} failed: ${message}\n`)
    return error instanceof BundleRejection ? error.exitCode : 1
  }
}

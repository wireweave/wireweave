#!/usr/bin/env node
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  truncateSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cli = join(root, 'packages/cli/dist/index.js')
const [command = 'doctor', feature = 'all'] = process.argv.slice(2)
const features = ['parse', 'render', 'export', 'app', 'all']
assert.ok(process.argv.length <= 4, 'Unexpected command arguments')
assert.ok(
  ['doctor', 'drive'].includes(command),
  'Usage: verify-local-tools.mjs doctor|drive [parse|render|export|app|all]',
)
assert.ok(features.includes(feature), `Unknown feature: ${feature}`)

function execute(args, cwd = root, input) {
  const result = spawnSync(process.execPath, args, {
    cwd,
    input,
    encoding: 'utf8',
    timeout: 30_000,
    maxBuffer: 4 * 1024 * 1024,
  })
  if (result.error) throw result.error
  assert.equal(result.signal, null, `Command terminated by ${result.signal}`)
  return { args, status: result.status, stdout: result.stdout, stderr: result.stderr }
}

function doctor() {
  const required = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).engines.node
  const floor = /^>=(\d+)\.(\d+)\.(\d+)$/.exec(required)
  assert.ok(floor, `Unsupported Node engine range: ${required}`)
  const actual = process.versions.node.split('.').map(Number)
  let comparison = 0
  for (let index = 0; index < actual.length && comparison === 0; index++) {
    comparison = actual[index] - Number(floor[index + 1])
  }
  assert.ok(comparison >= 0, `Node ${required} is required`)
  assert.ok(existsSync(cli), 'Missing built CLI; run pnpm install --frozen-lockfile and pnpm build')
  const freshness = execute([join(root, 'scripts/dist-freshness-gate.mjs'), '--check'])
  assert.equal(freshness.status, 0, freshness.stderr || freshness.stdout)
  const { version: cliVersion } = JSON.parse(
    readFileSync(join(root, 'packages/cli/package.json'), 'utf8'),
  )
  const caller = join(root, 'packages/core')
  const shortVersion = execute([cli, '-V'], caller)
  assert.equal(shortVersion.status, 0, shortVersion.stderr)
  assert.equal(shortVersion.stdout, `${cliVersion}\n`, 'CLI -V must match its package manifest')
  assert.equal(shortVersion.stderr, '')

  const detailed = execute([cli, '--version'], caller)
  assert.equal(detailed.status, 0, detailed.stderr)
  assert.equal(detailed.stderr, '')
  const runtimeDigest = /^Runtime digest: (sha256:[0-9a-f]{64})$/mu.exec(detailed.stdout)?.[1]
  assert.ok(runtimeDigest, 'CLI --version must report its runtime SHA-256 digest')
  const { version: coreVersion } = JSON.parse(readFileSync(join(caller, 'package.json'), 'utf8'))
  const schema = JSON.parse(readFileSync(join(root, 'docs/spec/schema.json'), 'utf8'))
  const { languageVersion, schemaVersion } = schema.$defs.ParsedDocument.properties
  const runtime = { executionScope: 'standard-1', digest: runtimeDigest }
  assert.equal(
    detailed.stdout,
    [
      `CLI: ${cliVersion}`,
      `Core: ${coreVersion}`,
      `Language: ${languageVersion.const}`,
      `Schema: ${schemaVersion.const}`,
      `Runtime profile: ${runtime.executionScope}`,
      `Runtime digest: ${runtime.digest}`,
      '',
    ].join('\n'),
  )
  const help = execute([cli, '--help'], caller)
  assert.equal(help.status, 0, help.stderr)
  assert.equal(help.stderr, '')
  assert.match(help.stdout, /-V\s+output the installed CLI version/u)
  assert.match(help.stdout, /--version\s+output detailed toolchain versions/u)
  assert.match(help.stdout, /^ {2}compile [^\n]+/mu)
  assert.doesNotMatch(help.stdout, /^ {2}version(?:\s|$)/mu)
  const unsupported = execute([cli, 'version', '--format', 'json'], caller)
  assert.notEqual(unsupported.status, 0)
  assert.equal(unsupported.stdout, '')
  assert.match(unsupported.stderr, /unknown command 'version'/u)

  return {
    node: process.version,
    cliVersion,
    toolchainVersions: {
      cliVersion,
      coreVersion,
      languageVersion: languageVersion.const,
      schemaVersion: schemaVersion.const,
      runtime,
    },
    freshness: freshness.stdout,
  }
}

function verifyBundleCli(run, scratch, evidence, fixture) {
  const { source, value, moduleSources } = fixture
  const write = (file, bytes) => writeFileSync(join(scratch, file), bytes)
  const read = (file) => readFileSync(join(scratch, file), 'utf8')
  const flags = ['--module-source', 'main=main.wf', '--module-source', 'shared=shared.wf']
  write('bundle.json', JSON.stringify(value))
  write('source.wf', source)
  write('main.wf', `language "4.0.0"\n${moduleSources.main}\n`)
  write('shared.wf', moduleSources.shared)
  const missing = { ...value, modules: value.modules.filter(({ id }) => id !== 'shared') }
  write('missing.json', JSON.stringify(missing))
  write('invalid.json', '{"modules":')
  write('unsupported.json', JSON.stringify({ ...value, languageVersion: '5.0.0' }))

  const mode = ['--language-version', '4.0.0', '--mode', 'app']
  const validated = run('validate', 'bundle.json', ...mode, ...flags)
  const strict = run('validate', 'bundle.json', ...mode, ...flags, '--strict')
  assert.equal(validated.status, 0, validated.stderr)
  assert.equal(validated.stdout, 'OK: bundle.json\n')
  assert.equal(validated.stderr, '')
  assert.equal(strict.status, validated.status)
  assert.equal(strict.stdout, validated.stdout)
  assert.equal(strict.stderr, '')
  const missingImport = ['missing.json', ...flags.slice(0, 2)]
  const invalid = run('validate', ...missingImport, ...mode)
  const compileInvalid = run('compile', ...missingImport)
  assert.equal(invalid.status, 2, invalid.stderr)
  assert.equal(invalid.stdout, '')
  assert.match(invalid.stderr, /^validate failed: /u)
  assert.equal(
    invalid.stderr.slice('validate failed: '.length),
    compileInvalid.stderr.slice('compile failed: '.length),
  )
  assert.ok(
    JSON.parse(invalid.stderr.slice('validate failed: '.length)).some(
      ({ code }) => code === 'WW_IMPORT',
    ),
  )
  assert.equal(read('bundle.json'), JSON.stringify(value))
  assert.equal(read('missing.json'), JSON.stringify(missing))
  assert.equal(read('shared.wf'), moduleSources.shared)
  const fragmentMode = ['--language-version', '4.0.0', '--mode', 'fragment']
  const missingFragmentImport = run('validate', 'main.wf', ...fragmentMode)
  assert.equal(missingFragmentImport.status, 2, missingFragmentImport.stderr)
  assert.equal(missingFragmentImport.stdout, '')
  assert.ok(
    JSON.parse(missingFragmentImport.stderr.slice('validate failed: '.length)).some(
      ({ code }) => code === 'WW_IMPORT',
    ),
  )
  const importedFragment = run('validate', 'main.wf', ...fragmentMode, ...flags.slice(2))
  assert.equal(importedFragment.status, 0, importedFragment.stderr)
  assert.equal(importedFragment.stdout, 'OK: main.wf\n')
  const standalone = 'page "Review" { title "Welcome" level=1 }\n'
  write('fragment.wf', standalone)
  const fragment = run('validate', 'fragment.wf', ...fragmentMode)
  assert.equal(fragment.status, 0, fragment.stderr)
  assert.equal(fragment.stdout, 'OK: fragment.wf\n')
  assert.equal(fragment.stderr, '')
  write('bad-fragment.wf', 'page "Review" { use Missing() }\n')
  const invalidFragment = run('validate', 'bad-fragment.wf', ...fragmentMode)
  const strictFragment = run('validate', 'bad-fragment.wf', ...fragmentMode, '--strict')
  assert.equal(invalidFragment.status, 2, invalidFragment.stderr)
  assert.equal(invalidFragment.stdout, '')
  assert.ok(
    JSON.parse(invalidFragment.stderr.slice('validate failed: '.length)).some(
      ({ code }) => code === 'WW_REFERENCE',
    ),
  )
  assert.equal(strictFragment.status, invalidFragment.status)
  assert.equal(strictFragment.stdout, invalidFragment.stdout)
  assert.equal(strictFragment.stderr, invalidFragment.stderr)
  assert.equal(read('fragment.wf'), standalone)

  const outputs = [
    ['compile', 'bundle.html', /<!doctype html>/i],
    ['export-svg', 'bundle.svg', /data-wireweave-export="wireweave-static-svg-v1"/],
  ]
  for (const [command, output, marker] of outputs) {
    const invoke = (...args) => run(command, ...args, '-o', output)
    const success = invoke('bundle.json', ...flags)
    assert.equal(success.status, 0, success.stderr)
    assert.equal(success.stdout, `Wrote ${output}\n`)
    assert.equal(success.stderr, '')
    const original = read(output)
    assert.match(original, marker)
    assert.match(original, /Order/)

    const absent = invoke('bundle.json', ...flags.slice(0, 2))
    const missingImport = invoke('missing.json', ...flags.slice(0, 2))
    const invalidJson = invoke('invalid.json', ...flags)
    write('shared.wf', moduleSources.shared.replace('Catalog', 'Changed'))
    const changed = invoke('bundle.json', ...flags)
    write('shared.wf', Uint8Array.of(0xff))
    const invalidUtf8 = invoke('bundle.json', ...flags)
    const prefix = `${command} failed: `
    for (const result of [absent, missingImport, changed, invalidUtf8, invalidJson]) {
      assert.equal(result.status, 2, result.stderr)
      assert.equal(result.stdout, '')
      assert.ok(result.stderr.startsWith(prefix), result.stderr)
    }
    const diagnostics = (result) => JSON.parse(result.stderr.slice(prefix.length))
    assert.ok(
      diagnostics(absent).some(({ messageKey }) => messageKey === 'app.missing-source-bytes'),
    )
    assert.ok(diagnostics(missingImport).some(({ code }) => code === 'WW_IMPORT'))
    assert.ok(
      diagnostics(changed).some(({ messageKey }) => messageKey === 'app.source-content-mismatch'),
    )
    assert.ok(diagnostics(invalidUtf8).some(({ messageKey }) => messageKey === 'cli.invalid-utf8'))
    assert.ok(
      diagnostics(invalidJson).some(({ messageKey }) => messageKey === 'cli.invalid-bundle-json'),
    )
    const unsupported = invoke('unsupported.json', ...flags)
    assert.equal(unsupported.status, 4, unsupported.stderr)
    assert.equal(unsupported.stdout, '')
    assert.ok(diagnostics(unsupported).some(({ code }) => code === 'WW_UNSUPPORTED_VERSION'))
    assert.equal(read(output), original)
    write('shared.wf', moduleSources.shared)
    const aliasInput = run(command, 'bundle.json', ...flags, '-o', 'shared.wf')
    assert.equal(aliasInput.status, 1, aliasInput.stderr)
    assert.equal(aliasInput.stdout, '')
    assert.equal(read('shared.wf'), moduleSources.shared)
    const retry = invoke('bundle.json', ...flags)
    assert.equal(retry.status, 0, retry.stderr)
    assert.equal(read(output), original)
    const inline = run(command, 'bundle.json', ...flags)
    assert.equal(inline.status, 0, inline.stderr)
    assert.equal(inline.stdout, `${original}\n`)
    writeFileSync(join(evidence, output), original)
  }
  const legacy = run('export-svg', 'source.wf')
  assert.equal(legacy.status, 0, legacy.stderr)
  assert.equal(legacy.stdout, `${read('bundle.svg')}\n`)
  const profile = ['--all-screens', '--width', '800', '--height', '600', '--gap', '17']
  const configured = run('export-svg', 'bundle.json', ...flags, ...profile)
  const legacyConfigured = run('export-svg', 'source.wf', ...profile)
  assert.equal(configured.status, 0, configured.stderr)
  assert.equal(legacyConfigured.status, 0, legacyConfigured.stderr)
  assert.equal(configured.stdout, legacyConfigured.stdout)
  assert.match(configured.stdout, /main\/settings/)
}

const health = doctor()
if (command === 'doctor') {
  console.log(JSON.stringify(health, null, 2))
} else {
  const git = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' })
  assert.equal(git.status, 0, 'Cannot identify source HEAD')
  const evidenceRoot = join(root, '.local/verification')
  mkdirSync(evidenceRoot, { recursive: true })
  const evidence = mkdtempSync(join(evidenceRoot, 'cli-'))
  const scratch = mkdtempSync(join(evidence, 'scratch-'))
  const transcript = []
  const report = {
    ok: false,
    feature,
    head: git.stdout.trim(),
    ...health,
    checks: [],
  }
  const runWithInput = (input, ...args) => {
    const result = execute([cli, ...args], scratch, input)
    transcript.push(result)
    return result
  }
  const run = (...args) => runWithInput(undefined, ...args)
  const input = join(scratch, 'proof.wf')
  const source = 'page "Harness proof" { text "Saved proof" button "Continue" }\n'
  try {
    writeFileSync(input, source)
    writeFileSync(join(evidence, 'input.wf'), source)
    if (feature === 'parse' || feature === 'all') {
      const parsed = run('parse', input)
      assert.equal(parsed.status, 0, parsed.stderr)
      const payload = JSON.parse(parsed.stdout)
      assert.equal(payload.pageCount, 1)
      assert.equal(payload.ast.children[0].title, 'Harness proof')
      assert.equal(payload.ast.children[0].children[0].content, 'Saved proof')
      const invalid = join(scratch, 'invalid.wf')
      writeFileSync(invalid, 'page { ??? }\n')
      const rejected = run('parse', invalid)
      assert.equal(rejected.status, 1, 'Invalid DSL must be rejected')
      assert.match(rejected.stderr, /parse failed/)
      const valid = run('validate', input, '--strict')
      assert.equal(valid.status, 0, valid.stderr)
      assert.match(valid.stdout, /pages: 1/)
      writeFileSync(join(evidence, 'parsed.json'), parsed.stdout)
      report.checks.push('parse valid DSL, reject invalid DSL, strict validation')

      const v4 = join(scratch, 'v4.wf')
      const invalidV4 = join(scratch, 'invalid-v4.wf')
      const corpus = JSON.parse(readFileSync(join(root, 'docs/spec/examples.json'), 'utf8'))
      const fixture = corpus.valid.find((item) => item.id === 'minimal-navigation')
      assert.ok(fixture, 'Canonical minimal-navigation fixture is required')
      writeFileSync(v4, fixture.source)
      const malformedSource = fixture.source.trimEnd().slice(0, -1)
      writeFileSync(invalidV4, malformedSource)
      const require = createRequire(join(root, 'packages/cli/package.json'))
      const { tryParseV4 } = require('@wireweave/core/parser')
      const languageVersion = '4.0.0'
      const parseV4 = (file) => run('parse', file, '--language-version', languageVersion)
      const v4Parsed = parseV4(v4)
      assert.equal(v4Parsed.status, 0, v4Parsed.stderr)
      assert.equal(v4Parsed.stderr, '')
      const expected = tryParseV4(fixture.source, { sourceId: 'v4.wf', languageVersion })
      assert.equal(expected.ok, true)
      const document = JSON.parse(v4Parsed.stdout)
      assert.deepEqual(document, expected.value)
      assert.deepEqual(document.app.entry, fixture.value.entry)

      const exactSource =
        '\uFEFF' + fixture.source.replace('Catalog', '한글 😀').replaceAll('\n', '\r\n')
      const exactInput = join(scratch, 'bytes.wf')
      const flags = ['--language-version', languageVersion]
      const exactBytes = Buffer.from(exactSource, 'utf8')
      writeFileSync(exactInput, exactBytes)
      const fileBytes = parseV4(exactInput)
      const stdinBytes = runWithInput(exactBytes, 'parse', '-', ...flags, '--format', 'json')
      assert.equal(stdinBytes.status, 0, stdinBytes.stderr)
      assert.equal(stdinBytes.stderr, '')
      assert.equal(fileBytes.status, 0, fileBytes.stderr)
      assert.equal(stdinBytes.stdout, fileBytes.stdout)
      assert.deepEqual(
        JSON.parse(stdinBytes.stdout),
        tryParseV4(exactSource, { languageVersion }).value,
      )
      assert.deepEqual(readFileSync(exactInput), exactBytes)

      const locationsFile = join(scratch, 'locations.json')
      const stdinLocations = join(scratch, 'stdin-locations.json')
      const locationFlags = [...flags, '--include-locations', '--locations-output']
      const located = run('parse', exactInput, ...locationFlags, locationsFile)
      assert.equal(located.status, 0, located.stderr)
      assert.equal(located.stdout, fileBytes.stdout)
      const piped = runWithInput(exactBytes, 'parse', '-', ...locationFlags, stdinLocations)
      assert.equal(piped.status, 0, piped.stderr)
      assert.equal(piped.stdout, located.stdout)
      const sidecar = readFileSync(locationsFile, 'utf8')
      assert.equal(readFileSync(stdinLocations, 'utf8'), sidecar)
      const map = JSON.parse(sidecar)
      const keys = [
        'astDigest',
        'authoredId',
        'end',
        'endColumn',
        'endLine',
        'locations',
        'pointer',
        'schemaVersion',
        'sourceByteLength',
        'sourceDigest',
        'start',
        'startColumn',
        'startLine',
      ]
      assert.equal(sidecar, `${JSON.stringify(map, keys.sort())}\n`)
      const sha256 = (value) => `sha256:${createHash('sha256').update(value).digest('hex')}`
      assert.equal(map.schemaVersion, '1.0.0')
      assert.equal(map.sourceByteLength, exactBytes.length)
      assert.equal(map.sourceDigest, sha256(exactBytes))
      assert.equal(map.astDigest, sha256(located.stdout))
      const pointers = map.locations.map(({ pointer }) => pointer)
      assert.deepEqual(pointers, [...new Set(pointers)].sort())
      const { getV4SourceSpan } = require('@wireweave/core/parser')
      const parsedExact = tryParseV4(exactSource, { languageVersion }).value
      const expectedPage = getV4SourceSpan(parsedExact.modules[0].definitions[0])
      const mappedPage = map.locations.find(({ pointer }) => pointer === '/modules/0/definitions/0')
      const { sourceId: _sourceId, ...span } = expectedPage
      assert.deepEqual(mappedPage, { pointer: '/modules/0/definitions/0', ...span })
      assert.equal(exactSource.slice(mappedPage.start, mappedPage.end).startsWith('page'), true)
      assert.equal(pointers.includes('/modules/0/definitions/0/label'), false)
      assert.equal(sidecar.includes(scratch), false)
      const existingFile = statSync(locationsFile, { bigint: true })
      const retry = run('parse', exactInput, ...locationFlags, locationsFile)
      assert.equal(retry.status, 0, retry.stderr)
      assert.equal(retry.stdout, located.stdout)
      assert.equal(readFileSync(locationsFile, 'utf8'), sidecar)
      const reusedFile = statSync(locationsFile, { bigint: true })
      assert.equal(reusedFile.ino, existingFile.ino)
      assert.equal(reusedFile.mtimeNs, existingFile.mtimeNs)
      const conflictDiagnostics = join(scratch, 'conflict-diagnostics.json')
      const conflict = run(
        'parse',
        v4,
        ...locationFlags,
        locationsFile,
        '--diagnostics',
        conflictDiagnostics,
      )
      assert.equal(conflict.status, 1, conflict.stderr)
      assert.equal(conflict.stdout, '')
      assert.equal(conflict.stderr.includes(scratch), false)
      assert.equal(readFileSync(locationsFile, 'utf8'), sidecar)
      assert.deepEqual(JSON.parse(readFileSync(conflictDiagnostics, 'utf8')), [])
      const existingVersion = join(scratch, 'existing-version.json')
      const previousSidecar = `${JSON.stringify({ ...map, schemaVersion: '2.0.0' })}\n`
      writeFileSync(existingVersion, previousSidecar)
      const versionConflict = run('parse', exactInput, ...locationFlags, existingVersion)
      assert.equal(versionConflict.status, 1, versionConflict.stderr)
      assert.equal(versionConflict.stdout, '')
      assert.equal(readFileSync(existingVersion, 'utf8'), previousSidecar)
      const rejectedLocations = join(scratch, 'rejected-locations.json')
      const rejectedDiagnostics = join(scratch, 'rejected-diagnostics.json')
      const rejectedWithLocations = run(
        'parse',
        invalidV4,
        ...locationFlags,
        rejectedLocations,
        '--diagnostics',
        rejectedDiagnostics,
      )
      assert.equal(rejectedWithLocations.status, 2, rejectedWithLocations.stderr)
      assert.equal(rejectedWithLocations.stdout, '')
      assert.equal(existsSync(rejectedLocations), false)
      assert.equal(JSON.parse(readFileSync(rejectedDiagnostics, 'utf8'))[0].code, 'WW_SYNTAX')
      writeFileSync(join(evidence, 'parse-locations.json'), sidecar)

      const malformedEncoding = Buffer.concat([
        Buffer.from('language "4.0.0"\npage "'),
        Uint8Array.of(0xff),
        Buffer.from('" {}\n'),
      ])
      const corruptFile = join(scratch, 'invalid-encoding.wf')
      writeFileSync(corruptFile, malformedEncoding)
      for (const result of [
        parseV4(corruptFile),
        runWithInput(malformedEncoding, 'parse', '-', ...flags),
      ]) {
        assert.equal(result.status, 2, result.stderr)
        assert.equal(result.stdout, '')
        assert.equal(JSON.parse(result.stderr)[0].code, 'WW_ENCODING')
      }
      assert.deepEqual(readFileSync(corruptFile), malformedEncoding)
      const oversized = join(scratch, 'oversized.wf')
      writeFileSync(oversized, '')
      truncateSync(oversized, 64 * 1024 * 1024 + 1)
      const limited = parseV4(oversized)
      assert.equal(limited.status, 2, limited.stderr)
      assert.equal(limited.stdout, '')
      assert.equal(JSON.parse(limited.stderr)[0].code, 'WW_LIMIT')

      const v4Rejected = parseV4(invalidV4)
      assert.equal(v4Rejected.status, 2, v4Rejected.stderr)
      assert.equal(v4Rejected.stdout, '')
      const invalidDocument = tryParseV4(malformedSource, {
        sourceId: 'invalid-v4.wf',
        languageVersion,
      })
      assert.equal(invalidDocument.ok, false)
      assert.deepEqual(JSON.parse(v4Rejected.stderr), invalidDocument.diagnostics)
      const diagnosticsFile = join(scratch, 'diagnostics.json')
      const redirected = run('parse', invalidV4, ...flags, '--diagnostics', diagnosticsFile)
      assert.equal(redirected.status, 2)
      assert.equal(redirected.stdout, '')
      assert.equal(redirected.stderr, '')
      assert.deepEqual(
        JSON.parse(readFileSync(diagnosticsFile, 'utf8')),
        invalidDocument.diagnostics,
      )
      const successfulDiagnostics = join(scratch, 'successful-diagnostics.json')
      const redirectedSuccess = run('parse', v4, ...flags, '--diagnostics', successfulDiagnostics)
      assert.equal(redirectedSuccess.status, 0, redirectedSuccess.stderr)
      assert.equal(redirectedSuccess.stdout, v4Parsed.stdout)
      assert.deepEqual(JSON.parse(readFileSync(successfulDiagnostics, 'utf8')), [])
      const duplicate = run('parse', v4, ...flags, '--diagnostics', diagnosticsFile)
      assert.equal(duplicate.status, 1)
      assert.equal(duplicate.stdout, '')
      assert.deepEqual(
        JSON.parse(readFileSync(diagnosticsFile, 'utf8')),
        invalidDocument.diagnostics,
      )
      const summary = run('parse', v4, ...flags, '--format', 'summary')
      assert.equal(summary.status, 0)
      assert.equal(summary.stderr, '')
      assert.match(summary.stdout, /Language: 4\.0\.0\nSchema: 1\.0\.0\nModules: 1\n/)
      const unsupported = run('parse', v4, '--language-version', '5.0.0')
      assert.equal(unsupported.status, 4, unsupported.stderr)
      assert.equal(unsupported.stdout, '')
      assert.equal(JSON.parse(unsupported.stderr)[0].code, 'WW_VERSION')
      assert.equal(readFileSync(v4, 'utf8'), fixture.source)
      assert.equal(readFileSync(invalidV4, 'utf8'), malformedSource)
      writeFileSync(join(evidence, 'parsed-v4.json'), v4Parsed.stdout)
      report.checks.push(
        'parse explicit V4 from file and stdin, preserve source bytes, and emit Core AST or structured diagnostics',
      )
    }
    if (feature === 'render' || feature === 'all') {
      const output = join(evidence, 'proof.html')
      const rendered = run('render', input, '--full-document', '-o', output)
      assert.equal(rendered.status, 0, rendered.stderr)
      const html = readFileSync(output, 'utf8')
      assert.match(html, /<!doctype html>/i)
      assert.match(html, /Saved proof/)
      assert.match(html, /<button\b[^>]*>[^]*?Continue/)
      report.checks.push('render complete HTML file containing authored content and button')
    }
    if (feature === 'export' || feature === 'all') {
      const output = join(evidence, 'export.json')
      const exported = run('export-json', input, '-o', output)
      assert.equal(exported.status, 0, exported.stderr)
      const payload = JSON.parse(readFileSync(output, 'utf8'))
      assert.equal(payload.success, true)
      assert.equal(payload.pages.length, 1)
      assert.equal(payload.pages[0].content, 'Harness proof')
      assert.equal(payload.pages[0].children[1].type, 'button')
      assert.equal(payload.pages[0].children[1].content, 'Continue')
      report.checks.push('export JSON file preserving page, text and button content')
    }
    if (feature === 'app' || feature === 'all') {
      const require = createRequire(join(root, 'packages/sdk/package.json'))
      const { parse, printV4Module } = require('@wireweave/core')
      const {
        createAppBundle,
        linkApp,
        compileApp,
        createRuntime,
        extractTransitions,
        reduceEvent,
      } = require('@wireweave/core/app')
      const corpus = JSON.parse(readFileSync(join(root, 'docs/spec/examples.json'), 'utf8'))
      const fixture = corpus.valid.find((item) => item.id === 'minimal-navigation')
      assert.ok(fixture, 'Canonical minimal-navigation fixture is required')
      writeFileSync(join(evidence, 'app.wf'), fixture.source)
      const parsed = parse(fixture.source, { languageVersion: '4.0.0', sourceId: 'app.wf' })
      const moduleOptions = { languageVersion: '4.0.0', sourceId: 'main.wf' }
      const module = parse(fixture.moduleSources.main, moduleOptions)
      const canonicalModule = printV4Module(module)
      const reparsedModule = parse(canonicalModule, moduleOptions)
      const { sourceDigest: _firstDigest, ...originalSemantics } = module.modules[0]
      const { sourceDigest: _secondDigest, ...printedSemantics } = reparsedModule.modules[0]
      assert.deepEqual(printedSemantics, originalSemantics)
      assert.equal(printV4Module(reparsedModule), canonicalModule)
      assert.throws(() => printV4Module(parsed), TypeError)
      report.checks.push('public Core 4 explicit module parse/print round-trip')
      const unwrap = (result) => {
        assert.equal(result.ok, true, JSON.stringify(result.diagnostics))
        return result.value
      }
      const bundle = unwrap(
        createAppBundle([parsed], {
          id: parsed.app.id,
          entry: parsed.app.entry,
          profile: parsed.app.profile,
          states: parsed.states,
          registry: parsed.registry,
          fixtures: parsed.fixtures,
          moduleSources: fixture.moduleSources,
        }),
      )
      const linked = unwrap(linkApp(bundle))
      const artifact = unwrap(compileApp(linked))
      assert.equal(
        artifact.manifest.htmlDigest,
        `sha256:${createHash('sha256').update(artifact.html).digest('hex')}`,
      )
      const inlineRuntime = artifact.html.match(/<script>([^]*?)<\/script><\/body><\/html>$/u)?.[1]
      assert.ok(inlineRuntime, 'A compiled app must contain its bundled runtime')
      assert.deepEqual(report.toolchainVersions.runtime, {
        executionScope: artifact.manifest.executionScope,
        digest: `sha256:${createHash('sha256').update(inlineRuntime).digest('hex')}`,
      })
      assert.equal(report.toolchainVersions.runtime.digest, artifact.runtimeDigest)
      report.checks.push('CLI toolchain report matches the compiled app runtime bytes')
      assert.equal(
        unwrap(compileApp(linked)).html,
        artifact.html,
        'Repeated compilation must preserve bytes',
      )
      const initial = createRuntime(linked)
      assert.deepEqual(initial.route, { namespace: 'main', id: 'home' })
      const transitions = extractTransitions(linked)
      assert.equal(transitions.modelDigest, artifact.modelDigest)
      const transition = (id, target) => {
        const edge = transitions.edges.find((item) => item.source.identity.localId === id)
        assert.ok(edge, `Missing authored route operation: ${id}`)
        assert.deepEqual(edge.target, { kind: 'screen', route: target, history: 'push' })
        return edge.source.identity
      }
      const settings = reduceEvent(initial, {
        kind: 'event',
        source: transition('settingsLink', { namespace: 'main', id: 'settings' }),
        event: 'click',
      })
      assert.deepEqual(settings.route, { namespace: 'main', id: 'settings' })
      const returned = reduceEvent(settings, {
        kind: 'event',
        source: transition('homeLink', { namespace: 'main', id: 'home' }),
        event: 'click',
      })
      assert.deepEqual(returned.route, { namespace: 'main', id: 'home' })
      assert.deepEqual(
        initial.route,
        { namespace: 'main', id: 'home' },
        'Runtime input must not mutate prior state',
      )
      writeFileSync(join(evidence, 'app.html'), artifact.html)
      writeFileSync(
        join(evidence, 'app.json'),
        `${JSON.stringify({ fixture: fixture.id, manifest: artifact.manifest, actions: ['settingsLink:click', 'homeLink:click'], routes: [initial.route, settings.route, returned.route] }, null, 2)}\n`,
      )
      report.checks.push(
        'public Core 4 AppBundle compile/digest, linked transitions and authored runtime Home -> Settings -> Home',
      )
      const multiModule = corpus.valid.find((item) => item.id === 'imported-shell-component')
      assert.ok(multiModule, 'Canonical imported-shell-component fixture is required')
      verifyBundleCli(run, scratch, evidence, multiModule)
      report.checks.push(
        'CLI V4 fragment and AppBundle validation with Core diagnostics, HTML/SVG, missing and changed module rejection, UTF-8 rejection, byte-identical retry and single-source SVG',
      )
    }
    report.ok = true
  } catch (error) {
    report.error = error.message
    process.exitCode = 1
  } finally {
    rmSync(scratch, { recursive: true, force: true })
    report.scratchRemoved = !existsSync(scratch)
    writeFileSync(join(evidence, 'commands.json'), `${JSON.stringify(transcript, null, 2)}\n`)
    writeFileSync(join(evidence, 'result.json'), `${JSON.stringify(report, null, 2)}\n`)
    console.log(JSON.stringify({ ...report, evidence }, null, 2))
  }
}

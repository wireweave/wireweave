import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import {
  getErrors,
  getValidationErrors,
  isValid,
  isValidAst,
  parse,
  tryParseV4,
  validate,
} from '../index'

const options = { languageVersion: '4.0.0', sourceId: 'draft.wf' }
const fragment = { mode: 'fragment' } as const
const example = 'component Meter(value:number) { progress value="$value"\n slot actions; }'
const page = (body: string) => `page "Review" { ${body} }`

describe('public V4 fragment validation', () => {
  it('accepts an empty fragment and anonymous pages without mutating their parsed documents', () => {
    const source = `${example}\n${page('use Meter(value=2) { fill actions { text "Continue" } }')}`
    for (const input of ['', source, 'page "Mobile" viewport="390x844" {}\npage "Desktop" {}']) {
      const document = parse(input, options)
      const before = structuredClone(document)
      expect(validate(document, fragment)).toEqual({ ok: true, value: document, diagnostics: [] })
      expect(isValidAst(document, fragment)).toBe(true)
      expect(getValidationErrors(document, fragment)).toEqual([])
      expect(document).toEqual(before)
      expect(document.app.entry).toBeUndefined()
    }
  })

  it('keeps the authored app entry boundary', () => {
    const missing = tryParseV4(
      'app demo { module main namespace=main { page id=home {} } }',
      options,
    )
    expect(missing.diagnostics[0]?.messageKey).toBe('parse.app-entry-required')
    const appSource = (id: string) =>
      `app demo entry={namespace=main,id=${id}} { module main namespace=main { page id=home {} } }`
    expect(validate(parse(appSource('home'), options), fragment).ok).toBe(true)
    expect(getValidationErrors(parse(appSource('missing'), options), fragment)).toEqual([
      expect.objectContaining({ code: 'WW_ROUTE', sourceId: 'draft.wf' }),
    ])
  })

  it.each([
    [page('use Missing()'), 'WW_REFERENCE'],
    [`${example}\n${page('use Meter(value="wrong")')}`, 'WW_PARAMETER'],
    [`${example}\n${page('use Meter()')}`, 'WW_PARAMETER'],
    [`${example}\n${page('use Meter(value=2) { fill unknown { text "Wrong slot" } }')}`, 'WW_SLOT'],
    ['component Unused() { slot first; slot first; }', 'WW_SLOT'],
    ['component Unused() { title "$missing" }', 'WW_PARAMETER'],
    ['layout Shell { slot named; }', 'WW_SLOT'],
    [
      `${example}\ncomponent Wrapper(forwarded:string) { use Meter(value="$forwarded") }`,
      'WW_PARAMETER',
    ],
    [page('section { text "Hello" p=-1 }'), 'WW_LAYOUT'],
  ])('rejects semantic errors after parsing %s', (source, code) => {
    const document = parse(source, options)
    const result = validate(document, fragment)
    expect(result.ok).toBe(false)
    expect(result.value).toBeNull()
    expect(isValidAst(document, fragment)).toBe(false)
    expect(getValidationErrors(document, fragment)).toEqual(result.diagnostics)
    expect(result.diagnostics).toContainEqual(
      expect.objectContaining({ code, sourceId: 'draft.wf', start: expect.any(Number) }),
    )
  })

  it('resolves explicitly supplied imports and rejects missing or different bytes', () => {
    const shared = 'module shared namespace=common { export component Meter; ' + example + ' }'
    const digest = createHash('sha256').update(shared).digest('hex')
    const source =
      'module main namespace=main { import common from="shared" ' +
      `digest="sha256:${digest}" symbols=[{kind=component,id=Meter}]\n` +
      page('use Meter(value=2) from="common"') +
      ' }'
    const document = parse(source, options)
    const supplies = (value: string) => ({ ...fragment, moduleSources: { shared: value } })
    expect(validate(document, supplies('language "4.0.0"\n' + shared + '\n')).ok).toBe(true)
    expect(getValidationErrors(document, fragment)).toContainEqual(
      expect.objectContaining({
        code: 'WW_IMPORT',
        details: expect.objectContaining({ reason: 'missing-module' }),
      }),
    )
    expect(
      getValidationErrors(document, supplies(shared.replace('progress', 'slider'))),
    ).toContainEqual(
      expect.objectContaining({
        code: 'WW_IMPORT',
        details: expect.objectContaining({ reason: 'digest-mismatch' }),
      }),
    )
    const wrongType = parse(source.replace('value=2', 'value="wrong"'), options)
    expect(getValidationErrors(wrongType, supplies(shared))).toContainEqual(
      expect.objectContaining({
        code: 'WW_PARAMETER',
        sourceId: 'draft.wf',
        related: [expect.objectContaining({ sourceId: 'shared.wf' })],
      }),
    )
  })

  it('exposes structure and semantics through the explicit source queries', () => {
    expect(isValid(page('title "Welcome"'), options)).toBe(true)
    for (const [source, code] of [
      [page('title "Welcome" typo=true'), 'WW_UNKNOWN_ATTRIBUTE'],
      [page('use Missing()'), 'WW_REFERENCE'],
    ]) {
      expect(isValid(source, options)).toBe(false)
      expect(getErrors(source, options)).toEqual([expect.objectContaining({ code })])
    }
  })

  it('checks structural attributes on detached canonical documents', () => {
    const document = structuredClone(parse(page('title "Welcome" level=1'), options))
    const title = document.modules[0].definitions[0].children[0]
    if (!('attributes' in title)) throw new Error('Expected title attributes')
    title.attributes.typo = true
    expect(getValidationErrors(document, fragment)).toEqual([
      expect.objectContaining({
        code: 'WW_SCHEMA',
        path: expect.stringContaining('/attributes/typo'),
      }),
    ])
  })
})

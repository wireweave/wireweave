import { createHash } from 'node:crypto'
import { expect, it } from 'vitest'
import examples from '../../../../docs/spec/examples.json'
import { parseV4 } from '../parser/v4'
import { printV4Document, printV4Module } from './v4-module'

const parse = (source: string) => parseV4(source, { languageVersion: '4.0.0' })

it('retains a bare fragment and does not promote inspection use IDs', () => {
  const source =
    '\ufefflanguage "4.0.0"\r\n// trivia\r\ncomponent Tile {}\r\npage "배송 e\u0301" { use Tile() }'
  const canonical = printV4Document(parse(source))
  expect(canonical).toBe('component Tile {}\npage "배송 e\u0301" {\n  use Tile()\n}\n')
  expect(printV4Document(parse(canonical))).toBe(canonical)
})

it('preserves module references, authored IDs and legacy module-printer output', () => {
  const pin = `sha256:${'a'.repeat(64)}`
  const source = `module main namespace=main { import dep from="external" digest="${pin}" symbols=[{kind=component,id=Tile}] page "Home" id=home { use Tile() from="dep" id=tile } }`
  const document = parse(source)
  const canonical = printV4Document(document)
  expect(canonical).toBe(printV4Module(document))
  expect(parse(canonical).modules[0].imports).toEqual(document.modules[0].imports)
  expect(canonical).toContain('id=tile')
  expect(() => printV4Document(document, { preserveExplicitModuleDigest: true })).toThrow(
    /digest would change/,
  )
  expect(
    printV4Document(parse(`// trivia\n${canonical}`), { preserveExplicitModuleDigest: true }),
  ).toBe(canonical)
})

it.each(examples.valid.filter(({ id }) => id !== 'imported-shell-component'))(
  'round trips the $id application envelope',
  ({ source }) => {
    const original = parse(source)
    const canonical = printV4Document(original)
    const reparsed = parse(canonical)
    expect(canonical).toMatch(/^app /)
    expect(reparsed.app).toEqual(original.app)
    expect(reparsed.registry).toEqual(original.registry)
    expect(reparsed.states).toEqual(original.states)
    expect(reparsed.fixtures).toEqual(original.fixtures)
    expect(printV4Document(reparsed)).toBe(canonical)
  },
)

it('preserves a valid inline pin or refuses an application before stale output is emitted', () => {
  const dependency =
    'module dep namespace=dep {\n    export component Tile;\n    component Tile {}\n  }'
  const app = (declaration: string) => {
    const digest = createHash('sha256').update(declaration).digest('hex')
    return `app demo entry={namespace=main,id=home} {\n  ${declaration}\n  module main namespace=main { import dep from="dep" digest="sha256:${digest}" symbols=[{kind=component,id=Tile}] page "Home" id=home { use Tile() from="dep" id=tile } }\n}`
  }
  const canonical = printV4Document(parse(app(dependency)))
  expect(printV4Document(parse(canonical))).toBe(canonical)
  const [dep, main] = parse(canonical).modules
  expect(main.imports[0].digest).toBe(dep.sourceDigest)
  expect(() => printV4Document(parse(app(dependency.replace('Tile {}', 'Tile { }'))))).toThrow(
    /mismatched import digest/,
  )
  expect(() => printV4Document(parse(app(dependency).replace('Tile {}', 'Tile { }')))).toThrow(
    /mismatched import digest/,
  )
})

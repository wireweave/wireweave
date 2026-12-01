import { createHash } from 'node:crypto'
import { getV4SourceSpan, type ParsedDocument } from '@wireweave/core/parser'

function digest(bytes: string | Buffer): string {
  return `sha256:${createHash('sha256').update(bytes).digest('hex')}`
}

export function serializeParseLocations(
  document: ParsedDocument,
  source: Buffer,
  ast: string,
): Buffer {
  const locations: {
    pointer: string
    start: number
    end: number
    startLine: number
    startColumn: number
    endLine: number
    endColumn: number
    authoredId?: boolean
  }[] = []

  function visit(value: unknown, pointer: string): void {
    if (typeof value !== 'object' || value === null) return
    const span = getV4SourceSpan(value)
    if (span !== undefined) {
      // The closed record's ASCII keys are in JCS order. All scalars are from Core.
      locations.push({
        ...(span.authoredId === undefined ? {} : { authoredId: span.authoredId }),
        end: span.end,
        endColumn: span.endColumn,
        endLine: span.endLine,
        pointer,
        start: span.start,
        startColumn: span.startColumn,
        startLine: span.startLine,
      })
    }
    for (const [key, child] of Object.entries(value)) {
      visit(child, `${pointer}/${key.replaceAll('~', '~0').replaceAll('/', '~1')}`)
    }
  }

  visit(document, '')
  locations.sort((a, b) => (a.pointer < b.pointer ? -1 : a.pointer > b.pointer ? 1 : 0))
  return Buffer.from(
    JSON.stringify({
      astDigest: digest(ast),
      locations,
      schemaVersion: '1.0.0',
      sourceByteLength: source.byteLength,
      sourceDigest: digest(source),
    }) + '\n',
  )
}

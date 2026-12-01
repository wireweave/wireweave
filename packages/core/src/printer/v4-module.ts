import {
  getV4SourceSpan,
  hasV4ApplicationEnvelope,
  isExplicitV4ModuleDocument,
  requiresV4PrimitiveBlock,
  tryParseV4,
} from '../parser/v4'
import { jcs } from '../parser/v4-json'
import type {
  CanonicalModule,
  CanonicalNode,
  CanonicalPrimitive,
  JsonObject,
  JsonValue,
  ParsedDocument,
} from '../parser/v4-types'

function valueText(value: JsonValue): string {
  if (Array.isArray(value)) return `[${value.map(valueText).join(', ')}]`
  if (value !== null && typeof value === 'object') {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}=${valueText(value[key])}`)
      .join(', ')}}`
  }
  return JSON.stringify(value)
}

function attributesText(attributes: JsonObject): string {
  return Object.keys(attributes)
    .sort()
    .map((key) => ` ${key}=${valueText(attributes[key])}`)
    .join('')
}

function block(head: string, children: string[]): string {
  if (!children.length) return head + ' {}'
  return `${head} {\n${children.map((child) => child.replace(/^/gm, '  ')).join('\n')}\n}`
}

const itemSpelling: Partial<Record<CanonicalPrimitive['kind'], string>> = {
  'list-item': 'item',
  'nav-item': 'item',
  'nav-group': 'group',
  'dropdown-item': 'item',
  'annotation-item': 'item',
}

function breadcrumbItem(node: CanonicalNode): JsonObject {
  if (node.kind !== 'nav-item' || node.label === undefined || node.children.length) {
    throw new TypeError('Invalid V4 breadcrumb item')
  }
  return {
    label: node.label,
    ...(node.id === undefined ? {} : { id: node.id }),
    ...node.attributes,
  }
}

function nodeText(node: CanonicalNode, allowInspectionUses: boolean): string {
  const childrenText = (children: CanonicalNode[]) =>
    children.map((child) => nodeText(child, allowInspectionUses))
  switch (node.kind) {
    case 'layout':
    case 'component': {
      const parameters = node.parameters
        .map(({ id, type, default: fallback }) =>
          fallback === undefined ? `${id}:${type}` : `${id}:${type}=${valueText(fallback)}`,
        )
        .join(', ')
      const signature = `${node.kind} ${node.id}${parameters ? `(${parameters})` : ''}`
      return block(signature + attributesText(node.attributes), childrenText(node.children))
    }
    case 'slot':
      return node.name === undefined ? 'slot;' : `slot ${node.name};`
    case 'repeat':
      return block(
        `repeat ${node.count}${node.id === undefined ? '' : ` id=${node.id}`}`,
        childrenText(node.children),
      )
    case 'use': {
      const authored = getV4SourceSpan(node)?.authoredId === true
      if (!authored && !allowInspectionUses) {
        throw new TypeError('V4 module printing requires explicit use IDs')
      }
      const args = Object.keys(node.inputs)
        .sort()
        .map((key) => {
          const input = node.inputs[key]
          return `${key}=${valueText('literal' in input ? input.literal : `$${input.param}`)}`
        })
        .join(', ')
      const namespace = node.namespace === undefined ? '' : ` from=${valueText(node.namespace)}`
      const head = `use ${node.name}(${args})${namespace}${authored ? ` id=${node.id}` : ''}`
      return node.fills.length
        ? block(
            head,
            node.fills.map((fill) => block(`fill ${fill.name}`, childrenText(fill.children))),
          )
        : head
    }
    default:
      return primitiveText(node, childrenText)
  }
}

function primitiveText(
  node: CanonicalPrimitive,
  childrenText: (children: CanonicalNode[]) => string[],
): string {
  const attrs = { ...node.attributes, ...(node.id === undefined ? {} : { id: node.id }) }
  const spelling = itemSpelling[node.kind] ?? node.kind
  const number = node.number === undefined ? '' : ` ${node.number}`
  const label = node.label === undefined ? '' : ` ${valueText(node.label)}`
  const head = spelling + number + label
  if (node.kind === 'breadcrumb') {
    return `${head} ${valueText(node.children.map(breadcrumbItem))}${attributesText(attrs)}`
  }
  const declaration = head + attributesText(attrs)
  if (node.kind === 'table' && node.items?.length) {
    return block(
      declaration,
      node.items.map((row) => `row ${valueText(row)}`),
    )
  }
  return node.children.length || requiresV4PrimitiveBlock(node.kind) || node.kind === 'annotations'
    ? block(declaration, childrenText(node.children))
    : declaration
}

function moduleText(module: CanonicalModule, allowInspectionUses: boolean): string {
  const imports = module.imports.map(
    ({ namespace, moduleId, digest, symbols }) =>
      `import ${namespace} from=${valueText(moduleId)} digest=${valueText(digest)} symbols=${valueText(
        symbols.map(({ kind, id }) => ({ kind, id })),
      )}`,
  )
  const exports = module.exports.map(({ kind, id }) => `export ${kind} ${id};`)
  return block(`module ${module.id} namespace=${module.namespace}`, [
    ...imports,
    ...exports,
    ...module.definitions.map((definition) => nodeText(definition, allowInspectionUses)),
  ])
}

function semanticNode(node: CanonicalNode): unknown {
  if (node.kind === 'slot') return node
  if (node.kind !== 'use') return { ...node, children: node.children.map(semanticNode) }
  const { id, fills, ...use } = node
  // Inspection IDs are generated from source offsets. Authored IDs and refs
  // remain in the equality check, regardless of their spelling.
  return {
    ...use,
    ...(getV4SourceSpan(node)?.authoredId === false ? {} : { id }),
    fills: fills.map((fill) => ({ ...fill, children: fill.children.map(semanticNode) })),
  }
}

function semantics(document: ParsedDocument): string {
  return jcs({
    ...document,
    modules: document.modules.map(({ sourceDigest: _digest, ...module }) => ({
      ...module,
      definitions: module.definitions.map(semanticNode),
    })),
  })
}

function verifyPrint(document: ParsedDocument, source: string): ParsedDocument {
  const result = tryParseV4(source, { languageVersion: '4.0.0' })
  if (!result.ok || semantics(result.value) !== semantics(document)) {
    throw new TypeError('V4 document cannot be printed without changing its meaning')
  }
  return result.value
}

/** Print Core-parsed V4 source in its original bare, module, or application form. */
export function printV4Document(
  document: ParsedDocument,
  { preserveExplicitModuleDigest = false }: { preserveExplicitModuleDigest?: boolean } = {},
): string {
  if (!document || !getV4SourceSpan(document)) {
    throw new TypeError('Expected a V4 document parsed by Core')
  }
  const isApp = hasV4ApplicationEnvelope(document)
  let text: string
  if (isApp) {
    const { id, entry, profile } = document.app
    if (!entry) throw new TypeError('Expected an explicit V4 application entry')
    const { fixtures, registry, states } = document
    text = block(
      `app ${id}${attributesText({ entry, profile, fixtures, registry, states })}`,
      document.modules.map((module) => moduleText(module, true)),
    )
  } else if (isExplicitV4ModuleDocument(document)) {
    text = moduleText(document.modules[0], true)
  } else {
    text = document.modules[0].definitions
      .map((definition) => nodeText(definition, true))
      .join('\n')
  }
  const source = text + '\n'
  const reparsed = verifyPrint(document, source)
  if (
    preserveExplicitModuleDigest &&
    isExplicitV4ModuleDocument(document) &&
    document.modules[0].sourceDigest !== reparsed.modules[0].sourceDigest
  ) {
    throw new TypeError(
      'Cannot write this V4 module in place because its declaration digest would change; other files may pin it',
    )
  }
  if (isApp) {
    const originalDigests = new Map(
      document.modules.map((module) => [module.id, module.sourceDigest]),
    )
    const digests = new Map(reparsed.modules.map((module) => [module.id, module.sourceDigest]))
    for (const module of reparsed.modules) {
      for (const imported of module.imports) {
        const digest = digests.get(imported.moduleId)
        if (
          digest !== undefined &&
          (imported.digest !== digest || imported.digest !== originalDigests.get(imported.moduleId))
        ) {
          throw new TypeError(
            `Cannot format V4 application with a mismatched import digest for '${imported.moduleId}'`,
          )
        }
      }
    }
  }
  return source
}

/** Print one explicit module parsed by Core V4, without application metadata or I/O. */
export function printV4Module(document: ParsedDocument): string {
  const module = document?.modules?.[0]
  if (!module || document.modules.length !== 1 || !isExplicitV4ModuleDocument(document)) {
    throw new TypeError('Expected one explicit V4 module parsed by Core')
  }
  const source = moduleText(module, false) + '\n'
  verifyPrint(document, source)
  return source
}

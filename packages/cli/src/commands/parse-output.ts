import { constants, promises as fs, type BigIntStats } from 'node:fs'
import { basename, dirname, join, sep } from 'node:path'

type FileIdentity = { path: string; stat?: BigIntStats }
type Destination = { path: string; root: BigIntStats }

function sameFile(a: BigIntStats, b: BigIntStats): boolean {
  return a.dev === b.dev && a.ino === b.ino
}

async function statDestination(path: string): Promise<BigIntStats | undefined> {
  const stat = await fs.lstat(path, { bigint: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== 'ENOENT') throw error
    return undefined
  })
  if (stat && !stat.isFile()) throw new Error('output destination must be a regular file')
  return stat
}

async function selectDestination(file: string): Promise<Destination> {
  if (file.endsWith('/') || file.endsWith(sep)) throw new Error('output path must name a file')
  // The explicitly selected parent defines the output root for this path.
  const root = await fs.realpath(dirname(file))
  const path = join(root, basename(file))
  if (dirname(path) !== root)
    throw new Error('output path must name a file in its selected directory')
  const stats = await fs.lstat(root, { bigint: true })
  if (!stats.isDirectory()) throw new Error('output root must be a directory')
  return { path, root: stats }
}

async function checkDestination(destination: Destination): Promise<FileIdentity> {
  const parent = dirname(destination.path)
  const root = await fs.lstat(parent, { bigint: true })
  if (
    !root.isDirectory() ||
    !sameFile(root, destination.root) ||
    (await fs.realpath(parent)) !== parent
  ) {
    throw new Error('selected output root changed')
  }
  return { path: destination.path, stat: await statDestination(destination.path) }
}

export async function admitParseOutputs(
  source: FileIdentity | undefined,
  locationsOutput: string,
  diagnostics?: string,
) {
  const locations = await selectDestination(locationsOutput)
  const diagnostic = diagnostics === undefined ? undefined : await selectDestination(diagnostics)
  const verify = async () => {
    const outputs = await Promise.all(
      [locations, ...(diagnostic ? [diagnostic] : [])].map(checkDestination),
    )
    const distinct = source ? [source] : []
    for (const output of outputs) {
      if (
        distinct.some(
          (item) =>
            item.path === output.path ||
            (item.stat && output.stat && sameFile(item.stat, output.stat)),
        )
      ) {
        throw new Error('input and output files must be distinct')
      }
      distinct.push(output)
    }
  }
  await verify()
  return { locations: locations.path, diagnostics: diagnostic?.path, verify }
}

export async function writeNewParseOutput(
  target: string,
  data: Buffer,
  verify?: () => Promise<void>,
): Promise<void> {
  await verify?.()
  const staging = await fs.mkdtemp(join(dirname(target), '.wireweave-'))
  try {
    const staged = join(staging, 'output.json')
    await fs.writeFile(staged, data, { mode: 0o600 })
    if (!(await fs.readFile(staged)).equals(data)) throw new Error('staged output changed')
    await verify?.()
    await fs.link(staged, target)
  } finally {
    await fs.rm(staging, { recursive: true, force: true })
  }
}

export async function commitParseLocations(
  target: string,
  data: Buffer,
  verify: () => Promise<void>,
): Promise<boolean> {
  await verify()
  if ((await statDestination(target)) === undefined) {
    try {
      await writeNewParseOutput(target, data, verify)
      return true
    } catch (error) {
      if (!(error instanceof Error && 'code' in error && error.code === 'EEXIST')) throw error
    }
  }
  await verify()
  const existing = await statDestination(target)
  if (existing?.size !== BigInt(data.length)) return false
  const handle = await fs.open(
    target,
    constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0),
  )
  try {
    const before = await handle.stat({ bigint: true })
    if (!before.isFile() || !sameFile(before, existing)) return false
    let offset = 0
    for await (const chunk of handle.createReadStream({ autoClose: false })) {
      if (!Buffer.isBuffer(chunk) || !chunk.equals(data.subarray(offset, offset + chunk.length))) {
        return false
      }
      offset += chunk.length
    }
    const after = await handle.stat({ bigint: true })
    await verify()
    const current = await statDestination(target)
    return (
      offset === data.length &&
      current !== undefined &&
      sameFile(before, current) &&
      before.mtimeNs === after.mtimeNs &&
      before.ctimeNs === after.ctimeNs &&
      after.mtimeNs === current.mtimeNs &&
      after.ctimeNs === current.ctimeNs
    )
  } finally {
    await handle.close()
  }
}

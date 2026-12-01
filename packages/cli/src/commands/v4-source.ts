import type { Readable } from 'node:stream'

// Core applies the same whole-source limit before V4 tokenization.
export const V4_SOURCE_BYTE_LIMIT = 64 * 1024 * 1024

export async function readV4Bytes(
  input: Readable,
  limit = V4_SOURCE_BYTE_LIMIT,
): Promise<Buffer | null> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of input) {
    if (!Buffer.isBuffer(chunk)) throw new TypeError('V4 input stream must supply raw bytes')
    size += chunk.byteLength
    if (size > limit) return null
    chunks.push(chunk)
  }
  return Buffer.concat(chunks, size)
}

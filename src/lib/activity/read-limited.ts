export async function readLimited(input: Request | Response, limit: number) {
  if (!input.body || Number(input.headers.get("content-length")) > limit) {
    await input.body?.cancel()
    return null
  }
  const reader = input.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { value, done } = await reader.read()
    if (done) return Buffer.concat(chunks, size)
    size += value.byteLength
    if (size > limit) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
}

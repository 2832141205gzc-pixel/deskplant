export interface FileMetadata {
  size: number
  sha256: string
}

const partSize = 1024 * 1024
const concurrentRequests = 8

async function readPart(
  url: URL, start: number, end: number, size: number, signal: AbortSignal,
): Promise<ArrayBuffer> {
  for (let attempt = 0; ; attempt++) {
    signal.throwIfAborted()
    try {
      const response = await fetch(url, {
        headers: { Range: `bytes=${start}-${end}` },
        signal: AbortSignal.any([signal, AbortSignal.timeout(55000)]),
      })
      if (response.status !== 206 || response.headers.get('Content-Range') !== `bytes ${start}-${end}/${size}`) {
        await response.body?.cancel()
        throw new Error('The server did not return the requested byte range')
      }
      const bytes = await response.arrayBuffer()
      if (bytes.byteLength !== end - start + 1) throw new Error('Incomplete byte range')
      return bytes
    } catch (error) {
      if (signal.aborted || attempt >= 1) throw error
    }
  }
}

export async function downloadFile(
  href: string, file: FileMetadata, controller: AbortController, onProgress: (loaded: number) => void,
): Promise<ArrayBuffer> {
  const url = new URL(href, window.location.href)
  url.searchParams.set('build', file.sha256.slice(0, 16))
  const { signal } = controller
  const output = new Uint8Array(file.size)
  let nextStart = 0
  let loaded = 0

  async function readParts() {
    while (nextStart < file.size) {
      const start = nextStart
      const end = Math.min(start + partSize, file.size) - 1
      nextStart = end + 1
      const bytes = await readPart(url, start, end, file.size, signal)
      signal.throwIfAborted()
      output.set(new Uint8Array(bytes), start)
      loaded += bytes.byteLength
      onProgress(loaded)
    }
  }

  try {
    const workerCount = Math.min(concurrentRequests, Math.ceil(file.size / partSize))
    await Promise.all(Array.from({ length: workerCount }, () => readParts()))
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', output))
    signal.throwIfAborted()
    const checksum = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('')
    if (checksum !== file.sha256) throw new Error('File checksum mismatch')
    return output.buffer
  } catch (error) {
    controller.abort()
    throw error
  }
}

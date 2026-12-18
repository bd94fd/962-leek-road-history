/**
 * Shared streaming HTTP response readers with strict byte caps (CWE-400).
 *
 * Rejects oversized responses early via Content-Length and incrementally
 * cancels ReadableStream bodies the moment cumulative bytes exceed maxBytes.
 */

/**
 * Reads an HTTP Response body into a Buffer while enforcing a hard `maxBytes` cap.
 *
 * @param {Response} res
 * @param {number} maxBytes
 * @returns {Promise<Buffer>}
 */
export async function readBoundedResponseBuffer(res, maxBytes) {
  if (!Number.isInteger(maxBytes) || maxBytes <= 0) {
    throw new RangeError(`Invalid maxBytes "${maxBytes}": expected a positive integer`);
  }

  const contentLengthHeader = res.headers?.get?.('content-length');
  if (
    contentLengthHeader !== null &&
    contentLengthHeader !== undefined &&
    contentLengthHeader !== ''
  ) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
      if (res.body && typeof res.body.cancel === 'function') {
        await res.body.cancel().catch(() => {});
      }
      throw new Error(
        `Response Content-Length (${declaredBytes} bytes) exceeds maximum allowed (${maxBytes} bytes)`
      );
    }
  }

  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const chunks = [];
    let totalBytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = Buffer.from(value);
        totalBytes += chunk.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new Error(
            `Downloaded payload (${totalBytes} bytes) exceeds maximum allowed (${maxBytes} bytes)`
          );
        }
        chunks.push(chunk);
      }
    } finally {
      reader.releaseLock();
    }
    return Buffer.concat(chunks, totalBytes);
  }

  const rawBuffer = Buffer.from(await res.arrayBuffer());
  if (rawBuffer.byteLength > maxBytes) {
    throw new Error(
      `Downloaded payload (${rawBuffer.byteLength} bytes) exceeds maximum allowed (${maxBytes} bytes)`
    );
  }
  return rawBuffer;
}

/**
 * Reads an HTTP Response body as UTF-8 text while enforcing a hard `maxBytes` cap.
 *
 * @param {Response} res
 * @param {number} maxBytes
 * @returns {Promise<string>}
 */
export async function readBoundedResponseText(res, maxBytes) {
  const buffer = await readBoundedResponseBuffer(res, maxBytes);
  return buffer.toString('utf8');
}

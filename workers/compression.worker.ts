interface CompressionMessage {
  id: string;
  type: 'compress' | 'decompress';
  payload: {
    data: ArrayBuffer;
  };
}

async function compress(data: ArrayBuffer): Promise<ArrayBuffer> {
  const stream = new Blob([data]).stream();
  const compressedStream = stream.pipeThrough(new CompressionStream('gzip'));

  const reader = compressedStream.getReader();
  const chunks: Uint8Array[] = [];
  let totalLength = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    totalLength += value.length;
  }

  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }

  return result.buffer;
}

async function decompress(data: ArrayBuffer): Promise<ArrayBuffer> {
  const stream = new Blob([data]).stream();
  const decompressedStream = stream.pipeThrough(new DecompressionStream('gzip'));

  const reader = decompressedStream.getReader();
  const chunks: Uint8Array[] = [];
  let totalLength = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    totalLength += value.length;
  }

  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }

  return result.buffer;
}

self.onmessage = async (event: MessageEvent<CompressionMessage>) => {
  const { id, type, payload } = event.data;

  try {
    let result: ArrayBuffer;

    switch (type) {
      case 'compress':
        result = await compress(payload.data);
        break;

      case 'decompress':
        result = await decompress(payload.data);
        break;

      default:
        throw new Error(`Unknown message type: ${type}`);
    }

    (self as unknown as Worker).postMessage({ id, type, result, error: null }, [result]);
  } catch (error) {
    self.postMessage({
      id,
      type,
      result: null,
      error: error instanceof Error ? error.message : String(error),
    });
  }
};

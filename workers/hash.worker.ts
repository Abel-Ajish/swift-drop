interface HashMessage {
  id: string;
  type: 'hashFile' | 'hashChunk';
  payload: any;
}

interface HashFilePayload {
  file: File;
  chunkSize?: number;
}

interface HashChunkPayload {
  data: ArrayBuffer;
}

async function hashData(data: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = new Uint8Array(hashBuffer);
  return Array.from(hashArray)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hashFile(file: File, chunkSize: number = 1024 * 1024): Promise<{ hash: string; chunks: string[] }> {
  const totalChunks = Math.ceil(file.size / chunkSize);
  const chunks: string[] = [];
  const hasher = await crypto.subtle.digest('SHA-256', new ArrayBuffer(0));

  const fileReader = file.stream().getReader();
  let buffer = new Uint8Array(0);
  let chunkIndex = 0;

  while (true) {
    const { done, value } = await fileReader.read();
    if (done && buffer.length === 0) break;

    if (value) {
      const newBuffer = new Uint8Array(buffer.length + value.length);
      newBuffer.set(buffer, 0);
      newBuffer.set(value, buffer.length);
      buffer = newBuffer;
    }

    while (buffer.length >= chunkSize && chunkIndex < totalChunks - 1) {
      const chunkData = buffer.slice(0, chunkSize);
      buffer = buffer.slice(chunkSize);
      const chunkHash = await hashData(chunkData.buffer);
      chunks.push(chunkHash);
      chunkIndex++;

      self.postMessage({
        id: '',
        type: 'hashFile-progress',
        result: { progress: chunkIndex / totalChunks, chunkIndex },
        error: null,
      });
    }

    if (done) break;
  }

  if (buffer.length > 0) {
    const chunkHash = await hashData(buffer.buffer);
    chunks.push(chunkHash);
  }

  const combinedHashes = chunks.join('');
  const combinedData = new TextEncoder().encode(combinedHashes);
  const fileHash = await hashData(combinedData.buffer);

  return { hash: fileHash, chunks };
}

async function hashChunk(data: ArrayBuffer): Promise<string> {
  return hashData(data);
}

self.onmessage = async (event: MessageEvent<HashMessage>) => {
  const { id, type, payload } = event.data;

  try {
    let result: any;

    switch (type) {
      case 'hashFile': {
        const { file, chunkSize } = payload as HashFilePayload;
        result = await hashFile(file, chunkSize);
        break;
      }

      case 'hashChunk': {
        const { data } = payload as HashChunkPayload;
        result = await hashChunk(data);
        break;
      }

      default:
        throw new Error(`Unknown message type: ${type}`);
    }

    self.postMessage({ id, type, result, error: null });
  } catch (error) {
    self.postMessage({
      id,
      type,
      result: null,
      error: error instanceof Error ? error.message : String(error),
    });
  }
};

interface TransferMessage {
  id: string;
  type: 'assembleFile' | 'verifyChunks' | 'calculateProgress';
  payload: any;
}

interface AssembleFilePayload {
  chunks: ArrayBuffer[];
  fileName: string;
  mimeType: string;
}

interface VerifyChunksPayload {
  chunks: ArrayBuffer[];
  expectedHashes: string[];
}

interface CalculateProgressPayload {
  receivedChunks: number;
  totalChunks: number;
  transferredBytes: number;
  totalBytes: number;
}

interface ChunkData {
  index: number;
  data: ArrayBuffer;
}

async function assembleFile(chunks: ArrayBuffer[], fileName: string, mimeType: string): Promise<Blob> {
  const totalSize = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const assembled = new Uint8Array(totalSize);
  let offset = 0;

  for (const chunk of chunks) {
    assembled.set(new Uint8Array(chunk), offset);
    offset += chunk.byteLength;
  }

  return new Blob([assembled], { type: mimeType });
}

async function verifyChunks(chunks: ArrayBuffer[], expectedHashes: string[]): Promise<{ valid: boolean; invalidChunks: number[] }> {
  const invalidChunks: number[] = [];

  for (let i = 0; i < chunks.length; i++) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', chunks[i]);
    const hashArray = new Uint8Array(hashBuffer);
    const hashHex = Array.from(hashArray)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');

    if (i < expectedHashes.length && hashHex !== expectedHashes[i]) {
      invalidChunks.push(i);
    }
  }

  return {
    valid: invalidChunks.length === 0,
    invalidChunks,
  };
}

function calculateProgress(
  receivedChunks: number,
  totalChunks: number,
  transferredBytes: number,
  totalBytes: number
): TransferProgress {
  const chunkProgress = totalChunks > 0 ? receivedChunks / totalChunks : 0;
  const byteProgress = totalBytes > 0 ? transferredBytes / totalBytes : 0;
  const overallProgress = (chunkProgress + byteProgress) / 2;

  return {
    receivedChunks,
    totalChunks,
    transferredBytes,
    totalBytes,
    chunkProgress: Math.min(1, Math.max(0, chunkProgress)),
    byteProgress: Math.min(1, Math.max(0, byteProgress)),
    overallProgress: Math.min(1, Math.max(0, overallProgress)),
    percentage: Math.round(overallProgress * 100),
    isComplete: receivedChunks === totalChunks && totalChunks > 0,
  };
}

interface TransferProgress {
  receivedChunks: number;
  totalChunks: number;
  transferredBytes: number;
  totalBytes: number;
  chunkProgress: number;
  byteProgress: number;
  overallProgress: number;
  percentage: number;
  isComplete: boolean;
}

class ChunkAssembler {
  private chunks: Map<number, ArrayBuffer> = new Map();
  private totalChunks: number;
  private receivedBytes: number = 0;

  constructor(totalChunks: number) {
    this.totalChunks = totalChunks;
  }

  addChunk(index: number, data: ArrayBuffer): boolean {
    if (this.chunks.has(index)) {
      return false;
    }

    this.chunks.set(index, data);
    this.receivedBytes += data.byteLength;

    return this.chunks.size === this.totalChunks;
  }

  isComplete(): boolean {
    return this.chunks.size === this.totalChunks;
  }

  getProgress(): TransferProgress {
    return calculateProgress(
      this.chunks.size,
      this.totalChunks,
      this.receivedBytes,
      this.getTotalExpectedBytes()
    );
  }

  private getTotalExpectedBytes(): number {
    let total = 0;
    for (const data of this.chunks.values()) {
      total += data.byteLength;
    }
    return total;
  }

  assemble(): ArrayBuffer {
    const sortedIndices = Array.from(this.chunks.keys()).sort((a, b) => a - b);
    const totalSize = sortedIndices.reduce((sum, idx) => sum + this.chunks.get(idx)!.byteLength, 0);
    const result = new Uint8Array(totalSize);
    let offset = 0;

    for (const idx of sortedIndices) {
      const chunk = this.chunks.get(idx)!;
      result.set(new Uint8Array(chunk), offset);
      offset += chunk.byteLength;
    }

    return result.buffer;
  }

  getMissingChunks(): number[] {
    const missing: number[] = [];
    for (let i = 0; i < this.totalChunks; i++) {
      if (!this.chunks.has(i)) {
        missing.push(i);
      }
    }
    return missing;
  }

  clear(): void {
    this.chunks.clear();
    this.receivedBytes = 0;
  }
}

const assemblers: Map<string, ChunkAssembler> = new Map();

self.onmessage = async (event: MessageEvent<TransferMessage>) => {
  const { id, type, payload } = event.data;

  try {
    let result: any;

    switch (type) {
      case 'assembleFile': {
        const { chunks, fileName, mimeType } = payload as AssembleFilePayload;
        result = await assembleFile(chunks, fileName, mimeType);
        break;
      }

      case 'verifyChunks': {
        const { chunks, expectedHashes } = payload as VerifyChunksPayload;
        result = await verifyChunks(chunks, expectedHashes);
        break;
      }

      case 'calculateProgress': {
        const { receivedChunks, totalChunks, transferredBytes, totalBytes } = payload as CalculateProgressPayload;
        result = calculateProgress(receivedChunks, totalChunks, transferredBytes, totalBytes);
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

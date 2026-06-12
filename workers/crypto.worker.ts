interface CryptoMessage {
  id: string;
  type: 'encrypt' | 'decrypt' | 'hash' | 'importKey' | 'exportKey';
  payload: any;
}

interface EncryptPayload {
  data: ArrayBuffer;
  key: CryptoKey;
  iv: ArrayBuffer;
}

interface DecryptPayload {
  data: ArrayBuffer;
  key: CryptoKey;
  iv: ArrayBuffer;
}

interface HashPayload {
  data: ArrayBuffer;
}

interface ImportKeyPayload {
  keyData: ArrayBuffer;
  algorithm: string;
  usages: KeyUsage[];
}

interface ExportKeyPayload {
  key: CryptoKey;
}

self.onmessage = async (event: MessageEvent<CryptoMessage>) => {
  const { id, type, payload } = event.data;

  try {
    let result: any;

    switch (type) {
      case 'encrypt': {
        const { data, key, iv } = payload as EncryptPayload;
        const encrypted = await crypto.subtle.encrypt(
          { name: 'AES-GCM', iv: new Uint8Array(iv) },
          key,
          data
        );
        result = encrypted;
        break;
      }

      case 'decrypt': {
        const { data, key, iv } = payload as DecryptPayload;
        const decrypted = await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: new Uint8Array(iv) },
          key,
          data
        );
        result = decrypted;
        break;
      }

      case 'hash': {
        const { data } = payload as HashPayload;
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = new Uint8Array(hashBuffer);
        const hashHex = Array.from(hashArray)
          .map(b => b.toString(16).padStart(2, '0'))
          .join('');
        result = { hash: hashHex, buffer: hashBuffer };
        break;
      }

      case 'importKey': {
        const { keyData, algorithm, usages } = payload as ImportKeyPayload;
        const key = await crypto.subtle.importKey(
          'raw',
          keyData,
          { name: algorithm },
          false,
          usages
        );
        result = key;
        break;
      }

      case 'exportKey': {
        const { key } = payload as ExportKeyPayload;
        const exportedKey = await crypto.subtle.exportKey('raw', key);
        result = exportedKey;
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

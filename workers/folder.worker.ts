interface FolderMessage {
  id: string;
  type: 'scanFolder';
  payload: {
    entries: FileEntry[];
    basePath?: string;
  };
}

interface FileEntry {
  relativePath: string;
  name: string;
  size: number;
  type: 'file' | 'directory';
  lastModified: number;
  webkitRelativePath: string;
}

async function scanFolder(entries: FileEntry[], basePath: string = ''): Promise<FileEntry[]> {
  const result: FileEntry[] = [];

  for (const entry of entries) {
    if (entry.type === 'directory') {
      result.push({
        ...entry,
        relativePath: basePath ? `${basePath}/${entry.name}` : entry.name,
      });
    } else {
      result.push({
        ...entry,
        relativePath: basePath ? `${basePath}/${entry.name}` : entry.name,
      });
    }
  }

  return result;
}

function buildFileEntriesFromDataTransfer(dataTransfer: DataTransfer): FileEntry[] {
  const entries: FileEntry[] = [];

  if (dataTransfer.items) {
    const items = Array.from(dataTransfer.items);
    for (const item of items) {
      if (item.kind === 'file') {
        const entry = item.webkitGetAsEntry?.();
        if (entry) {
          processEntrySync(entry, entries, '');
        }
      }
    }
  } else {
    const files = Array.from(dataTransfer.files);
    for (const file of files) {
      entries.push({
        relativePath: file.webkitRelativePath || file.name,
        name: file.name,
        size: file.size,
        type: 'file',
        lastModified: file.lastModified,
        webkitRelativePath: file.webkitRelativePath || file.name,
      });
    }
  }

  return entries;
}

function processEntrySync(entry: FileSystemEntry, entries: FileEntry[], basePath: string): void {
  if (entry.isFile) {
    const fileEntry = entry as FileSystemFileEntry;
    const relativePath = basePath ? `${basePath}/${entry.name}` : entry.name;
    entries.push({
      relativePath,
      name: entry.name,
      size: 0,
      type: 'file',
      lastModified: 0,
      webkitRelativePath: relativePath,
    });
  } else if (entry.isDirectory) {
    const dirEntry = entry as FileSystemDirectoryEntry;
    const relativePath = basePath ? `${basePath}/${entry.name}` : entry.name;
    entries.push({
      relativePath,
      name: entry.name,
      size: 0,
      type: 'directory',
      lastModified: 0,
      webkitRelativePath: relativePath,
    });
    readDirectorySync(dirEntry, entries, relativePath);
  }
}

function readDirectorySync(dirEntry: FileSystemDirectoryEntry, entries: FileEntry[], basePath: string): void {
  const reader = dirEntry.createReader();

  const readAllEntries = (callback: (allEntries: FileSystemEntry[]) => void): void => {
    const allEntries: FileSystemEntry[] = [];
    const readBatch = (): void => {
      reader.readEntries(
        (batch) => {
          if (batch.length === 0) {
            callback(allEntries);
          } else {
            allEntries.push(...Array.from(batch));
            readBatch();
          }
        },
        (error) => {
          console.error('Error reading directory:', error);
          callback(allEntries);
        }
      );
    };
    readBatch();
  };

  readAllEntries((allEntries) => {
    for (const childEntry of allEntries) {
      processEntrySync(childEntry, entries, basePath);
    }
  });
}

function scanEntriesRecursive(
  dirHandle: FileSystemDirectoryHandle,
  basePath: string
): Promise<FileEntry[]> {
  const results: FileEntry[] = [];

  return (async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for await (const [name, handle] of (dirHandle as any).entries()) {
      const relativePath = basePath ? `${basePath}/${name}` : name;

      if (handle.kind === 'file') {
        const fileHandle = handle as FileSystemFileHandle;
        const file = await fileHandle.getFile();
        results.push({
          relativePath,
          name,
          size: file.size,
          type: 'file',
          lastModified: file.lastModified,
          webkitRelativePath: relativePath,
        });
      } else if (handle.kind === 'directory') {
        const subDirHandle = handle as FileSystemDirectoryHandle;
        results.push({
          relativePath,
          name,
          size: 0,
          type: 'directory',
          lastModified: 0,
          webkitRelativePath: relativePath,
        });
        const subResults = await scanEntriesRecursive(subDirHandle, relativePath);
        results.push(...subResults);
      }
    }

    return results;
  })();
}

self.onmessage = async (event: MessageEvent<FolderMessage>) => {
  const { id, type, payload } = event.data;

  try {
    let result: FileEntry[];

    switch (type) {
      case 'scanFolder': {
        const { entries, basePath } = payload;
        result = await scanFolder(entries, basePath);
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

export { buildFileEntriesFromDataTransfer };

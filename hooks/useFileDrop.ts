'use client';

import { useCallback, useState } from 'react';
import { MAX_FILE_SIZE, SUPPORTED_FILE_TYPES } from '@/lib/constants';
import { formatFileSize } from '@/lib/utils';

interface FileDropOptions {
  onFilesDrop?: (files: File[]) => void;
  onFolderDrop?: (files: File[], folderName: string) => void;
  maxSize?: number;
  acceptedTypes?: readonly string[];
}

export function useFileDrop(options?: FileDropOptions) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragCount, setDragCount] = useState(0);
  const [lastError, setLastError] = useState<string | null>(null);

  const maxSize = options?.maxSize || MAX_FILE_SIZE;
  const acceptedTypes = options?.acceptedTypes || SUPPORTED_FILE_TYPES;

  const validateFile = useCallback(
    (file: File): { valid: boolean; error?: string } => {
      if (file.size > maxSize) {
        return { valid: false, error: `"${file.name}" exceeds max size of ${formatFileSize(maxSize)}` };
      }
      if (acceptedTypes.length > 0) {
        const isAccepted = acceptedTypes.some((type) => {
          if (type.endsWith('/*')) return file.type.startsWith(type.replace('/*', '/'));
          if (type.startsWith('.')) return file.name.toLowerCase().endsWith(type.toLowerCase());
          return file.type === type;
        });
        if (!isAccepted) {
          return { valid: false, error: `"${file.name}" (${file.type || 'unknown'}) is not an accepted file type` };
        }
      }
      return { valid: true };
    },
    [maxSize, acceptedTypes]
  );

  const readDirectoryEntries = useCallback(
    async (entry: FileSystemDirectoryEntry, basePath: string = ''): Promise<File[]> => {
      const files: File[] = [];
      const reader = entry.createReader();

      const readAll = (): Promise<FileSystemEntry[]> =>
        new Promise((resolve) => {
          const entries: FileSystemEntry[] = [];
          const readBatch = () => {
            reader.readEntries((batch) => {
              if (batch.length === 0) resolve(entries);
              else {
                entries.push(...batch);
                readBatch();
              }
            }, () => resolve(entries));
          };
          readBatch();
        });

      const entries = await readAll();
      for (const e of entries) {
        if (e.isFile) {
          const fileEntry = e as FileSystemFileEntry;
          const file = await new Promise<File>((res, rej) => fileEntry.file(res, rej));
          files.push(file);
        } else if (e.isDirectory) {
          const subFiles = await readDirectoryEntries(
            e as FileSystemDirectoryEntry,
            `${basePath}/${e.name}`
          );
          files.push(...subFiles);
        }
      }
      return files;
    },
    []
  );

  const processTransfer = useCallback(
    async (dt: DataTransfer): Promise<{ files: File[]; folderName?: string }> => {
      const files: File[] = [];
      let folderName: string | undefined;

      const items = Array.from(dt.items);
      const entries: FileSystemEntry[] = [];
      for (const item of items) {
        const entry = (item as any).webkitGetAsEntry?.();
        if (entry) entries.push(entry);
      }

      if (entries.length > 0) {
        for (const entry of entries) {
          if (entry.isDirectory) {
            folderName = (entry as FileSystemDirectoryEntry).name;
            const dirFiles = await readDirectoryEntries(entry as FileSystemDirectoryEntry);
            files.push(...dirFiles);
          } else if (entry.isFile) {
            const file = await new Promise<File>((res, rej) =>
              (entry as FileSystemFileEntry).file(res, rej)
            );
            files.push(file);
          }
        }
      } else {
        files.push(...Array.from(dt.files));
      }

      return { files, folderName };
    },
    [readDirectoryEntries]
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCount((c) => c + 1);
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCount((c) => {
      const next = c - 1;
      if (next <= 0) setIsDragging(false);
      return Math.max(next, 0);
    });
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragCount(0);
      setIsDragging(false);
      setLastError(null);

      const { files, folderName } = await processTransfer(e.dataTransfer);
      const validFiles: File[] = [];
      const errors: string[] = [];

      for (const file of files) {
        const { valid, error } = validateFile(file);
        if (valid) validFiles.push(file);
        else if (error) errors.push(error);
      }

      if (errors.length > 0) setLastError(errors[0]);

      if (validFiles.length > 0) {
        if (folderName && options?.onFolderDrop) {
          options.onFolderDrop(validFiles, folderName);
        } else if (options?.onFilesDrop) {
          options.onFilesDrop(validFiles);
        }
      }
    },
    [processTransfer, validateFile, options]
  );

  const openFilePicker = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    if (acceptedTypes.length > 0) input.accept = acceptedTypes.join(',');
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length > 0) options?.onFilesDrop?.(files);
    };
    input.click();
  }, [acceptedTypes, options]);

  const openFolderPicker = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    (input as any).webkitdirectory = true;
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length > 0) {
        const folderName = files[0].webkitRelativePath.split('/')[0];
        if (options?.onFolderDrop) options.onFolderDrop(files, folderName);
        else options?.onFilesDrop?.(files);
      }
    };
    input.click();
  }, [options]);

  return {
    isDragging,
    dragCount,
    lastError,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    openFilePicker,
    openFolderPicker,
    validateFile,
  };
}

export default useFileDrop;

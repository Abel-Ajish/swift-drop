'use client';

import { useCallback, useRef, useState, useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';
import { generateId } from '@/lib/utils';
import type { WhiteboardLine, WhiteboardTool, WhiteboardState } from '@/types';

const COLORS = ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ff8800', '#8800ff'];
const WIDTHS = [2, 4, 6, 8, 12, 16];

export function useWhiteboard() {
  const currentRoom = useAppStore((s) => s.currentRoom);
  const [lines, setLines] = useState<WhiteboardLine[]>([]);
  const [undoStack, setUndoStack] = useState<WhiteboardLine[]>([]);
  const [redoStack, setRedoStack] = useState<WhiteboardLine[]>([]);
  const [tool, setTool] = useState<WhiteboardTool>({ type: 'pen', color: '#000000', width: 4 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentLine, setCurrentLine] = useState<WhiteboardLine | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    if (!currentRoom) return;
    const unsub = socketClient.on<WhiteboardState>('whiteboard-sync', (state) => {
      setLines(state.lines);
      setTool(state.tools);
      setUndoStack(state.undoStack);
      setRedoStack(state.redoStack);
    });
    return unsub;
  }, [currentRoom]);

  const syncState = useCallback(() => {
    if (!currentRoom) return;
    const state: WhiteboardState = {
      lines: useAppStore.getState().currentRoom ? lines : [],
      tools: tool,
      undoStack,
      redoStack,
    };
    socketClient.sendWhiteboardSync(currentRoom.id, state);
  }, [currentRoom, lines, tool, undoStack, redoStack]);

  const startDrawing = useCallback(
    (x: number, y: number) => {
      setIsDrawing(true);
      const line: WhiteboardLine = {
        id: generateId(),
        points: [{ x, y }],
        color: tool.color,
        width: tool.width,
        tool: tool.type,
      };
      setCurrentLine(line);
    },
    [tool]
  );

  const draw = useCallback(
    (x: number, y: number) => {
      if (!isDrawing || !currentLine) return;
      setCurrentLine((prev) =>
        prev ? { ...prev, points: [...prev.points, { x, y }] } : null
      );
    },
    [isDrawing, currentLine]
  );

  const stopDrawing = useCallback(() => {
    if (!isDrawing || !currentLine) return;

    if (tool.type === 'eraser') {
      setLines((prev) => {
        setUndoStack((u) => [...u, ...prev]);
        return [];
      });
    } else {
      setLines((prev) => {
        setUndoStack((u) => [...u, ...prev]);
        return [...prev, currentLine];
      });
    }

    setRedoStack([]);
    setCurrentLine(null);
    setIsDrawing(false);
  }, [isDrawing, currentLine, tool.type]);

  const undo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [...r, last]);
      setLines((l) => {
        const next = [...l];
        const idx = next.findIndex((line) => line.id === last.id);
        if (idx >= 0) next.splice(idx, 1);
        return next;
      });
      return prev.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setUndoStack((u) => [...u, last]);
      setLines((l) => [...l, last]);
      return prev.slice(0, -1);
    });
  }, []);

  const clearCanvas = useCallback(() => {
    setUndoStack((prev) => [...prev, ...lines]);
    setRedoStack([]);
    setLines([]);
    syncState();
  }, [lines, syncState]);

  const setColor = useCallback((color: string) => {
    setTool((prev) => ({ ...prev, color }));
  }, []);

  const setWidth = useCallback((width: number) => {
    setTool((prev) => ({ ...prev, width }));
  }, []);

  const setToolType = useCallback((type: string) => {
    setTool((prev) => ({ ...prev, type }));
  }, []);

  const exportAsImage = useCallback((format: 'png' | 'jpeg' = 'png'): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.toDataURL(format === 'jpeg' ? 'image/jpeg' : 'image/png');
  }, []);

  const renderToCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    contextRef.current = ctx;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const allLines = [...lines, ...(currentLine ? [currentLine] : [])];
    for (const line of allLines) {
      if (line.points.length < 2) continue;
      ctx.beginPath();
      ctx.strokeStyle = line.tool === 'eraser' ? '#ffffff' : line.color;
      ctx.lineWidth = line.tool === 'eraser' ? line.width * 3 : line.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(line.points[0].x, line.points[0].y);
      for (let i = 1; i < line.points.length; i++) {
        const prev = line.points[i - 1];
        const curr = line.points[i];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) / 2, (prev.y + curr.y) / 2);
      }
      ctx.stroke();
    }
  }, [lines, currentLine]);

  useEffect(() => {
    renderToCanvas();
  }, [renderToCanvas]);

  useEffect(() => {
    syncState();
  }, [lines, tool, undoStack, redoStack, syncState]);

  return {
    lines,
    currentLine,
    isDrawing,
    tool,
    canUndo: undoStack.length > 0,
    canRedo: redoStack.length > 0,
    canvasRef,
    startDrawing,
    draw,
    stopDrawing,
    undo,
    redo,
    clearCanvas,
    setColor,
    setWidth,
    setToolType,
    setTool,
    exportAsImage,
    colors: COLORS,
    widths: WIDTHS,
  };
}

export default useWhiteboard;

'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Box, IconButton, Tooltip, Divider, Slider } from '@mui/material';
import { Undo, Redo, Delete, Save, Edit, Circle, Square, Straighten, FormatColorFill } from '@mui/icons-material';
import GlassCard from '@/components/ui/GlassCard';
import { useAppStore } from '@/store/useAppStore';
import { socketClient } from '@/lib/socket';

interface WhiteboardProps {
  roomId: string;
}

interface Line {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
  tool: string;
}

const COLORS = ['#1a1c20', '#f44336', '#2196f3', '#4caf50', '#ff9800', '#9c27b0', '#e91e63', '#00bcd4'];

export default function Whiteboard({ roomId }: WhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState('pen');
  const [currentColor, setCurrentColor] = useState('#1a1c20');
  const [lineWidth, setLineWidth] = useState(3);
  const [lines, setLines] = useState<Line[]>([]);
  const [undoStack, setUndoStack] = useState<Line[]>([]);
  const currentLineRef = useRef<{ x: number; y: number }[]>([]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const line of lines) {
      if (line.points.length < 2) continue;
      ctx.beginPath();
      ctx.strokeStyle = line.color;
      ctx.lineWidth = line.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (line.tool === 'pen' || line.tool === 'eraser') {
        ctx.moveTo(line.points[0].x, line.points[0].y);
        for (let i = 1; i < line.points.length; i++) {
          ctx.lineTo(line.points[i].x, line.points[i].y);
        }
        ctx.stroke();
      } else if (line.tool === 'line') {
        const start = line.points[0];
        const end = line.points[line.points.length - 1];
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      } else if (line.tool === 'rect') {
        const start = line.points[0];
        const end = line.points[line.points.length - 1];
        ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
      } else if (line.tool === 'circle') {
        const start = line.points[0];
        const end = line.points[line.points.length - 1];
        const rx = Math.abs(end.x - start.x) / 2;
        const ry = Math.abs(end.y - start.y) / 2;
        const cx = (start.x + end.x) / 2;
        const cy = (start.y + end.y) / 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }, [lines]);

  useEffect(() => { redraw(); }, [redraw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const container = canvas.parentElement;
    if (!container) return;
    const resize = () => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      redraw();
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [redraw]);

  useEffect(() => {
    const handleSync = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail.fromId !== useAppStore.getState().myPeerId) {
        const syncData = detail.data || detail;
        setLines(syncData.lines || []);
      }
    };
    window.addEventListener('whiteboard:sync', handleSync);
    return () => window.removeEventListener('whiteboard:sync', handleSync);
  }, []);

  const getCanvasPoint = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    currentLineRef.current = [getCanvasPoint(e)];
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const point = getCanvasPoint(e);
    currentLineRef.current.push(point);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pts = currentLineRef.current;
    if (pts.length < 2) return;

    ctx.beginPath();
    ctx.strokeStyle = currentTool === 'eraser' ? '#ffffff' : currentColor;
    ctx.lineWidth = currentTool === 'eraser' ? lineWidth * 3 : lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const lastTwo = pts.slice(-2);
    ctx.moveTo(lastTwo[0].x, lastTwo[0].y);
    ctx.lineTo(lastTwo[1].x, lastTwo[1].y);
    ctx.stroke();
  };

  const handleEnd = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (currentLineRef.current.length > 0) {
      const newLine: Line = {
        id: `line-${Date.now()}-${Math.random()}`,
        points: [...currentLineRef.current],
        color: currentTool === 'eraser' ? '#ffffff' : currentColor,
        width: currentTool === 'eraser' ? lineWidth * 3 : lineWidth,
        tool: currentTool,
      };
      setLines((prev) => {
        const updated = [...prev, newLine];
        socketClient.sendWhiteboardSync(roomId, { lines: updated });
        return updated;
      });
      setUndoStack([]);
      currentLineRef.current = [];
    }
  };

  const handleUndo = () => {
    if (lines.length === 0) return;
    const lastLine = lines[lines.length - 1];
    setLines((prev) => {
      const updated = prev.slice(0, -1);
      socketClient.sendWhiteboardSync(roomId, { lines: updated });
      return updated;
    });
    setUndoStack((prev) => [...prev, lastLine]);
  };

  const handleRedo = () => {
    if (undoStack.length === 0) return;
    const lastUndone = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setLines((prev) => {
      const updated = [...prev, lastUndone];
      socketClient.sendWhiteboardSync(roomId, { lines: updated });
      return updated;
    });
  };

  const handleClear = () => {
    setLines([]);
    setUndoStack([]);
    socketClient.sendWhiteboardSync(roomId, { lines: [] });
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `whiteboard-${roomId}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const tools = [
    { id: 'pen', icon: <Edit />, label: 'Pen' },
    { id: 'eraser', icon: <FormatColorFill />, label: 'Eraser' },
    { id: 'line', icon: <Straighten />, label: 'Line' },
    { id: 'rect', icon: <Square />, label: 'Rectangle' },
    { id: 'circle', icon: <Circle />, label: 'Circle' },
  ];

  return (
    <GlassCard sx={{ p: 0, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1, borderBottom: 1, borderColor: 'divider', flexWrap: 'wrap' }}>
        {tools.map((tool) => (
          <Tooltip key={tool.id} title={tool.label}>
            <IconButton
              size="small"
              onClick={() => setCurrentTool(tool.id)}
              sx={{
                bgcolor: currentTool === tool.id ? 'primary.main' : 'transparent',
                color: currentTool === tool.id ? 'primary.contrastText' : 'text.secondary',
              }}
            >
              {tool.icon}
            </IconButton>
          </Tooltip>
        ))}

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {COLORS.map((color) => (
            <Box
              key={color}
              onClick={() => setCurrentColor(color)}
              sx={{
                width: 24, height: 24, borderRadius: '50%', bgcolor: color, cursor: 'pointer',
                border: currentColor === color ? '2px solid' : '2px solid transparent',
                borderColor: currentColor === color ? 'primary.main' : 'transparent',
                transition: 'border-color 0.2s',
              }}
            />
          ))}
        </Box>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Box sx={{ width: 100, px: 1 }}>
          <Slider size="small" value={lineWidth} onChange={(_, v) => setLineWidth(v as number)} min={1} max={20} sx={{ py: 0 }} />
        </Box>

        <Box sx={{ flex: 1 }} />

        <Tooltip title="Undo"><IconButton size="small" onClick={handleUndo} disabled={lines.length === 0}><Undo fontSize="small" /></IconButton></Tooltip>
        <Tooltip title="Redo"><IconButton size="small" onClick={handleRedo} disabled={undoStack.length === 0}><Redo fontSize="small" /></IconButton></Tooltip>
        <Tooltip title="Clear"><IconButton size="small" onClick={handleClear} disabled={lines.length === 0}><Delete fontSize="small" /></IconButton></Tooltip>
        <Tooltip title="Export"><IconButton size="small" onClick={handleExport}><Save fontSize="small" /></IconButton></Tooltip>
      </Box>

      <Box sx={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%', cursor: 'crosshair', display: 'block' }}
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
        />
      </Box>
    </GlassCard>
  );
}

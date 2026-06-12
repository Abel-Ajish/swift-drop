'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Box, IconButton, Tooltip, Divider, Slider, Typography, ButtonGroup, Button } from '@mui/material';
import {
  Undo, Redo, Delete, Save, Edit, Circle, Square, Straighten,
  FormatColorFill, TextFields, RadioButtonUnchecked, FiberManualRecord,
  Minimize, ArrowForward,
} from '@mui/icons-material';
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
  text?: string;
  fontSize?: number;
  endX?: number;
  endY?: number;
}

const COLORS = ['#1a1c20', '#f44336', '#2196f3', '#4caf50', '#ff9800', '#9c27b0', '#e91e63', '#00bcd4', '#ffffff'];

export default function Whiteboard({ roomId }: WhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState('pen');
  const [currentColor, setCurrentColor] = useState('#1a1c20');
  const [lineWidth, setLineWidth] = useState(3);
  const [lines, setLines] = useState<Line[]>([]);
  const [undoStack, setUndoStack] = useState<Line[]>([]);
  const [textInput, setTextInput] = useState('');
  const [textPos, setTextPos] = useState<{ x: number; y: number } | null>(null);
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
      ctx.strokeStyle = line.color;
      ctx.fillStyle = line.color;
      ctx.lineWidth = line.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (line.tool === 'pen' || line.tool === 'eraser') {
        if (line.points.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(line.points[0].x, line.points[0].y);
        for (let i = 1; i < line.points.length; i++) {
          ctx.lineTo(line.points[i].x, line.points[i].y);
        }
        ctx.stroke();
      } else if (line.tool === 'line') {
        const start = line.points[0];
        const end = line.points[line.points.length - 1];
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      } else if (line.tool === 'arrow') {
        const start = line.points[0];
        const end = line.points[line.points.length - 1];
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        const headLen = 15;
        ctx.beginPath();
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(end.x - headLen * Math.cos(angle - Math.PI / 6), end.y - headLen * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(end.x, end.y);
        ctx.lineTo(end.x - headLen * Math.cos(angle + Math.PI / 6), end.y - headLen * Math.sin(angle + Math.PI / 6));
        ctx.stroke();
      } else if (line.tool === 'rect') {
        const start = line.points[0];
        const end = line.points[line.points.length - 1];
        ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
      } else if (line.tool === 'filled-rect') {
        const start = line.points[0];
        const end = line.points[line.points.length - 1];
        ctx.globalAlpha = 0.3;
        ctx.fillRect(start.x, start.y, end.x - start.x, end.y - start.y);
        ctx.globalAlpha = 1;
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
      } else if (line.tool === 'filled-circle') {
        const start = line.points[0];
        const end = line.points[line.points.length - 1];
        const rx = Math.abs(end.x - start.x) / 2;
        const ry = Math.abs(end.y - start.y) / 2;
        const cx = (start.x + end.x) / 2;
        const cy = (start.y + end.y) / 2;
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.stroke();
      } else if (line.tool === 'text') {
        const pos = line.points[0];
        ctx.font = `${line.fontSize || 16}px Roboto, sans-serif`;
        ctx.fillText(line.text || '', pos.x, pos.y);
      }
    }
  }, [lines]);

  useEffect(() => { redraw(); }, [redraw]);

  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;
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
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
  };

  const addLine = (line: Line) => {
    setLines((prev) => {
      const updated = [...prev, line];
      socketClient.sendWhiteboardSync(roomId, { lines: updated });
      return updated;
    });
    setUndoStack([]);
  };

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (currentTool === 'text') {
      const point = getCanvasPoint(e);
      setTextPos(point);
      setTextInput('');
      return;
    }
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
      addLine({
        id: `line-${Date.now()}-${Math.random()}`,
        points: [...currentLineRef.current],
        color: currentTool === 'eraser' ? '#ffffff' : currentColor,
        width: currentTool === 'eraser' ? lineWidth * 3 : lineWidth,
        tool: currentTool,
      });
      currentLineRef.current = [];
    }
  };

  const handleTextSubmit = () => {
    if (!textInput.trim() || !textPos) return;
    addLine({
      id: `text-${Date.now()}-${Math.random()}`,
      points: [textPos],
      color: currentColor,
      width: lineWidth,
      tool: 'text',
      text: textInput,
      fontSize: Math.max(14, lineWidth * 5),
    });
    setTextPos(null);
    setTextInput('');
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
    link.download = `whiteboard-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const tools = [
    { id: 'pen', icon: <Edit />, label: 'Pen' },
    { id: 'eraser', icon: <Delete />, label: 'Eraser' },
    { id: 'line', icon: <Straighten />, label: 'Line' },
    { id: 'arrow', icon: <ArrowForward />, label: 'Arrow' },
    { id: 'rect', icon: <Square />, label: 'Rectangle' },
    { id: 'filled-rect', icon: <Minimize />, label: 'Filled Rect' },
    { id: 'circle', icon: <RadioButtonUnchecked />, label: 'Circle' },
    { id: 'filled-circle', icon: <Circle />, label: 'Filled Circle' },
    { id: 'text', icon: <TextFields />, label: 'Text' },
  ];

  const widths = [2, 4, 8, 12];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1, borderBottom: 1, borderColor: 'divider', flexWrap: 'wrap' }}>
        <ButtonGroup size="small" variant="outlined">
          {tools.map((tool) => (
            <Tooltip key={tool.id} title={tool.label}>
              <IconButton
                onClick={() => setCurrentTool(tool.id)}
                sx={{
                  bgcolor: currentTool === tool.id ? 'primary.main' : 'transparent',
                  color: currentTool === tool.id ? 'primary.contrastText' : 'text.secondary',
                  '&:hover': { bgcolor: currentTool === tool.id ? 'primary.dark' : 'action.hover' },
                }}
              >
                {tool.icon}
              </IconButton>
            </Tooltip>
          ))}
        </ButtonGroup>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {COLORS.map((color) => (
            <Box
              key={color}
              onClick={() => setCurrentColor(color)}
              sx={{
                width: 24, height: 24, borderRadius: '50%', bgcolor: color, cursor: 'pointer',
                border: currentColor === color ? '3px solid' : '2px solid',
                borderColor: currentColor === color ? 'primary.main' : 'divider',
                transition: 'all 0.15s',
                '&:hover': { transform: 'scale(1.2)' },
              }}
            />
          ))}
        </Box>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
          {widths.map((w) => (
            <Tooltip key={w} title={`${w}px`}>
              <Box
                onClick={() => setLineWidth(w)}
                sx={{
                  width: 28, height: 28, borderRadius: '50%', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: lineWidth === w ? '2px solid' : '1px solid',
                  borderColor: lineWidth === w ? 'primary.main' : 'divider',
                  bgcolor: lineWidth === w ? 'action.hover' : 'transparent',
                }}
              >
                <FiberManualRecord sx={{ fontSize: w + 2, color: currentColor }} />
              </Box>
            </Tooltip>
          ))}
        </Box>

        <Box sx={{ flex: 1 }} />

        <Tooltip title="Undo"><IconButton size="small" onClick={handleUndo} disabled={lines.length === 0}><Undo fontSize="small" /></IconButton></Tooltip>
        <Tooltip title="Redo"><IconButton size="small" onClick={handleRedo} disabled={undoStack.length === 0}><Redo fontSize="small" /></IconButton></Tooltip>
        <Tooltip title="Clear All"><IconButton size="small" onClick={handleClear} disabled={lines.length === 0}><Delete fontSize="small" /></IconButton></Tooltip>
        <Tooltip title="Export PNG"><IconButton size="small" onClick={handleExport}><Save fontSize="small" /></IconButton></Tooltip>
      </Box>

      <Box ref={containerRef} sx={{ flex: 1, position: 'relative', overflow: 'hidden', minHeight: 0 }}>
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%', cursor: currentTool === 'text' ? 'text' : 'crosshair', display: 'block' }}
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
        />

        {textPos && (
          <Box
            sx={{
              position: 'absolute',
              left: textPos.x,
              top: textPos.y,
              zIndex: 10,
              bgcolor: 'white',
              border: '2px solid',
              borderColor: 'primary.main',
              borderRadius: 1,
              p: 0.5,
              display: 'flex',
              gap: 0.5,
              boxShadow: 2,
            }}
          >
            <input
              autoFocus
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleTextSubmit(); if (e.key === 'Escape') { setTextPos(null); setTextInput(''); } }}
              placeholder="Type text..."
              style={{ border: 'none', outline: 'none', padding: '4px 8px', fontSize: 14, fontFamily: 'Roboto, sans-serif', minWidth: 150 }}
            />
            <Button size="small" variant="contained" onClick={handleTextSubmit}>OK</Button>
          </Box>
        )}
      </Box>

      <Box sx={{ p: 0.5, borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="caption" color="text.secondary" sx={{ px: 1 }}>
          {tools.find((t) => t.id === currentTool)?.label} · {lineWidth}px · {lines.length} strokes
        </Typography>
      </Box>
    </Box>
  );
}

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const PORT = process.env.PORT || 3001;
const CORS_ORIGINS = ['http://localhost:3000', 'https://swift-drop.vercel.app', 'https://swift-drop-kohl.vercel.app'];
const CORS_ORIGIN = CORS_ORIGINS;
const MAX_USERS_PER_ROOM = 20;
const ROOM_EXPIRY_MS = 24 * 60 * 60 * 1000;
const RATE_LIMIT_MAX = 100;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: CORS_ORIGIN, methods: ['GET', 'POST'] },
  maxHttpBufferSize: 1e8,
});

const rooms = new Map();
const socketRooms = new Map();
const rateLimiters = new Map();

function getRateLimiter(socketId) {
  if (!rateLimiters.has(socketId)) {
    rateLimiters.set(socketId, { count: 0, resetTime: Date.now() + RATE_LIMIT_WINDOW_MS });
  }
  const limiter = rateLimiters.get(socketId);
  if (Date.now() > limiter.resetTime) {
    limiter.count = 0;
    limiter.resetTime = Date.now() + RATE_LIMIT_WINDOW_MS;
  }
  limiter.count++;
  return limiter.count <= RATE_LIMIT_MAX;
}

function createRoom(roomId, creatorSocket) {
  if (rooms.has(roomId)) return rooms.get(roomId);
  const room = {
    id: roomId,
    users: new Map(),
    createdAt: Date.now(),
    expiresAt: Date.now() + ROOM_EXPIRY_MS,
    timer: null,
  };
  room.timer = setTimeout(() => {
    destroyRoom(roomId);
  }, ROOM_EXPIRY_MS);
  rooms.set(roomId, room);
  return room;
}

function destroyRoom(roomId) {
  const room = rooms.get(roomId);
  if (!room) return;
  if (room.timer) clearTimeout(room.timer);
  for (const [userId, userData] of room.users) {
    const userSocket = io.sockets.sockets.get(userId);
    if (userSocket) {
      userSocket.leave(roomId);
      userSocket.emit('room-closed', { roomId, reason: 'Room expired' });
    }
    socketRooms.delete(userId);
  }
  rooms.delete(roomId);
}

function validateRoomId(roomId) {
  return typeof roomId === 'string' && roomId.length > 0 && roomId.length <= 64 && /^[a-zA-Z0-9_-]+$/.test(roomId);
}

function validateUserId(userId) {
  return typeof userId === 'string' && userId.length > 0 && userId.length <= 64 && /^[a-zA-Z0-9_-]+$/.test(userId);
}

function validateUsername(username) {
  return typeof username === 'string' && username.length > 0 && username.length <= 32;
}

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on('create-room', ({ roomId, username }) => {
    if (!getRateLimiter(socket.id)) {
      return socket.emit('error', { message: 'Rate limit exceeded' });
    }
    if (!validateRoomId(roomId)) {
      return socket.emit('error', { message: 'Invalid room ID' });
    }
    if (!validateUsername(username)) {
      return socket.emit('error', { message: 'Invalid username' });
    }
    if (rooms.has(roomId)) {
      return socket.emit('error', { message: 'Room already exists' });
    }
    const room = createRoom(roomId, socket);
    room.users.set(socket.id, { username, joinedAt: Date.now() });
    socket.join(roomId);
    socketRooms.set(socket.id, roomId);
    socket.emit('room-created', { roomId });
    io.to(roomId).emit('room-state', {
      roomId,
      users: Array.from(room.users.entries()).map(([id, data]) => ({ id, username: data.username })),
    });
    console.log(`Room ${roomId} created by ${username} (${socket.id})`);
  });

  socket.on('join-room', ({ roomId, username }) => {
    if (!getRateLimiter(socket.id)) {
      return socket.emit('error', { message: 'Rate limit exceeded' });
    }
    if (!validateRoomId(roomId)) {
      return socket.emit('error', { message: 'Invalid room ID' });
    }
    if (!validateUsername(username)) {
      return socket.emit('error', { message: 'Invalid username' });
    }
    if (!rooms.has(roomId)) {
      return socket.emit('error', { message: 'Room not found' });
    }
    const room = rooms.get(roomId);
    if (room.users.size >= MAX_USERS_PER_ROOM) {
      return socket.emit('error', { message: 'Room is full' });
    }
    const existingUsernames = Array.from(room.users.values()).map(u => u.username);
    if (existingUsernames.includes(username)) {
      return socket.emit('error', { message: 'Username already taken in this room' });
    }
    room.users.set(socket.id, { username, joinedAt: Date.now() });
    socket.join(roomId);
    socketRooms.set(socket.id, roomId);
    socket.emit('room-joined', { roomId });
    socket.to(roomId).emit('user-joined', { userId: socket.id, username });
    io.to(roomId).emit('room-state', {
      roomId,
      users: Array.from(room.users.entries()).map(([id, data]) => ({ id, username: data.username })),
    });
    console.log(`${username} joined room ${roomId}`);
  });

  socket.on('leave-room', ({ roomId }) => {
    if (!getRateLimiter(socket.id)) {
      return socket.emit('error', { message: 'Rate limit exceeded' });
    }
    handleLeaveRoom(socket, roomId);
  });

  socket.on('offer', ({ targetId, offer }) => {
    if (!getRateLimiter(socket.id)) return socket.emit('error', { message: 'Rate limit exceeded' });
    if (!validateUserId(targetId)) return socket.emit('error', { message: 'Invalid target ID' });
    if (!offer || typeof offer !== 'object') return socket.emit('error', { message: 'Invalid offer' });
    const targetSocket = io.sockets.sockets.get(targetId);
    if (targetSocket) {
      targetSocket.emit('offer', { fromId: socket.id, offer });
    }
  });

  socket.on('answer', ({ targetId, answer }) => {
    if (!getRateLimiter(socket.id)) return socket.emit('error', { message: 'Rate limit exceeded' });
    if (!validateUserId(targetId)) return socket.emit('error', { message: 'Invalid target ID' });
    if (!answer || typeof answer !== 'object') return socket.emit('error', { message: 'Invalid answer' });
    const targetSocket = io.sockets.sockets.get(targetId);
    if (targetSocket) {
      targetSocket.emit('answer', { fromId: socket.id, answer });
    }
  });

  socket.on('ice-candidate', ({ targetId, candidate }) => {
    if (!getRateLimiter(socket.id)) return socket.emit('error', { message: 'Rate limit exceeded' });
    if (!validateUserId(targetId)) return socket.emit('error', { message: 'Invalid target ID' });
    const targetSocket = io.sockets.sockets.get(targetId);
    if (targetSocket) {
      targetSocket.emit('ice-candidate', { fromId: socket.id, candidate });
    }
  });

  socket.on('chat-message', ({ roomId, message, username }) => {
    if (!getRateLimiter(socket.id)) return socket.emit('error', { message: 'Rate limit exceeded' });
    if (!validateRoomId(roomId)) return socket.emit('error', { message: 'Invalid room ID' });
    if (!validateUsername(username)) return socket.emit('error', { message: 'Invalid username' });
    if (typeof message !== 'string' || message.length === 0 || message.length > 1000) {
      return socket.emit('error', { message: 'Invalid message' });
    }
    const room = rooms.get(roomId);
    if (!room || !room.users.has(socket.id)) {
      return socket.emit('error', { message: 'Not in this room' });
    }
    io.to(roomId).emit('chat-message', {
      fromId: socket.id,
      username,
      message: message.trim(),
      timestamp: Date.now(),
    });
  });

  socket.on('whiteboard-sync', ({ roomId, data }) => {
    if (!getRateLimiter(socket.id)) return socket.emit('error', { message: 'Rate limit exceeded' });
    if (!validateRoomId(roomId)) return socket.emit('error', { message: 'Invalid room ID' });
    if (!data || typeof data !== 'object') return socket.emit('error', { message: 'Invalid whiteboard data' });
    const room = rooms.get(roomId);
    if (!room || !room.users.has(socket.id)) {
      return socket.emit('error', { message: 'Not in this room' });
    }
    socket.to(roomId).emit('whiteboard-sync', { fromId: socket.id, data });
  });

  socket.on('notes-sync', ({ roomId, notes }) => {
    if (!getRateLimiter(socket.id)) return socket.emit('error', { message: 'Rate limit exceeded' });
    if (!validateRoomId(roomId)) return socket.emit('error', { message: 'Invalid room ID' });
    if (typeof notes !== 'string' || notes.length > 50000) {
      return socket.emit('error', { message: 'Invalid notes data' });
    }
    const room = rooms.get(roomId);
    if (!room || !room.users.has(socket.id)) {
      return socket.emit('error', { message: 'Not in this room' });
    }
    socket.to(roomId).emit('notes-sync', { fromId: socket.id, notes });
  });

  socket.on('transfer-start', ({ targetId, fileId, fileName, fileSize, chunkCount }) => {
    if (!getRateLimiter(socket.id)) return socket.emit('error', { message: 'Rate limit exceeded' });
    if (!validateUserId(targetId)) return socket.emit('error', { message: 'Invalid target ID' });
    if (typeof fileId !== 'string' || fileId.length === 0) return socket.emit('error', { message: 'Invalid file ID' });
    if (typeof fileName !== 'string' || fileName.length === 0) return socket.emit('error', { message: 'Invalid file name' });
    if (typeof fileSize !== 'number' || fileSize <= 0) return socket.emit('error', { message: 'Invalid file size' });
    if (typeof chunkCount !== 'number' || chunkCount <= 0) return socket.emit('error', { message: 'Invalid chunk count' });
    const targetSocket = io.sockets.sockets.get(targetId);
    if (targetSocket) {
      targetSocket.emit('transfer-start', {
        fromId: socket.id,
        fileId,
        fileName,
        fileSize,
        chunkCount,
      });
    }
  });

  socket.on('transfer-pause', ({ targetId, fileId }) => {
    if (!getRateLimiter(socket.id)) return socket.emit('error', { message: 'Rate limit exceeded' });
    if (!validateUserId(targetId)) return socket.emit('error', { message: 'Invalid target ID' });
    if (typeof fileId !== 'string') return socket.emit('error', { message: 'Invalid file ID' });
    const targetSocket = io.sockets.sockets.get(targetId);
    if (targetSocket) {
      targetSocket.emit('transfer-pause', { fromId: socket.id, fileId });
    }
  });

  socket.on('transfer-resume', ({ targetId, fileId }) => {
    if (!getRateLimiter(socket.id)) return socket.emit('error', { message: 'Rate limit exceeded' });
    if (!validateUserId(targetId)) return socket.emit('error', { message: 'Invalid target ID' });
    if (typeof fileId !== 'string') return socket.emit('error', { message: 'Invalid file ID' });
    const targetSocket = io.sockets.sockets.get(targetId);
    if (targetSocket) {
      targetSocket.emit('transfer-resume', { fromId: socket.id, fileId });
    }
  });

  socket.on('transfer-cancel', ({ targetId, fileId }) => {
    if (!getRateLimiter(socket.id)) return socket.emit('error', { message: 'Rate limit exceeded' });
    if (!validateUserId(targetId)) return socket.emit('error', { message: 'Invalid target ID' });
    if (typeof fileId !== 'string') return socket.emit('error', { message: 'Invalid file ID' });
    const targetSocket = io.sockets.sockets.get(targetId);
    if (targetSocket) {
      targetSocket.emit('transfer-cancel', { fromId: socket.id, fileId });
    }
  });

  socket.on('file-data', ({ targetId, fileId, chunkIndex, data, totalChunks, fileName, fileSize, fileType }) => {
    if (!getRateLimiter(socket.id)) return;
    if (!validateUserId(targetId)) return;
    if (typeof fileId !== 'string') return;
    const targetSocket = io.sockets.sockets.get(targetId);
    if (targetSocket) {
      targetSocket.emit('file-data', { fromId: socket.id, fileId, chunkIndex, data, totalChunks, fileName, fileSize, fileType });
    }
  });

  socket.on('file-complete', ({ targetId, fileId, fileName, fileSize, fileType, totalChunks }) => {
    if (!getRateLimiter(socket.id)) return;
    if (!validateUserId(targetId)) return;
    if (typeof fileId !== 'string') return;
    const targetSocket = io.sockets.sockets.get(targetId);
    if (targetSocket) {
      targetSocket.emit('file-complete', { fromId: socket.id, fileId, fileName, fileSize, fileType, totalChunks });
    }
  });

  socket.on('discover-devices', ({ roomId }) => {
    if (!getRateLimiter(socket.id)) return socket.emit('error', { message: 'Rate limit exceeded' });
    if (!validateRoomId(roomId)) return socket.emit('error', { message: 'Invalid room ID' });
    const room = rooms.get(roomId);
    if (!room || !room.users.has(socket.id)) {
      return socket.emit('error', { message: 'Not in this room' });
    }
    const otherUsers = Array.from(room.users.entries())
      .filter(([id]) => id !== socket.id)
      .map(([id, data]) => ({ id, username: data.username }));
    socket.emit('devices-discovered', { users: otherUsers });
  });

  socket.on('disconnect', (reason) => {
    console.log(`Socket disconnected: ${socket.id} (${reason})`);
    const roomId = socketRooms.get(socket.id);
    if (roomId) {
      handleLeaveRoom(socket, roomId);
    }
    rateLimiters.delete(socket.id);
  });
});

function handleLeaveRoom(socket, roomId) {
  if (!validateRoomId(roomId)) return;
  const room = rooms.get(roomId);
  if (!room) return;
  const userData = room.users.get(socket.id);
  if (!userData) return;
  const username = userData.username;
  room.users.delete(socket.id);
  socket.leave(roomId);
  socketRooms.delete(socket.id);
  socket.to(roomId).emit('user-left', { userId: socket.id, username });
  if (room.users.size === 0) {
    destroyRoom(roomId);
    console.log(`Room ${roomId} destroyed (empty)`);
  } else {
    io.to(roomId).emit('room-state', {
      roomId,
      users: Array.from(room.users.entries()).map(([id, data]) => ({ id, username: data.username })),
    });
  }
  console.log(`${username} left room ${roomId}`);
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', rooms: rooms.size, connections: io.engine.clientsCount });
});

app.get('/rooms', (_req, res) => {
  const roomList = Array.from(rooms.entries()).map(([id, room]) => ({
    id,
    userCount: room.users.size,
    createdAt: room.createdAt,
    expiresAt: room.expiresAt,
  }));
  res.json({ rooms: roomList });
});

function gracefulShutdown(signal) {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  io.emit('server-shutdown', { reason: 'Server shutting down' });
  for (const [roomId] of rooms) {
    destroyRoom(roomId);
  }
  io.close(() => {
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  });
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 5000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

server.listen(PORT, () => {
  console.log(`SwiftDrop signaling server running on port ${PORT}`);
  console.log(`CORS origin: ${CORS_ORIGIN}`);
});

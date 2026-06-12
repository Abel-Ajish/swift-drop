# SwiftDrop

A modern, privacy-focused, ultra-fast peer-to-peer file transfer platform. Files never touch a server — all transfers occur directly between peers using WebRTC.

## Features

- **P2P File Transfer** — Direct browser-to-browser transfers via WebRTC DataChannels
- **End-to-End Encryption** — AES-256-GCM via WebCrypto API
- **Multi-User Rooms** — Up to 20 peers per room
- **Broadcast Mode** — One sender to many receivers
- **Folder Transfer** — Recursive folder scanning with directory structure preserved
- **Room Chat** — Real-time messaging with emoji support
- **Shared Whiteboard** — Collaborative drawing with undo/redo and PNG export
- **Shared Notes** — Real-time collaborative text editing
- **Transfer History** — Local-only analytics and transfer logs
- **PWA Support** — Installable as a Progressive Web App
- **Dark/Light/System Theme** — Material Design 3 theming
- **Internationalization** — English, Arabic (RTL), Hindi
- **QR Code Sharing** — Generate QR codes for room links
- **Clipboard Sharing** — Share text and code snippets
- **Device Discovery** — See connected devices with browser/OS info
- **Transfer Resume** — IndexedDB-backed chunk persistence for large file recovery
- **Zero-Copy Streaming** — ArrayBuffer-based binary transfers (no Base64)
- **Parallel Transfers** — 4 simultaneous DataChannels with dynamic chunking
- **Backpressure Management** — Auto-throttling based on bufferedAmount

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | Tailwind CSS, Material UI 7 (Material Design 3) |
| Animations | Framer Motion |
| State | Zustand |
| Real-time | Socket.IO, WebRTC DataChannels |
| Backend | Node.js, Express, Socket.IO (signaling only) |
| Storage | IndexedDB (client-side only) |
| Encryption | WebCrypto API (AES-256-GCM) |
| PWA | Service Worker, Web App Manifest |

## Quick Start

```bash
# Install dependencies
npm install

# Start development (client + signaling server)
npm run dev
```

The app runs at:
- Frontend: http://localhost:3000
- Signaling Server: http://localhost:3001

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both client and server in development |
| `npm run dev:client` | Start Next.js dev server only |
| `npm run dev:server` | Start signaling server only |
| `npm run build` | Production build |
| `npm start` | Start production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |
| `npm test` | Run tests |

## Project Structure

```
swiftdrop/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout with ThemeProvider
│   ├── page.tsx            # Home page
│   ├── room/[id]/page.tsx  # Room page
│   ├── history/page.tsx    # Transfer history
│   ├── settings/page.tsx   # Settings
│   └── about/page.tsx      # About page
├── components/
│   ├── layout/             # ThemeProvider, AppShell, Navbar, Sidebar
│   ├── ui/                 # GlassCard, AnimatedProgress, FileIcon, etc.
│   ├── room/               # CreateRoom, JoinRoom, RoomView, PeerGrid
│   ├── transfer/           # FileSelector, TransferProgress, FilePreview
│   ├── chat/               # ChatPanel, ChatMessage
│   ├── whiteboard/         # Whiteboard canvas
│   └── notes/              # SharedNotes
├── hooks/                  # React hooks (useRoom, useWebRTC, useFileTransfer, etc.)
├── lib/                    # Core libraries
│   ├── constants.ts        # Configuration constants
│   ├── crypto.ts           # WebCrypto encryption/hashing
│   ├── webrtc.ts           # PeerConnectionManager
│   ├── socket.ts           # Socket.IO client
│   ├── db.ts               # IndexedDB operations
│   ├── i18n.ts             # Translations (en/ar/hi)
│   └── utils.ts            # Utility functions
├── store/                  # Zustand stores
├── workers/                # Web Workers (crypto, hash, compression, folder, transfer)
├── server/                 # Express + Socket.IO signaling server
├── types/                  # TypeScript types
└── public/                 # PWA manifest, service worker
```

## Architecture

```
┌─────────────┐     Signaling (Socket.IO)     ┌─────────────┐
│   Browser A │ ◄──────────────────────────► │   Browser B │
│             │                               │             │
│  ┌────────┐ │    WebRTC DataChannels (P2P)  │ ┌────────┐ │
│  │ Files  │ │ ◄──────────────────────────► │ │ Files  │ │
│  │  E2E   │ │         AES-256-GCM          │ │  E2E   │ │
│  └────────┘ │                               │ └────────┘ │
└─────────────┘                               └─────────────┘
        │                                             │
        └──────────────────┬──────────────────────────┘
                           │
                   ┌───────────────┐
                   │ Signaling Svr │  (Room management + WebRTC signaling)
                   │  Express+SOCK │
                   └───────────────┘
```

## Deployment

### Frontend (Vercel)

1. Push to GitHub
2. Connect repository to Vercel
3. Framework: Next.js
4. No environment variables needed
5. Deploy

### Backend (Render)

1. Push to GitHub
2. Create a new Web Service on Render
3. Runtime: Node
4. Build Command: `npm install`
5. Start Command: `node server/index.js`
6. No environment variables needed
7. Deploy

## Privacy

- No accounts, no login, no registration
- Files transfer directly between browsers (P2P)
- No cloud storage
- No analytics or tracking
- Transfer history stored locally only
- Room data expires after 24 hours

## License

MIT

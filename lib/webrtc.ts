import { STUN_SERVERS, TURN_SERVERS, DATA_CHANNEL_COUNT, MAX_RETRY_COUNT, CHUNK_SIZE_DEFAULT } from './constants';

export type SignalingMessage = {
  type: string;
  targetId?: string;
  senderId: string;
  roomId: string;
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
  [key: string]: unknown;
};

export type DataChannelMessage =
  | { type: 'chunk'; transferId: string; chunkIndex: number; data: ArrayBuffer; hash: string; size: number }
  | { type: 'chunk-ack'; transferId: string; chunkIndex: number }
  | { type: 'control'; action: string; transferId: string; [key: string]: unknown };

type PeerConnectionManagerOptions = {
  onRemoteStream?: (stream: MediaStream) => void;
  onDataChannelMessage?: (message: DataChannelMessage) => void;
  onIceCandidate?: (candidate: RTCIceCandidateInit) => void;
  onConnectionStateChange?: (state: RTCPeerConnectionState) => void;
  onDataChannelOpen?: (channelIndex: number) => void;
  onDataChannelClose?: (channelIndex: number) => void;
};

export class PeerConnectionManager {
  private pc: RTCPeerConnection | null = null;
  private dataChannels: RTCDataChannel[] = [];
  private channelIndex = 0;
  private retryCount = 0;
  private peerId: string;
  private options: PeerConnectionManagerOptions;
  private signalingSend: ((msg: SignalingMessage) => void) | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(peerId: string, options: PeerConnectionManagerOptions = {}) {
    this.peerId = peerId;
    this.options = options;
  }

  private createPeerConnection(): RTCPeerConnection {
    if (this.pc) {
      this.pc.close();
    }

    const pc = new RTCPeerConnection({
      iceServers: [...STUN_SERVERS, ...TURN_SERVERS],
    });

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.options.onIceCandidate?.(event.candidate.toJSON());
      }
    };

    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      this.options.onConnectionStateChange?.(state);

      if (state === 'failed' || state === 'disconnected') {
        this.handleReconnect();
      }
    };

    pc.ontrack = (event) => {
      if (event.streams[0]) {
        this.options.onRemoteStream?.(event.streams[0]);
      }
    };

    this.pc = pc;
    return pc;
  }

  private createDataChannels(pc: RTCPeerConnection): void {
    this.dataChannels = [];

    for (let i = 0; i < DATA_CHANNEL_COUNT; i++) {
      const channel = pc.createDataChannel(`data-${i}`, {
        ordered: true,
        maxRetransmits: 3,
      });

      const index = i;

      channel.onopen = () => {
        this.options.onDataChannelOpen?.(index);
      };

      channel.onclose = () => {
        this.options.onDataChannelClose?.(index);
      };

      channel.onmessage = (event) => {
        if (event.data instanceof ArrayBuffer) {
          this.options.onDataChannelMessage?.({
            type: 'chunk',
            transferId: '',
            chunkIndex: 0,
            data: event.data,
            hash: '',
            size: event.data.byteLength,
          });
        } else {
          try {
            const parsed = JSON.parse(event.data) as DataChannelMessage;
            this.options.onDataChannelMessage?.(parsed);
          } catch {
            // ignore malformed messages
          }
        }
      };

      this.dataChannels.push(channel);
    }
  }

  async createOffer(): Promise<RTCSessionDescriptionInit> {
    const pc = this.createPeerConnection();
    this.createDataChannels(pc);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    return pc.localDescription!.toJSON();
  }

  async handleOffer(
    sdp: RTCSessionDescriptionInit
  ): Promise<RTCSessionDescriptionInit> {
    const pc = this.createPeerConnection();

    pc.ondatachannel = (event) => {
      const channel = event.channel;
      const index = this.dataChannels.length;
      this.dataChannels.push(channel);

      channel.onopen = () => {
        this.options.onDataChannelOpen?.(index);
      };

      channel.onclose = () => {
        this.options.onDataChannelClose?.(index);
      };

      channel.onmessage = (msgEvent) => {
        if (msgEvent.data instanceof ArrayBuffer) {
          this.options.onDataChannelMessage?.({
            type: 'chunk',
            transferId: '',
            chunkIndex: 0,
            data: msgEvent.data,
            hash: '',
            size: msgEvent.data.byteLength,
          });
        } else {
          try {
            const parsed = JSON.parse(msgEvent.data) as DataChannelMessage;
            this.options.onDataChannelMessage?.(parsed);
          } catch {
            // ignore malformed messages
          }
        }
      };
    };

    await pc.setRemoteDescription(new RTCSessionDescription(sdp));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    return pc.localDescription!.toJSON();
  }

  async handleAnswer(sdp: RTCSessionDescriptionInit): Promise<void> {
    if (!this.pc) {
      throw new Error('No peer connection available to handle answer');
    }
    await this.pc.setRemoteDescription(new RTCSessionDescription(sdp));
  }

  async addIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    if (!this.pc) {
      throw new Error('No peer connection available to add ICE candidate');
    }
    await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
  }

  async sendChunk(
    transferId: string,
    chunkIndex: number,
    data: ArrayBuffer,
    hash: string
  ): Promise<void> {
    const activeChannels = this.dataChannels.filter(
      (ch) => ch.readyState === 'open'
    );

    if (activeChannels.length === 0) {
      throw new Error('No open data channels available');
    }

    const channel = activeChannels[this.channelIndex % activeChannels.length];
    this.channelIndex = (this.channelIndex + 1) % activeChannels.length;

    const header = JSON.stringify({
      type: 'chunk',
      transferId,
      chunkIndex,
      hash,
      size: data.byteLength,
    });

    const headerEncoder = new TextEncoder();
    const headerBytes = headerEncoder.encode(header);
    const headerLength = new Uint32Array([headerBytes.byteLength]);

    await channel.send(headerLength.buffer);
    await channel.send(data);
  }

  sendControlMessage(
    action: string,
    transferId: string,
    extra?: Record<string, unknown>
  ): void {
    const activeChannels = this.dataChannels.filter(
      (ch) => ch.readyState === 'open'
    );

    if (activeChannels.length === 0) return;

    const channel = activeChannels[0];
    const message: DataChannelMessage = {
      type: 'control',
      action,
      transferId,
      ...extra,
    };

    channel.send(JSON.stringify(message));
  }

  getConnectionState(): RTCPeerConnectionState {
    return this.pc?.connectionState ?? 'closed';
  }

  getOpenChannelCount(): number {
    return this.dataChannels.filter((ch) => ch.readyState === 'open').length;
  }

  setSignalingSender(sender: (msg: SignalingMessage) => void): void {
    this.signalingSend = sender;
  }

  private handleReconnect(): void {
    if (this.retryCount >= MAX_RETRY_COUNT) {
      return;
    }

    this.retryCount++;

    this.reconnectTimer = setTimeout(async () => {
      try {
        if (this.signalingSend) {
          await this.createOffer();
        }
      } catch {
        this.handleReconnect();
      }
    }, Math.min(1000 * 2 ** this.retryCount, 30000));
  }

  close(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.dataChannels.forEach((ch) => {
      try {
        ch.close();
      } catch {
        // channel may already be closed
      }
    });
    this.dataChannels = [];

    if (this.pc) {
      this.pc.close();
      this.pc = null;
    }

    this.retryCount = 0;
    this.channelIndex = 0;
  }
}

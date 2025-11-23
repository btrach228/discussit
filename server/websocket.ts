import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';

export class ForumWebSocketServer {
  private wss: WebSocketServer;
  private clients: Set<WebSocket> = new Set();

  constructor(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/ws' });
    this.wss.on('connection', (ws) => {
      this.clients.add(ws);
      ws.on('close', () => {
        this.clients.delete(ws);
      });
    });
  }

  broadcast(event: string, data: any) {
    const message = JSON.stringify({ event, data });
    this.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  threadCreated(thread: any) {
    this.broadcast('thread:created', thread);
  }

  commentCreated(comment: any) {
    this.broadcast('comment:created', comment);
  }
}

export let wsServer: ForumWebSocketServer | null = null;

export function initializeWebSocket(server: Server) {
  wsServer = new ForumWebSocketServer(server);
  return wsServer;
}

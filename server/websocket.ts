import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import type { MongoClient } from 'mongodb';

export class ForumWebSocketServer {
  private wss: WebSocketServer;
  private clients: Set<WebSocket> = new Set();
  private changeStreams: any[] = [];

  constructor(server: Server) {
    this.wss = new WebSocketServer({ server, path: '/api/ws' });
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

  initializeChangeStreams(mongoClient: MongoClient) {
    const db = mongoClient.db("forum");
    
    // Watch threads collection for changes
    const threadsStream = db.collection("threads").watch();
    threadsStream.on('change', (change) => {
      if (change.operationType === 'insert') {
        this.broadcast('thread:created', change.fullDocument);
      } else if (change.operationType === 'update') {
        this.broadcast('thread:updated', change.fullDocument);
      }
    });
    this.changeStreams.push(threadsStream);

    // Watch comments collection for changes
    const commentsStream = db.collection("comments").watch();
    commentsStream.on('change', (change) => {
      if (change.operationType === 'insert') {
        this.broadcast('comment:created', change.fullDocument);
      } else if (change.operationType === 'update') {
        this.broadcast('comment:updated', change.fullDocument);
      }
    });
    this.changeStreams.push(commentsStream);
  }

  closeChangeStreams() {
    this.changeStreams.forEach(stream => stream.close());
    this.changeStreams = [];
  }
}

export let wsServer: ForumWebSocketServer | null = null;

export function initializeWebSocket(server: Server) {
  wsServer = new ForumWebSocketServer(server);
  return wsServer;
}

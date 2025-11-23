import { queryClient } from './queryClient';
import type { Thread, Comment } from '@shared/schema';

class ForumWebSocket {
  private ws: WebSocket | null = null;
  private url: string;

  constructor() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    this.url = `${protocol}//${window.location.host}/api/ws`;
  }

  connect() {
    if (this.ws) return;

    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      console.log('WebSocket connected');
    };

    this.ws.onmessage = (event) => {
      try {
        const { event: eventType, data } = JSON.parse(event.data);
        
        if (eventType === 'thread:created') {
          queryClient.invalidateQueries({ queryKey: ['/api/threads'] });
        } else if (eventType === 'comment:created') {
          const threadId = data.threadId;
          queryClient.invalidateQueries({ queryKey: ['/api/comments', threadId] });
          queryClient.invalidateQueries({ queryKey: ['/api/threads', threadId] });
          queryClient.invalidateQueries({ queryKey: ['/api/threads'] });
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };

    this.ws.onerror = () => {
      console.error('WebSocket error');
    };

    this.ws.onclose = () => {
      console.log('WebSocket disconnected');
      this.ws = null;
      setTimeout(() => this.connect(), 3000);
    };
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

export const forumWS = new ForumWebSocket();

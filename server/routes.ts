import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, getMongoClient } from "./storage";
import { insertThreadSchema, insertCommentSchema } from "@shared/schema";
import { initializeWebSocket, wsServer } from "./websocket";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/threads", async (_req, res) => {
    try {
      const threads = await storage.getAllThreads();
      res.json(threads);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch threads" });
    }
  });

  app.get("/api/threads/:id", async (req, res) => {
    try {
      const thread = await storage.getThread(req.params.id);
      if (!thread) {
        return res.status(404).json({ error: "Thread not found" });
      }
      res.json(thread);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch thread" });
    }
  });

  app.post("/api/threads", async (req, res) => {
    try {
      const validatedData = insertThreadSchema.parse(req.body);
      const thread = await storage.createThread(validatedData);
      res.status(201).json(thread);
    } catch (error) {
      if (error instanceof Error && 'errors' in error) {
        return res.status(400).json({ error: "Validation failed", details: error });
      }
      res.status(500).json({ error: "Failed to create thread" });
    }
  });

  app.get("/api/comments/:threadId", async (req, res) => {
    try {
      const comments = await storage.getCommentsByThread(req.params.threadId);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.post("/api/comments", async (req, res) => {
    try {
      const validatedData = insertCommentSchema.parse(req.body);
      const comment = await storage.createComment(validatedData);
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof Error && 'errors' in error) {
        return res.status(400).json({ error: "Validation failed", details: error });
      }
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  app.post("/api/convert-youtube-to-audio", async (req, res) => {
    try {
      const { youtubeUrl } = req.body;
      if (!youtubeUrl || typeof youtubeUrl !== 'string') {
        return res.status(400).json({ error: "YouTube URL is required" });
      }

      const { spawn } = await import('child_process');
      const path = await import('path');
      const os = await import('os');
      
      const tempDir = os.tmpdir();
      const audioFile = path.join(tempDir, `audio-${Date.now()}.mp3`);
      
      return new Promise((resolve) => {
        const yt = spawn('yt-dlp', [
          '-x',
          '--audio-format', 'mp3',
          '--audio-quality', '128K',
          '-o', audioFile,
          youtubeUrl
        ]);

        let error = '';
        yt.stderr.on('data', (data) => {
          error += data.toString();
        });

        yt.on('close', (code) => {
          if (code === 0) {
            res.json({ audioFile });
            resolve(undefined);
          } else {
            res.status(400).json({ error: "Failed to convert video" });
            resolve(undefined);
          }
        });
      });
    } catch (error) {
      res.status(500).json({ error: "Conversion service unavailable" });
    }
  });

  app.get("/api/audio/:filename", async (req, res) => {
    try {
      const { filename } = req.params;
      const path = await import('path');
      const os = await import('os');
      const fs = await import('fs').then(m => m.promises);
      
      const filepath = path.join(os.tmpdir(), filename);
      const data = await fs.readFile(filepath);
      res.set('Content-Type', 'audio/mpeg');
      res.send(data);
    } catch (error) {
      res.status(404).json({ error: "Audio file not found" });
    }
  });

  app.get("/api/storage/export", async (_req, res) => {
    try {
      const data = storage.exportData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to export data" });
    }
  });

  app.post("/api/storage/import", async (req, res) => {
    try {
      storage.importData(req.body);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to import data" });
    }
  });

  const httpServer = createServer(app);
  
  // Initialize WebSocket and change streams
  const ws = initializeWebSocket(httpServer);
  
  // Wait for storage to initialize before setting up change streams
  setTimeout(async () => {
    try {
      await storage.getAllThreads();
      const mongoClient = getMongoClient();
      if (mongoClient && ws) {
        ws.initializeChangeStreams(mongoClient);
        console.log('Database change streams initialized');
      }
    } catch (error) {
      console.error('Failed to initialize change streams:', error);
    }
  }, 1000);
  
  return httpServer;
}

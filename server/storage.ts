import { randomUUID } from "crypto";
import type { Thread, Comment, InsertThread, InsertComment } from "@shared/schema";
import { MongoClient, Db, Collection } from "mongodb";

export interface IStorage {
  getAllThreads(): Promise<Thread[]>;
  getThread(id: string): Promise<Thread | undefined>;
  createThread(thread: InsertThread): Promise<Thread>;
  
  getCommentsByThread(threadId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  
  getThreadCommentCount(threadId: string): Promise<number>;
  
  exportData(): Promise<any>;
  importData(data: any): Promise<void>;
}

interface StoredThread {
  _id: string;
  title: string;
  content: string;
  authorEmail: string;
  createdAt: Date;
}

interface StoredComment {
  _id: string;
  threadId: string;
  content: string;
  authorEmail: string;
  youtubeUrl?: string;
  createdAt: Date;
}

class MongoStorageImpl implements IStorage {
  private db: Db | null = null;
  private threadsCollection: Collection<StoredThread> | null = null;
  private commentsCollection: Collection<StoredComment> | null = null;
  private client: MongoClient | null = null;
  private initialized = false;
  private initPromise: Promise<void> | null = null;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    if (this.initPromise) return this.initPromise;
    
    this.initPromise = this._initializeAsync();
    return this.initPromise;
  }

  private async _initializeAsync(): Promise<void> {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error("MONGODB_URI environment variable is not set");
    }

    try {
      this.client = new MongoClient(mongoUri, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 5000,
        retryWrites: true,
        w: 'majority'
      });
      await this.client.connect();
      this.db = this.client.db("forum");
      this.threadsCollection = this.db.collection<StoredThread>("threads");
      this.commentsCollection = this.db.collection<StoredComment>("comments");

      await this.threadsCollection.createIndex({ createdAt: -1 });
      await this.commentsCollection.createIndex({ threadId: 1, createdAt: 1 });
      
      this.initialized = true;
    } catch (error) {
      this.initPromise = null;
      throw error;
    }
  }

  async getAllThreads(): Promise<Thread[]> {
    await this.initialize();
    if (!this.threadsCollection) throw new Error("Storage not initialized");
    
    const threads = await this.threadsCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const threadsWithCounts = await Promise.all(
      threads.map(async (thread) => ({
        id: thread._id,
        title: thread.title,
        content: thread.content,
        authorEmail: thread.authorEmail,
        createdAt: thread.createdAt,
        commentCount: await this.getThreadCommentCount(thread._id),
      }))
    );
    return threadsWithCounts;
  }

  async getThread(id: string): Promise<Thread | undefined> {
    await this.initialize();
    if (!this.threadsCollection) throw new Error("Storage not initialized");
    
    const thread = await this.threadsCollection.findOne({ _id: id });
    if (!thread) return undefined;

    const commentCount = await this.getThreadCommentCount(id);
    return {
      id: thread._id,
      title: thread.title,
      content: thread.content,
      authorEmail: thread.authorEmail,
      createdAt: thread.createdAt,
      commentCount,
    };
  }

  async createThread(insertThread: InsertThread): Promise<Thread> {
    await this.initialize();
    if (!this.threadsCollection) throw new Error("Storage not initialized");
    
    const id = randomUUID();
    const thread: StoredThread = {
      _id: id,
      title: insertThread.title,
      content: insertThread.content,
      authorEmail: insertThread.authorEmail,
      createdAt: new Date(),
    };
    await this.threadsCollection.insertOne(thread);
    return {
      id: thread._id,
      title: thread.title,
      content: thread.content,
      authorEmail: thread.authorEmail,
      createdAt: thread.createdAt,
      commentCount: 0,
    };
  }

  async getCommentsByThread(threadId: string): Promise<Comment[]> {
    await this.initialize();
    if (!this.commentsCollection) throw new Error("Storage not initialized");
    
    const comments = await this.commentsCollection
      .find({ threadId })
      .sort({ createdAt: 1 })
      .toArray();

    return comments.map(comment => ({
      id: comment._id,
      threadId: comment.threadId,
      content: comment.content,
      authorEmail: comment.authorEmail,
      youtubeUrl: comment.youtubeUrl || null,
      createdAt: comment.createdAt,
    }));
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    await this.initialize();
    if (!this.commentsCollection) throw new Error("Storage not initialized");
    
    const id = randomUUID();
    const comment: StoredComment = {
      _id: id,
      threadId: insertComment.threadId,
      content: insertComment.content,
      authorEmail: insertComment.authorEmail,
      youtubeUrl: insertComment.youtubeUrl,
      createdAt: new Date(),
    };
    await this.commentsCollection.insertOne(comment);
    return {
      id: comment._id,
      threadId: comment.threadId,
      content: comment.content,
      authorEmail: comment.authorEmail,
      youtubeUrl: comment.youtubeUrl || null,
      createdAt: comment.createdAt,
    };
  }

  async getThreadCommentCount(threadId: string): Promise<number> {
    await this.initialize();
    if (!this.commentsCollection) throw new Error("Storage not initialized");
    return this.commentsCollection.countDocuments({ threadId });
  }

  async exportData() {
    await this.initialize();
    if (!this.threadsCollection || !this.commentsCollection) {
      throw new Error("Storage not initialized");
    }
    const threads = await this.threadsCollection.find({}).toArray();
    const comments = await this.commentsCollection.find({}).toArray();
    return {
      threads: threads.map(t => [t._id, { ...t, createdAt: t.createdAt.toISOString() }]),
      comments: comments.map(c => [c._id, { ...c, createdAt: c.createdAt.toISOString() }]),
    };
  }

  async importData(data: any) {
    await this.initialize();
    if (!this.threadsCollection || !this.commentsCollection) {
      throw new Error("Storage not initialized");
    }
    
    const threads = Array.isArray(data.threads) ? data.threads : [];
    const comments = Array.isArray(data.comments) ? data.comments : [];
    
    for (const item of threads) {
      if (Array.isArray(item) && item.length === 2) {
        const [id, thread] = item;
        await this.threadsCollection.updateOne(
          { _id: id },
          { $set: { ...thread, createdAt: new Date(thread.createdAt) } },
          { upsert: true }
        );
      }
    }
    for (const item of comments) {
      if (Array.isArray(item) && item.length === 2) {
        const [id, comment] = item;
        await this.commentsCollection.updateOne(
          { _id: id },
          { $set: { ...comment, createdAt: new Date(comment.createdAt) } },
          { upsert: true }
        );
      }
    }
  }

  async close(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.initialized = false;
      this.initPromise = null;
    }
  }
}

export const storage: IStorage = new MongoStorageImpl();

export function getMongoClient() {
  const impl = storage as unknown as MongoStorageImpl;
  return impl['client'];
}

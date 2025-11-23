import { randomUUID } from "crypto";
import type { Thread, Comment, InsertThread, InsertComment } from "@shared/schema";

export interface IStorage {
  getAllThreads(): Promise<Thread[]>;
  getThread(id: string): Promise<Thread | undefined>;
  createThread(thread: InsertThread): Promise<Thread>;
  
  getCommentsByThread(threadId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  
  getThreadCommentCount(threadId: string): Promise<number>;
}

interface StoredThread {
  id: string;
  title: string;
  content: string;
  authorEmail: string;
  createdAt: Date;
}

interface StoredComment {
  id: string;
  threadId: string;
  content: string;
  authorEmail: string;
  createdAt: Date;
}

export class MemStorage implements IStorage {
  private threads: Map<string, StoredThread>;
  private comments: Map<string, StoredComment>;

  constructor() {
    this.threads = new Map();
    this.comments = new Map();
  }

  async getAllThreads(): Promise<Thread[]> {
    const threads = Array.from(this.threads.values());
    const threadsWithCounts = await Promise.all(
      threads.map(async (thread) => ({
        id: thread.id,
        title: thread.title,
        content: thread.content,
        authorEmail: thread.authorEmail,
        createdAt: thread.createdAt,
        commentCount: await this.getThreadCommentCount(thread.id),
      }))
    );
    return threadsWithCounts.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getThread(id: string): Promise<Thread | undefined> {
    const thread = this.threads.get(id);
    if (!thread) return undefined;
    
    const commentCount = await this.getThreadCommentCount(id);
    return {
      id: thread.id,
      title: thread.title,
      content: thread.content,
      authorEmail: thread.authorEmail,
      createdAt: thread.createdAt,
      commentCount,
    };
  }

  async createThread(insertThread: InsertThread): Promise<Thread> {
    const id = randomUUID();
    const thread: StoredThread = {
      id,
      title: insertThread.title,
      content: insertThread.content,
      authorEmail: insertThread.authorEmail,
      createdAt: new Date(),
    };
    this.threads.set(id, thread);
    return {
      ...thread,
      commentCount: 0,
    };
  }

  async getCommentsByThread(threadId: string): Promise<Comment[]> {
    return Array.from(this.comments.values())
      .filter((comment) => comment.threadId === threadId)
      .map(comment => ({
        id: comment.id,
        threadId: comment.threadId,
        content: comment.content,
        authorEmail: comment.authorEmail,
        createdAt: comment.createdAt,
      }))
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const id = randomUUID();
    const comment: StoredComment = {
      id,
      threadId: insertComment.threadId,
      content: insertComment.content,
      authorEmail: insertComment.authorEmail,
      createdAt: new Date(),
    };
    this.comments.set(id, comment);
    return {
      id: comment.id,
      threadId: comment.threadId,
      content: comment.content,
      authorEmail: comment.authorEmail,
      createdAt: comment.createdAt,
    };
  }

  async getThreadCommentCount(threadId: string): Promise<number> {
    return Array.from(this.comments.values()).filter(
      (comment) => comment.threadId === threadId
    ).length;
  }

  exportData() {
    return {
      threads: Array.from(this.threads.entries()).map(([id, thread]) => [
        id,
        { ...thread, createdAt: thread.createdAt.toISOString() }
      ]),
      comments: Array.from(this.comments.entries()).map(([id, comment]) => [
        id,
        { ...comment, createdAt: comment.createdAt.toISOString() }
      ]),
    };
  }

  importData(data: { threads: [string, any][]; comments: [string, any][] }) {
    this.threads = new Map(
      data.threads.map(([id, thread]) => [
        id,
        { ...thread, createdAt: new Date(thread.createdAt) }
      ])
    );
    this.comments = new Map(
      data.comments.map(([id, comment]) => [
        id,
        { ...comment, createdAt: new Date(comment.createdAt) }
      ])
    );
  }
}

export const storage = new MemStorage();

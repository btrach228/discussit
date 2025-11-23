# Discussit - Forum Web Application

A lightweight, modern forum web application built with React, TypeScript, Express.js, and MongoDB Atlas. Features real-time updates, thread discussions, and YouTube video embedding in comments.

## Features

✨ **Real-time Updates**
- MongoDB change streams detect new threads and comments instantly
- WebSocket-based live updates across all users
- No page refresh needed

💬 **Discussion Features**
- Create and view threaded discussions
- Comment on threads with real-time sync
- Embed YouTube videos directly in comments
- Watch videos without leaving the forum

🔐 **Authentication**
- Email-based login (localStorage)
- Protected routes for authenticated users

🗄️ **Data Persistence**
- MongoDB Atlas cloud database
- Automatic data sync and backup
- Comments and threads persist across sessions

## Tech Stack

**Frontend**
- React 18 with TypeScript
- Vite build tool
- TanStack Query for server state management
- Wouter for routing
- shadcn/ui component library
- Tailwind CSS for styling

**Backend**
- Express.js with TypeScript
- MongoDB with native driver
- WebSocket for real-time updates
- RESTful API design

**Database**
- MongoDB Atlas (cloud)
- Change streams for real-time detection
- Indexed collections for performance

## Environment Variables

```
MONGODB_URI=<your_mongodb_connection_string>
SESSION_SECRET=<your_session_secret>
```

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   - Add `MONGODB_URI` pointing to your MongoDB Atlas instance
   - Set `SESSION_SECRET` for session management

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   - Frontend: http://localhost:5000
   - Backend: http://localhost:5000

4. **Build for production:**
   ```bash
   npm run build
   ```

## How to Use

### Sign In
1. Visit the landing page
2. Enter your email address
3. Click "Get Started" to sign in

### Create a Thread
1. Click "New Thread" button
2. Enter a title and discussion content
3. Post to see it appear instantly for all users

### Comment on Threads
1. Click any thread to view details
2. Scroll to "Add a Comment" section
3. Type your comment
4. Optionally paste a YouTube URL to embed a video
5. Preview the video before posting
6. Post to share with other users

### Watch Embedded Videos
- Videos appear in comments with a full YouTube player
- Play, pause, adjust volume, and go fullscreen
- All controls work directly in the forum

## API Endpoints

### Threads
- `GET /api/threads` - List all threads
- `GET /api/threads/:id` - Get single thread
- `POST /api/threads` - Create new thread

### Comments
- `GET /api/comments/:threadId` - Get comments for thread
- `POST /api/comments` - Create new comment

### Real-time
- `WS /api/ws` - WebSocket connection for live updates

## Architecture Highlights

**Real-time Data Sync**
- MongoDB change streams monitor database changes
- WebSocket broadcasts events to all connected clients
- TanStack Query cache automatically invalidates on updates

**Type Safety**
- Full TypeScript across frontend and backend
- Shared schema definitions for consistency
- Zod validation schemas for API contracts

**Scalability**
- Cloud database (MongoDB Atlas) handles data
- Stateless API servers for horizontal scaling
- Change streams instead of polling for efficiency

## Development

The project uses a modern monorepo structure:
- `/client` - React frontend
- `/server` - Express backend
- `/shared` - Shared schemas and types

Changes to either frontend or backend are automatically compiled and hot-reloaded during development.

## License

MIT

## Contributing

Pull requests are welcome. For major changes, please open an issue first.

## Support

For issues or questions, please open an issue on GitHub.

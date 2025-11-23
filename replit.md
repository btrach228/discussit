# Forum Web Application

## Overview

A lightweight, modern forum web application enabling users to participate in threaded discussions. The platform features email-based authentication (localStorage only), thread creation, and nested commenting. Built with a focus on readability, content hierarchy, and visual appeal through thoughtful typography and spatial design inspired by modern discussion platforms like Discourse and Reddit.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build Tool**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server with hot module replacement
- React Router via `wouter` for lightweight client-side routing
- Path aliases configured for clean imports (`@/`, `@shared/`, `@assets/`)

**State Management & Data Fetching**
- TanStack Query (React Query) for server state management with infinite stale time
- No centralized state management - relies on React Query's cache and local component state
- localStorage for client-side persistence of user email and forum data

**UI Component System**
- shadcn/ui component library (New York style variant) built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Class Variance Authority (CVA) for component variant management
- Custom color system using HSL values with CSS variables for theming support

**Design System**
- Typography: Inter (primary), JetBrains Mono (metadata/timestamps)
- Spacing: Tailwind standardized units (2, 4, 6, 8, 12, 16, 20)
- Single-column content layout (max-w-4xl) for optimal readability
- Card-based component structure with consistent padding (p-6)

**Form Handling & Validation**
- React Hook Form for performant form state management
- Zod schemas for runtime validation (shared between client/server)
- @hookform/resolvers for seamless Zod integration

### Backend Architecture

**Server Framework**
- Express.js with TypeScript running on Node.js
- Separate entry points for development (Vite middleware) and production (static serving)
- Custom logging middleware with timestamp formatting
- JSON body parsing with raw body preservation for webhook compatibility

**API Design**
- RESTful API structure at `/api/*` namespace
- Routes:
  - `GET /api/threads` - List all threads with comment counts
  - `GET /api/threads/:id` - Single thread details
  - `POST /api/threads` - Create new thread
  - `GET /api/comments/:threadId` - Comments for specific thread
  - `POST /api/comments` - Create new comment

**Data Layer Abstraction**
- `IStorage` interface defining storage contract
- `MemStorage` implementation using in-memory Map structures
- Designed for easy swapping with database-backed implementations
- Thread and comment data includes auto-generated UUIDs and timestamps

**Schema Validation**
- Drizzle ORM schema definitions in `shared/schema.ts`
- Zod validation schemas derived from Drizzle schemas
- Shared type definitions between client and server for type safety
- Configured for PostgreSQL dialect (currently unused but prepared)

### Authentication & Authorization

**Simplified Authentication Model**
- No real authentication server - email stored in localStorage
- Client-side `isAuthenticated()` check based on localStorage presence
- Protected routes redirect unauthenticated users to landing page
- Email validation using regex pattern on both client and server
- All API requests include user email in request payload for attribution

**Design Rationale**
- Chosen for rapid prototyping and minimal complexity
- Allows focus on core forum functionality
- Easy migration path to real authentication (session/JWT) later
- Email stored as plain text - suitable for development only

### Data Persistence Strategy

**Hybrid Storage Approach**
- Primary: In-memory storage via `MemStorage` class
- Secondary: localStorage sync for client-side persistence
- Storage sync functions (`initializeStorageSync`, `saveToLocalStorage`) manage bidirectional sync
- Data export/import API endpoints (`/api/storage/export`, `/api/storage/import`) for transferring state

**Trade-offs**
- **Pros**: Zero database setup, instant deployment, simple development workflow
- **Cons**: Data lost on server restart, not suitable for production multi-user scenarios
- **Migration Path**: Drizzle configuration already in place for PostgreSQL upgrade

### Development & Build Configuration

**Development Mode**
- Vite dev server with middleware mode integration into Express
- Custom error overlay via Replit plugins
- Cartographer and dev banner plugins for Replit environment
- Dynamic index.html reload with cache-busting via nanoid

**Production Build**
- Client: Vite builds React app to `dist/public`
- Server: esbuild bundles Express app to `dist/index.js` (ESM format)
- Static file serving from dist directory
- Separate TypeScript compilation check via `tsc --noEmit`

**TypeScript Configuration**
- Strict mode enabled for maximum type safety
- ESNext modules with bundler resolution
- Incremental compilation with build info caching
- Path aliases matching Vite configuration

## External Dependencies

### UI Component Libraries
- **Radix UI**: Unstyled, accessible component primitives (accordion, dialog, dropdown, popover, select, tabs, toast, etc.)
- **shadcn/ui**: Pre-styled components built on Radix with Tailwind
- **cmdk**: Command menu component for search/navigation patterns
- **Lucide React**: Icon library for consistent iconography
- **Embla Carousel**: Carousel/slider component (currently unused but available)

### Database & ORM (Configured, Not Active)
- **Drizzle ORM**: TypeScript ORM with PostgreSQL support
- **@neondatabase/serverless**: Neon serverless PostgreSQL driver
- **drizzle-zod**: Generate Zod schemas from Drizzle tables
- **Database URL**: Expected via `DATABASE_URL` environment variable

### Utility Libraries
- **date-fns**: Date formatting and manipulation (used for "time ago" displays)
- **clsx & tailwind-merge**: Conditional className composition
- **class-variance-authority**: Type-safe component variants
- **nanoid**: Unique ID generation for cache-busting

### Build & Development Tools
- **Vite**: Fast build tool with plugin ecosystem
- **esbuild**: JavaScript bundler for production server build
- **PostCSS**: CSS processing with Tailwind and Autoprefixer
- **TypeScript**: Type checking and compilation
- **@replit/vite-plugin-***: Replit-specific development enhancements

### Session Management (Prepared)
- **connect-pg-simple**: PostgreSQL session store for Express sessions (currently unused)
- Configured for future session-based authentication implementation
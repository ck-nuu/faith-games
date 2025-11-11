# Catholic Faith Interactive Game Platform

## Overview

This is a web-based educational game platform designed to help Catholic youth (ages 7-25) learn about the Mass, Sacraments, liturgical objects, and Church teachings through interactive, faith-filled games. The platform features age-appropriate content across three age groups (Children 7-12, Teens 13-16, Young Adults 16-25) with two core games: "Order of the Mass" (drag-and-drop sequencing) and "Name That Object" (matching liturgical items).

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Routing**
- React with TypeScript using Vite as the build tool
- Client-side routing via Wouter for lightweight navigation
- Component-based architecture with shared UI components from shadcn/ui

**State Management**
- TanStack Query (React Query) for server state management and data fetching
- Local component state using React hooks
- Custom hooks for mobile detection and toast notifications

**Styling Approach**
- Tailwind CSS for utility-first styling with custom design tokens
- CSS variables for theming (light/dark mode support)
- Custom font stack: Playfair Display (headings), Inter (body/UI), Nunito (game cards)
- Responsive design with mobile-first breakpoints

**Interactive Features**
- DnD Kit for drag-and-drop functionality in "Order of the Mass" game
- Radix UI primitives for accessible component foundations
- Game mechanics implemented as local state with validation logic

### Backend Architecture

**Server Framework**
- Express.js server with TypeScript
- RESTful API endpoints organized by resource type
- Middleware for request logging and JSON parsing

**API Structure**
- `/api/mass/:ageGroup` - Fetches Mass parts filtered by age group
- `/api/objects/:ageGroup` - Fetches liturgical objects filtered by age group
- Zod schema validation for route parameters
- Type-safe responses using shared TypeScript interfaces

**Data Storage**
- PostgreSQL database via Neon with Drizzle ORM
- Database-backed storage implementation (DbStorage class)
- Educational content stored in database tables (mass_parts, liturgical_objects)
- Age-group-based content filtering at database query level
- Support for user accounts, game progress tracking, and admin content management

**Recent Changes (Nov 2024)**: 
- Migrated from in-memory storage to persistent PostgreSQL database. All game content now stored in database tables with full CRUD operations available. The IStorage interface was expanded to include user management and progress tracking methods.
- Integrated Google Analytics 4 for user engagement tracking with automatic page view tracking and custom event tracking for user interactions (age group selection, game selection, card flips, matches, game completion).

### Page Structure & User Flow

**Landing Page (Home)**
- Hero section with platform introduction
- Three age-group selection cards with visual differentiation
- Each card displays age range, learning focus, and entry point

**Game Selection Dashboard**
- Displays available games for selected age group
- Two-column responsive grid of game cards
- Each game shows title, description, difficulty level, and play button
- Back navigation to age group selection

**Game Play Screens**
- Order of the Mass: Sortable list interface with visual feedback
- Name That Object: Card-flipping matching game with educational dialogs
- Real-time validation and progress tracking
- Reset functionality to restart games

### External Dependencies

**UI & Component Libraries**
- shadcn/ui: Complete UI component library built on Radix UI primitives
- Radix UI: Accessible, unstyled component primitives (dialogs, dropdowns, tooltips, etc.)
- Lucide React: Icon library for consistent iconography
- class-variance-authority & clsx: Utility libraries for conditional styling

**Development & Build Tools**
- Vite: Fast development server and production bundler
- Replit-specific plugins: cartographer, runtime error overlay, dev banner
- TypeScript: Type safety across client and server
- Drizzle Kit: Database schema management and migrations (configured but not actively used)

**Database Integration (Prepared)**
- Drizzle ORM configured for PostgreSQL via @neondatabase/serverless
- Migration system ready with schema definitions in `shared/schema.ts`
- Database URL expected via environment variable
- connect-pg-simple for session storage (dependency present but not implemented)

**Alternatives Considered**: The project uses in-memory storage instead of an active database connection. This choice prioritizes quick iteration during development. The Drizzle configuration exists to enable easy migration to persistent storage when needed for user progress tracking or content management.

**Analytics & Tracking**
- Google Analytics 4 integration (blueprint:javascript_google_analytics)
- Custom analytics utilities in `client/src/lib/analytics.ts`
- Automatic page view tracking via `useAnalytics` hook
- Event tracking for key user interactions:
  - Age group selection
  - Game selection
  - Card flips in Name That Object
  - Successful matches
  - Game completion
  - Game resets

**Development Workflow**
- Hot module replacement via Vite for rapid development
- Separate development and production modes
- Build process bundles both client (Vite) and server (esbuild)
- Type checking via TypeScript compiler without emit
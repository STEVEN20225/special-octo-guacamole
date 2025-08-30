# Overview

Estif SmartTimer is a comprehensive time tracking application built with a modern full-stack architecture. The application enables users to track productivity sessions across different activities (coding, reading, sports, studying, learning), set goals, and analyze their time usage patterns through detailed analytics and visualizations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming, supporting both light and dark modes
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Charts**: Recharts for data visualization and analytics

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Development Server**: Development mode integrates Vite middleware for hot module replacement
- **API Design**: RESTful API with consistent error handling and request/response logging
- **Storage Layer**: Abstracted storage interface with in-memory implementation for development

## Data Storage Solutions
- **Database**: PostgreSQL configured via Drizzle ORM
- **ORM**: Drizzle ORM with TypeScript-first schema definitions
- **Migrations**: Drizzle Kit for database schema management
- **Development Storage**: In-memory storage implementation for rapid development and testing
- **Schema Validation**: Zod schemas for runtime type validation and API request/response validation

## Authentication and Authorization
- **Current State**: Simplified demo user system for development
- **Session Management**: Prepared for PostgreSQL session storage using connect-pg-simple
- **Architecture**: Designed to support user-based data isolation and session tracking

## Component Architecture
- **Design System**: Consistent component library with variant-based styling using class-variance-authority
- **Theme System**: CSS custom properties with automatic dark/light mode switching
- **Layout**: Sidebar navigation with responsive design patterns
- **Form Handling**: React Hook Form with Zod resolvers for type-safe form validation

## API Structure
- **Sessions Endpoint**: CRUD operations for time tracking sessions with activity categorization
- **Goals Endpoint**: Goal management with timeframe-based targets (daily, weekly, monthly)
- **Analytics Endpoints**: Prepared for aggregated data queries for dashboard insights
- **Error Handling**: Centralized error middleware with structured error responses

# External Dependencies

## Database and ORM
- **Drizzle ORM**: Type-safe database interactions with PostgreSQL dialect
- **@neondatabase/serverless**: Serverless PostgreSQL driver for production deployment
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## UI and Styling
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography
- **Recharts**: Composable charting library for analytics visualizations

## Development and Build Tools
- **Vite**: Fast build tool with TypeScript support and React plugin
- **ESBuild**: Fast bundler for production server builds
- **TSX**: TypeScript execution for development server

## Data Management and Validation
- **TanStack Query**: Server state management with caching and synchronization
- **Zod**: Runtime type validation and schema definition
- **React Hook Form**: Performant form handling with minimal re-renders

## Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **clsx**: Conditional class name utility
- **class-variance-authority**: Type-safe variant styling system
- **nanoid**: Unique ID generation for client-side operations

## Replit Integration
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Development tooling integration
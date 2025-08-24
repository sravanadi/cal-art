# Finance Wizard Calculator App

## Overview

Finance Wizard is a modern financial calculator web application built with React and TypeScript. The app provides multiple specialized calculators for various financial scenarios including Time Value of Money (TVM), loan calculations, currency conversion, compound interest, credit card payoff, retirement planning, tip calculations, APR calculations, ROI analysis, and break-even calculations. The application features a clean, mobile-first design optimized for professional financial calculations with the ability to save and retrieve calculation history.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development/build tooling
- **UI Library**: Shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: React Hook Form for form validation with Zod schemas
- **Data Fetching**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Mobile-First Design**: Responsive layout optimized for mobile devices with a maximum width constraint

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Development**: tsx for TypeScript execution in development
- **Production Build**: esbuild for server-side bundling
- **API Design**: RESTful endpoints under `/api` prefix for calculation storage and retrieval

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless integration
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Fallback Storage**: In-memory storage implementation for development/testing
- **Data Models**: User accounts and calculation history with JSONB fields for flexible input/result storage

### Authentication and Authorization
- **Current State**: Basic user schema defined but authentication not implemented
- **Planned Approach**: Session-based authentication with PostgreSQL session storage using connect-pg-simple
- **Security**: Password hashing and session management prepared in schema

### API Structure
- `GET /api/calculations` - Retrieve recent calculations with optional limit
- `GET /api/calculations/:type` - Retrieve calculations by calculator type
- `POST /api/calculations` - Save new calculation with validation
- `DELETE /api/calculations/:id` - Delete specific calculation
- **Data Validation**: Zod schemas for request/response validation
- **Error Handling**: Centralized error middleware with appropriate HTTP status codes

### Calculation Engine
- **Pure Functions**: Individual calculation modules for each financial calculator type
- **Type Safety**: TypeScript interfaces for inputs and results of each calculator
- **Validation**: Client-side form validation using react-hook-form and Zod
- **Supported Calculators**:
  - Time Value of Money (PV, FV, rate, periods, payments)
  - Loan calculations with amortization schedules
  - Currency conversion with live exchange rates
  - Compound interest with periodic contributions
  - Credit card payoff scenarios
  - Retirement planning projections
  - Tip calculations with splitting options
  - APR calculations including fees
  - ROI analysis for investments
  - Break-even analysis for business decisions

## External Dependencies

### Database Services
- **Neon**: Serverless PostgreSQL database hosting
- **Connection**: @neondatabase/serverless driver for edge-compatible database access

### Development Tools
- **Replit Integration**: Vite plugins for development environment and error handling
- **Build Tools**: Vite for frontend bundling, esbuild for backend compilation
- **TypeScript**: Full type checking across client, server, and shared code

### UI Component Libraries
- **Radix UI**: Comprehensive set of accessible React primitives for complex UI components
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Type-safe CSS class management for component variants
- **Tailwind Merge**: Utility for merging Tailwind classes safely

### Form and Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: Runtime type validation and schema definition
- **@hookform/resolvers**: Integration between React Hook Form and Zod validation

### Currency Exchange (Planned)
- **External API**: Integration planned for live currency exchange rates
- **Caching Strategy**: React Query for rate caching and background updates

### Date and Time
- **date-fns**: Modern date utility library for calculation date handling
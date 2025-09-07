# Overview

MediCare Pro is a comprehensive healthcare management system built with a modern full-stack architecture. The application provides role-based functionality for doctors, patients, and front desk staff, featuring appointment scheduling, patient management, medical records, billing, and analytics. The system uses React with TypeScript for the frontend, Express.js for the backend API, and PostgreSQL with Drizzle ORM for data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built using **React 18** with **TypeScript** and **Vite** as the build tool. The application follows a component-based architecture with the following key decisions:

- **UI Framework**: Utilizes shadcn/ui components built on Radix UI primitives for consistent, accessible design
- **Styling**: TailwindCSS with CSS custom properties for theming and responsive design
- **Routing**: Uses Wouter for client-side routing, providing a lightweight alternative to React Router
- **State Management**: React Query (TanStack Query) for server state management and caching
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Authentication**: Client-side authentication state managed through localStorage with context API

The component structure separates UI components, page components, forms, and layout components for maintainability.

## Backend Architecture

The backend is built with **Express.js** using ES modules and follows a REST API architecture:

- **Framework**: Express.js with TypeScript for type safety
- **API Design**: RESTful endpoints with structured error handling and request logging
- **Authentication**: Bcrypt for password hashing with session-based authentication
- **Middleware**: Custom logging middleware for API requests and responses
- **Storage Layer**: Abstracted storage interface allowing for different database implementations

The server uses a modular approach with separate route handlers and storage abstractions.

## Database Design

The system uses **PostgreSQL** with **Drizzle ORM** for type-safe database operations:

- **ORM Choice**: Drizzle ORM provides excellent TypeScript integration and performance
- **Schema Design**: Normalized relational schema with separate tables for users, patients, doctors, appointments, medical records, billing, and communications
- **Migrations**: Drizzle Kit handles database schema migrations and synchronization
- **Connection**: Uses Neon Database serverless PostgreSQL for cloud deployment

Key tables include users (with role-based access), patients, doctors, appointments with status tracking, and billing records with payment status.

## Role-Based Access Control

The system implements three distinct user roles with different capabilities:

- **Doctors**: Access to patient management, appointments, medical records, and analytics
- **Patients**: View personal appointments, medical history, billing, and communication with doctors
- **Front Desk**: Handle patient registration, appointment scheduling, billing, and general administration

Each role has tailored UI components and API endpoints with appropriate access restrictions.

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting for production deployment
- **Drizzle ORM**: Type-safe ORM with PostgreSQL dialect for database operations
- **Drizzle Kit**: Database migration and schema management tool

## Authentication & Security
- **bcrypt**: Password hashing for secure user authentication
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## Frontend Libraries
- **React Query (@tanstack/react-query)**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema validation
- **Wouter**: Lightweight client-side routing
- **date-fns**: Date manipulation and formatting utilities

## UI Components & Styling
- **Radix UI**: Accessible, unstyled UI primitives (@radix-ui/react-*)
- **shadcn/ui**: Pre-built components based on Radix UI
- **TailwindCSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: Utility for creating variant-based component APIs

## Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking for both frontend and backend
- **ESBuild**: Fast bundling for production builds
- **PostCSS**: CSS processing with Autoprefixer

## Hosting & Deployment
- **Replit**: Development environment with integrated deployment
- **Vite Plugin Runtime Error Modal**: Development error handling for Replit environment
- **Replit Cartographer**: Development tooling integration
# Landmark Explorer

## Overview

Landmark Explorer is a full-stack web application that displays nearby landmarks on an interactive map using Wikipedia's geosearch API. Users can explore landmarks based on their current map view, search for locations, and view detailed information about each landmark pulled from Wikipedia.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (Dec 2024)

- Added toast notifications for save/unsave actions
- Implemented distance calculation and "Nearest First" sorting option
- Added category filtering (historic, natural, cultural, religious, transport)
- Integrated OpenAI via Replit AI Integrations for AI-powered landmark summaries
- Built multi-stop itinerary planning with walking route visualization using Leaflet Routing Machine
- Added "Open in Google Maps" button for single landmarks and full itinerary export with waypoints
- Added search bar to filter landmarks by name
- Added share itinerary button with Web Share API support

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **Styling**: Tailwind CSS with shadcn/ui component library (Radix UI primitives)
- **Mapping**: Leaflet.js for interactive maps with OpenStreetMap tiles
- **Routing**: Leaflet Routing Machine for walking route calculation and display
- **Structure**: Component-based architecture with pages, reusable components, hooks, and utility functions

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful API with endpoints:
  - `/api/landmarks` - Fetch landmarks by map bounds
  - `/api/landmarks/:pageid/summary` - Generate AI-powered landmark summaries
- **External API Integration**: 
  - Wikipedia Geosearch API for fetching landmark data
  - OpenAI (via Replit AI Integrations) for generating travel guide summaries
- **Development Server**: Vite middleware integration for HMR during development

### Data Flow
1. Map component tracks visible bounds and sends them to the backend
2. Backend queries Wikipedia's geosearch API with the bounds
3. Results are cached client-side using React Query with debouncing to prevent excessive API calls
4. Landmarks are displayed as markers on the map and in a side panel list
5. Users can save landmarks, filter by category, sort by distance
6. Itinerary mode allows selecting saved landmarks to generate walking routes

### Key Design Decisions
- **In-memory caching**: Server-side caching for Wikipedia API responses (1-minute TTL) to reduce external API calls
- **Debounced requests**: Client-side debouncing (500ms) prevents API spam during map panning
- **Responsive design**: Desktop shows side panel; mobile uses expandable bottom sheet
- **No authentication required**: Public read-only access to landmark data
- **Category filtering**: Uses keyword matching against title, description, and categories
- **Distance sorting**: Uses Haversine formula to calculate distance from map center
- **AI summaries**: Uses gpt-4o-mini via Replit AI Integrations (no API key required)

## External Dependencies

### Database
- **PostgreSQL** with Drizzle ORM for schema management
- **Neon Database** (@neondatabase/serverless) as the PostgreSQL provider
- Schema includes `landmarks` and `users` tables (users table appears to be placeholder for future auth)

### Third-Party APIs
- **Wikipedia Geosearch API**: Primary data source for landmark information
  - Uses custom User-Agent header as required by Wikipedia
  - Fetches geo-tagged Wikipedia articles within map bounds
- **OpenAI API** (via Replit AI Integrations): AI-powered landmark summaries
  - Uses gpt-4o-mini model for concise travel guide summaries

### Key NPM Packages
- `leaflet`: Interactive map rendering
- `leaflet-routing-machine`: Walking route calculation and display
- `openai`: OpenAI SDK for AI integrations
- `@tanstack/react-query`: Data fetching and caching
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- `axios`: HTTP client for Wikipedia API calls
- `wouter`: Client-side routing
- `zod`: Schema validation
- Full shadcn/ui component library with Radix UI primitives
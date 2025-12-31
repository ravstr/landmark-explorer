# Landmark Explorer

An interactive web application that displays nearby landmarks on a map using Wikipedia's geosearch API. Discover landmarks, get AI-powered travel summaries, and plan walking itineraries.

## Features

- **Interactive Map** - Explore landmarks on an OpenStreetMap-powered map with Leaflet.js
- **Wikipedia Integration** - Real-time landmark data from Wikipedia's geosearch API
- **AI Travel Summaries** - Get concise travel guide descriptions powered by OpenAI
- **Save Landmarks** - Bookmark interesting places for later
- **Category Filtering** - Filter by historic, natural, cultural, religious, or transport landmarks
- **Distance Sorting** - Sort landmarks by distance from map center using Haversine formula
- **Search** - Filter landmarks by name in real-time
- **Itinerary Planning** - Select multiple saved landmarks and generate walking routes
- **Google Maps Export** - Open single landmarks or full itineraries in Google Maps
- **Share Itineraries** - Share your planned routes via Web Share API or clipboard

## Tech Stack

### Frontend
- React with TypeScript
- Vite for build tooling
- Tailwind CSS with shadcn/ui components
- Leaflet.js for mapping
- Leaflet Routing Machine for route calculation
- TanStack React Query for data fetching
- Wouter for routing

### Backend
- Express.js with TypeScript
- Wikipedia Geosearch API integration
- OpenAI API for AI summaries
- In-memory caching with 1-minute TTL

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/ravstr/landmark-explorer.git
cd landmark-explorer

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5000`

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/landmarks` | GET | Fetch landmarks within map bounds |
| `/api/landmarks/summary` | POST | Generate AI summary for a landmark |

## Architecture

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Page components
│   │   └── lib/            # Utilities
├── server/                 # Express backend
│   ├── routes.ts           # API routes
│   └── services/           # External API integrations
└── shared/                 # Shared types and schemas
```

## Data Flow

1. Map tracks visible bounds and sends them to the backend
2. Backend queries Wikipedia's geosearch API
3. Results are cached client-side with debouncing (500ms)
4. Landmarks display as markers on map and in side panel
5. Users can save, filter, sort, and plan itineraries
6. Walking routes are calculated using OSRM via Leaflet Routing Machine

## License

MIT

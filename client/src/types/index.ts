export interface Landmark {
  pageid: number;
  title: string;
  lat: number;
  lon: number;
  description: string;
  thumbnail?: string;
  image?: string;
  url: string;
  address?: string;
  distance?: number;
  categories?: string[];
}

export interface WikipediaSearchResult {
  pageid: number;
  title: string;
  lat: number;
  lon: number;
  description: string;
  thumbnail?: string;
  url: string;
}

export interface GeolocationPosition {
  coords: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    altitude?: number | null;
    altitudeAccuracy?: number | null;
    heading?: number | null;
    speed?: number | null;
  };
  timestamp: number;
}

export interface MapBounds {
  southWest: [number, number];
  northEast: [number, number];
}

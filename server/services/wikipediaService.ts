import axios from "axios";

// Response type for API (different from database Landmark type)
export interface LandmarkResponse {
  pageid: number;
  title: string;
  lat: number;
  lon: number;
  description: string;
  thumbnail?: string;
  image?: string;
  url: string;
  categories: string[];
}

interface WikipediaGeosearchResult {
  pageid: number;
  ns: number;
  title: string;
  lat: number;
  lon: number;
  dist: number;
  primary: string;
}

interface WikipediaCategoryResult {
  title: string;
}

// Custom User-Agent as required by Wikipedia API
const WIKIPEDIA_USER_AGENT = "LandmarkExplorer/1.0 (Replit Landmark Explorer App) axios/1.8.4";

// Create axios instance with proper headers
const wikipediaAxios = axios.create({
  headers: {
    "User-Agent": WIKIPEDIA_USER_AGENT,
    "Accept": "application/json"
  }
});

// Simple in-memory cache for API responses
const cache = new Map<string, { data: LandmarkResponse[]; timestamp: number }>();
const CACHE_TTL = 60000; // 1 minute cache

/**
 * Fetch landmarks from Wikipedia based on map bounds
 */
export async function fetchWikipediaLandmarks(
  south: number,
  west: number,
  north: number,
  east: number
): Promise<LandmarkResponse[]> {
  // Create cache key from bounds (rounded to reduce cache misses for minor movements)
  const cacheKey = `${south.toFixed(3)},${west.toFixed(3)},${north.toFixed(3)},${east.toFixed(3)}`;
  
  // Check cache
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  try {
    // Step 1: Geosearch to find points of interest in the area
    const geosearchUrl = "https://en.wikipedia.org/w/api.php";
    const geosearchParams = {
      action: "query",
      list: "geosearch",
      gscoord: `${(north + south) / 2}|${(east + west) / 2}`, // Use center point
      gsradius: 10000, // 10km radius
      gslimit: 20,
      format: "json",
      origin: "*"
    };

    const geosearchResponse = await wikipediaAxios.get(geosearchUrl, { params: geosearchParams });
    
    if (!geosearchResponse.data.query?.geosearch) {
      return [];
    }
    
    const geosearchResults = geosearchResponse.data.query.geosearch as WikipediaGeosearchResult[];

    if (!geosearchResults || geosearchResults.length === 0) {
      return [];
    }

    // Extract page IDs for additional queries
    const pageIds = geosearchResults.map(result => result.pageid).join("|");

    // Step 2: Get more details about these pages in a single request
    const detailsUrl = "https://en.wikipedia.org/w/api.php";
    const detailsParams = {
      action: "query",
      pageids: pageIds,
      prop: "extracts|coordinates|pageimages|categories|info",
      exintro: true,
      explaintext: true,
      inprop: "url",
      pithumbsize: 200,
      pilimit: 20,
      cllimit: 5,
      exlimit: 20,
      format: "json",
      origin: "*"
    };

    const detailsResponse = await wikipediaAxios.get(detailsUrl, { params: detailsParams });
    const pages = detailsResponse.data.query?.pages || {};

    // Step 3: Combine the data into landmarks
    const landmarks: LandmarkResponse[] = geosearchResults.map(geoResult => {
      const pageDetails = pages[geoResult.pageid] || {};
      
      // Extract categories and clean up the titles
      const categories = pageDetails.categories 
        ? pageDetails.categories
            .map((cat: WikipediaCategoryResult) => cat.title.replace(/^Category:/, ''))
            .filter((cat: string) => 
              !cat.includes('Articles') && 
              !cat.includes('Pages') && 
              !cat.includes('coordinates') &&
              !cat.includes('CS1') &&
              !cat.includes('Use') &&
              !cat.includes('Wikipedia')
            )
            .slice(0, 3)
        : [];

      return {
        pageid: geoResult.pageid,
        title: pageDetails.title || geoResult.title,
        lat: geoResult.lat,
        lon: geoResult.lon,
        description: pageDetails.extract || "No description available",
        thumbnail: pageDetails.thumbnail?.source,
        image: pageDetails.thumbnail?.source?.replace(/\d+px/, '800px'),
        url: pageDetails.fullurl || `https://en.wikipedia.org/?curid=${geoResult.pageid}`,
        categories
      };
    });

    // Store in cache
    cache.set(cacheKey, { data: landmarks, timestamp: Date.now() });
    
    // Clean old cache entries (keep only last 50)
    if (cache.size > 50) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey) cache.delete(oldestKey);
    }

    return landmarks;
  } catch (error) {
    console.error("Error in fetchWikipediaLandmarks:", error);
    throw error;
  }
}

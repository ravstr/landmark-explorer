import { Request, Response } from "express";
import { fetchWikipediaLandmarks } from "../services/wikipediaService";

export async function getLandmarks(req: Request, res: Response) {
  try {
    // Get bounds from query parameter
    const { bounds } = req.query;
    
    if (!bounds || typeof bounds !== "string") {
      return res.status(400).json({ 
        message: "Missing or invalid bounds parameter" 
      });
    }
    
    let parsedBounds;
    try {
      parsedBounds = JSON.parse(bounds);
    } catch (error) {
      return res.status(400).json({ 
        message: "Invalid bounds format" 
      });
    }
    
    // Validate bounds format
    if (!Array.isArray(parsedBounds) || 
        parsedBounds.length !== 2 || 
        !Array.isArray(parsedBounds[0]) || 
        !Array.isArray(parsedBounds[1]) ||
        parsedBounds[0].length !== 2 ||
        parsedBounds[1].length !== 2) {
      return res.status(400).json({ 
        message: "Invalid bounds format. Expected format: [[south, west], [north, east]]" 
      });
    }
    
    const [[south, west], [north, east]] = parsedBounds;
    
    // Validate coordinate values
    if (typeof south !== 'number' || typeof west !== 'number' || 
        typeof north !== 'number' || typeof east !== 'number') {
      return res.status(400).json({ 
        message: "Invalid coordinate values" 
      });
    }
    
    // Fetch landmarks
    const landmarks = await fetchWikipediaLandmarks(south, west, north, east);
    
    res.json(landmarks);
  } catch (error) {
    console.error("Error fetching landmarks:", error);
    res.status(500).json({ 
      message: "Failed to fetch landmarks" 
    });
  }
}

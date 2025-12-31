import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { getLandmarks } from "./controllers/wikipediaController";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Landmark API endpoint
  app.get("/api/landmarks", getLandmarks);

  // AI Summary endpoint
  app.post("/api/landmarks/summary", async (req, res) => {
    try {
      const { title, description, url } = req.body;

      if (!title) {
        return res.status(400).json({ error: "Title is required" });
      }

      const prompt = `You are a helpful travel guide. Generate an engaging, concise summary (2-3 sentences) about this landmark that would make someone want to visit:

Landmark: ${title}
${description ? `Description: ${description}` : ""}
${url ? `More info: ${url}` : ""}

Focus on what makes this place interesting or unique. Be informative yet exciting.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_completion_tokens: 256,
      });

      const summary = response.choices[0]?.message?.content || "Unable to generate summary.";
      res.json({ summary });
    } catch (error) {
      console.error("Error generating summary:", error);
      res.status(500).json({ error: "Failed to generate summary" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

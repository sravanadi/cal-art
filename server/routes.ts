import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCalculationSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get recent calculations
  app.get("/api/calculations", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const calculations = await storage.getCalculations(limit);
      res.json(calculations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch calculations" });
    }
  });

  // Get calculations by type
  app.get("/api/calculations/:type", async (req, res) => {
    try {
      const { type } = req.params;
      const calculations = await storage.getCalculationsByType(type);
      res.json(calculations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch calculations" });
    }
  });

  // Save a calculation
  app.post("/api/calculations", async (req, res) => {
    try {
      const validatedData = insertCalculationSchema.parse(req.body);
      const calculation = await storage.createCalculation(validatedData);
      res.json(calculation);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to save calculation" });
      }
    }
  });

  // Delete a calculation
  app.delete("/api/calculations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteCalculation(id);
      if (deleted) {
        res.json({ message: "Calculation deleted successfully" });
      } else {
        res.status(404).json({ message: "Calculation not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete calculation" });
    }
  });

  // Get live exchange rates
  app.get("/api/exchange-rates", async (req, res) => {
    try {
      const { from, to } = req.query;
      
      // Use a free exchange rate API
      const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${from}`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch exchange rates");
      }
      
      const data = await response.json();
      const rate = data.rates[to as string];
      
      if (!rate) {
        return res.status(400).json({ message: "Invalid currency pair" });
      }
      
      res.json({
        from: from as string,
        to: to as string,
        rate,
        lastUpdated: data.date
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exchange rates" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

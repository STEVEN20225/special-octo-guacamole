import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSessionSchema, insertGoalSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Sessions endpoints
  app.post("/api/sessions", async (req, res) => {
    try {
      const sessionData = insertSessionSchema.parse(req.body);
      const session = await storage.createSession(sessionData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ error: "Invalid session data" });
    }
  });

  app.get("/api/sessions", async (req, res) => {
    try {
      const sessions = await storage.getUserSessions("demo-user");
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.patch("/api/sessions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const session = await storage.updateSession(id, updates);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to update session" });
    }
  });

  app.delete("/api/sessions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteSession(id);
      if (!deleted) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete session" });
    }
  });

  // Goals endpoints
  app.post("/api/goals", async (req, res) => {
    try {
      const goalData = insertGoalSchema.parse(req.body);
      const goal = await storage.createGoal(goalData);
      res.json(goal);
    } catch (error) {
      res.status(400).json({ error: "Invalid goal data" });
    }
  });

  app.get("/api/goals", async (req, res) => {
    try {
      const goals = await storage.getUserGoals("demo-user");
      res.json(goals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.patch("/api/goals/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const goal = await storage.updateGoal(id, updates);
      if (!goal) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.json(goal);
    } catch (error) {
      res.status(500).json({ error: "Failed to update goal" });
    }
  });

  app.delete("/api/goals/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteGoal(id);
      if (!deleted) {
        return res.status(404).json({ error: "Goal not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete goal" });
    }
  });

  // Analytics endpoints
  app.get("/api/analytics/today", async (req, res) => {
    try {
      const sessions = await storage.getUserSessions("demo-user");
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const todaySessions = sessions.filter(session => {
        const sessionDate = new Date(session.startTime);
        sessionDate.setHours(0, 0, 0, 0);
        return sessionDate.getTime() === today.getTime();
      });

      const analytics = {
        totalTime: todaySessions.reduce((sum, session) => sum + session.duration, 0),
        sessionCount: todaySessions.length,
        activitiesBreakdown: todaySessions.reduce((acc, session) => {
          acc[session.activity] = (acc[session.activity] || 0) + session.duration;
          return acc;
        }, {} as Record<string, number>),
        sessions: todaySessions
      };

      res.json(analytics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  app.get("/api/analytics/week", async (req, res) => {
    try {
      const sessions = await storage.getUserSessions("demo-user");
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      
      const weekSessions = sessions.filter(session => 
        new Date(session.startTime) >= oneWeekAgo
      );

      const analytics = {
        totalTime: weekSessions.reduce((sum, session) => sum + session.duration, 0),
        sessionCount: weekSessions.length,
        activitiesBreakdown: weekSessions.reduce((acc, session) => {
          acc[session.activity] = (acc[session.activity] || 0) + session.duration;
          return acc;
        }, {} as Record<string, number>),
        dailyBreakdown: weekSessions.reduce((acc, session) => {
          const date = new Date(session.startTime).toISOString().split('T')[0];
          acc[date] = (acc[date] || 0) + session.duration;
          return acc;
        }, {} as Record<string, number>)
      };

      res.json(analytics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch weekly analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Ensure the local dev process reads the environment variables injection.
const apiKey = process.env.GEMINI_API_KEY;

const ai = apiKey
  ? new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middlewares for parsing incoming requests
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // --- API ROUTE: Backlog Plan Generator ---
  app.post("/api/gemini/backlog-burner", async (req, res) => {
    try {
      if (!ai) {
        return res.status(500).json({
          error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
        });
      }

      const { subjects, targetDays, hoursPerDay, studentClass, extraContext } = req.body;

      if (!subjects || !targetDays || !hoursPerDay) {
        return res.status(400).json({ error: "Missing required inputs: subjects, targetDays, and hoursPerDay are mandatory." });
      }

      const prompt = `
        You are an elite JEE Coach who understands the struggles of Class 11, Class 12, and Dropper students.
        Create the ultimate high-efficiency Backlog Burner plan to clear the specified backlog subjects.
        
        INPUT DETAILS:
        - Backlog Subjects/Chapters: ${JSON.stringify(subjects)}
        - Allocated Target Days: ${targetDays} days
        - Devoted Hours per day to backlog: ${hoursPerDay} hours/day
        - Student Prep Year: ${studentClass || "JEE Aspirant"}
        - Additional student circumstances: ${extraContext || "None"}

        CRITICAL SYLLABUS DIRECTIVES (LATEST RATIONALIZED NTA SYLLABUS):
        - Strictly exclude topics that are removed from the modern JEE syllabus.
        - For Physics: Carnot engine efficiency, Potentiometer, Junction transistors, communication systems, and Doppler effect are fully removed. Keep current electricity, kinematics, electromagnetism, modern physics, and experimental skills (vernier calipers, screw gauge, etc.).
        - For Chemistry: Solid State, States of Matter (Gaseous), s-block elements, Metallurgy, Polymers, Chemistry in Everyday life, and Environmental chemistry are fully deleted. Emphasize GOC, Ionic Equilibrium, Chemical bonding, Coordination compounds, Biomolecules, and practical salt analyses.
        - For Mathematics: Mathematical induction, Mathematical reasoning, and Planes in analytical 3D space are fully removed. Under 3D only lines are retained. Under conics and circles, tangents and normal equations are removed. Under sequences, AGP series sums are removed. Focus on matrices, determinants, probability, vector lines, and calculus limits.

        INSTRUCTIONS:
        1. Break down the backlog topics into high-impact, realistic daily chunks.
        2. Keep the advice deeply tactical (e.g., focus on solving Class 11 mechanics PYQs rather than high-level theory).
        3. Format the response strictly matching the schema.
        4. Make the Tone motivating, realistic, and tailored strictly to JEE-level toughness. Prevent burnout. Include a Gen Z-friendly, cool, elite mindset overview.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              duration: { type: Type.STRING },
              overview: { type: Type.STRING, description: "A high-level encouraging, cool, elite strategic planner summary for clearing this backlog without burning out." },
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timeline: { type: Type.STRING, description: "e.g., Days 1-10, Week 2, etc." },
                    target: { type: Type.STRING, description: "Milestone goal." }
                  }
                }
              },
              dailyTasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    day: { type: Type.INTEGER, description: "The plan day number." },
                    subject: { type: Type.STRING, description: "Physics, Chemistry, or Mathematics." },
                    topicName: { type: Type.STRING, description: "Specific sub-concept or chapter." },
                    microActions: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING, description: "Highly actionable micro-steps, e.g., Read brief short notes formula page, Solve 10 PYQs 2019-2024, Draw concept map." }
                    },
                    timeEstimateMinutes: { type: Type.INTEGER, description: "Estimated focus time required for this day." }
                  }
                }
              }
            },
            required: ["title", "duration", "overview", "milestones", "dailyTasks"]
          }
        }
      });

      const responseText = response.text || "{}";
      const plan = JSON.parse(responseText.trim());
      res.json(plan);
    } catch (error: any) {
      console.error("Backlog burner generation failed:", error);
      res.status(500).json({ error: error?.message || "Internal Server Error in generating Backlog Burner profile." });
    }
  });

  // --- API ROUTE: Smart Motivation Quote ---
  app.post("/api/gemini/quote", async (req, res) => {
    try {
      if (!ai) {
        // Fallback premium quote if API key is not yet present
        return res.json({
          text: "Consistency beats raw talent every single day. Rest, refuel, but don’t quit.",
          author: "JEEFlow Core"
        });
      }

      const { mood } = req.body;

      const prompt = `
        You are a highly premium, elite study coach. Provide a single, short, impactful motivation quote for a Indian JEE aspirant (preparing for IIT-JEE, Joint Entrance Examination) who feels ${mood || 'tired or unfocused'}.
        Ensure the tone is supportive, elegant, realistic, and elite (no cheesy or cringey quotes, just honest engineering-student energy). 
        Maximum 20 words.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              author: { type: Type.STRING }
            },
            required: ["text", "author"]
          }
        }
      });

      const responseText = response.text || "{}";
      const data = JSON.parse(responseText.trim());
      res.json(data);
    } catch (error) {
      res.json({
        text: "The hard work you do when no one is watching is what puts you ahead. Keep moving.",
        author: "JEEFlow Core"
      });
    }
  });

  // --- Express / Vite Integration Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[JEEFlow Backend] server running on port ${PORT}`);
  });
}

startServer();

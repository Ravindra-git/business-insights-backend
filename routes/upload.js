import express from "express";
import { upload } from "../middleware/upload.js";
import { parseFile } from "../utils/parseFile.js";
import { generateSummary } from "../utils/generateSummary.js";
import { analyzeData } from "../utils/analyzeData.js";
import { askLLM } from "../services/ollamaService.js";

const router = express.Router();

/**
 * POST /upload
 * Handles file upload, parsing, and initial analysis
 */
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ 
        success: false,
        error: "No file uploaded" 
      });
    }

    // Parse file
    const parsedData = await parseFile(file);
    if (!parsedData) {
      return res.status(400).json({ 
        success: false,
        error: "Failed to parse file content" 
      });
    }

    // Generate summary
    const summary = generateSummary(parsedData, file.originalname);

    // Generate analytics for structured data
    let analytics = null;
    if (Array.isArray(parsedData)) {
      try {
        analytics = analyzeData(parsedData);
      } catch (analyticsErr) {
        console.warn("Analytics generation failed:", analyticsErr.message);
        // Don't fail the upload if analytics fail
      }
    }

    res.json({
      success: true,
      summary,
      fullContent: typeof parsedData === "string" ? parsedData : null,
      analytics,
      rawData: Array.isArray(parsedData) ? parsedData : null,
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ 
      success: false,
      error: `File parsing failed: ${err.message}` 
    });
  }
});

/**
 * POST /ask
 * Processes user question about uploaded data via LLM
 */
router.post("/ask", async (req, res) => {
  try {
    const { summary, question, fullContent } = req.body;

    // Validation
    if (!summary) {
      return res.status(400).json({ 
        success: false,
        error: "File summary is required" 
      });
    }

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({ 
        success: false,
        error: "A valid question is required" 
      });
    }

    // Call LLM
    const answer = await askLLM(summary, question, fullContent || "");

    if (!answer) {
      return res.status(500).json({ 
        success: false,
        error: "Failed to generate response from LLM" 
      });
    }

    res.json({
      success: true,
      answer,
    });
  } catch (err) {
    console.error("LLM request error:", err);
    res.status(500).json({ 
      success: false,
      error: `LLM request failed: ${err.message}` 
    });
  }
});

export default router;
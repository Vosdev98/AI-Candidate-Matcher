import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { createRequire } from 'module';
import Anthropic from '@anthropic-ai/sdk';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});
const client = new Anthropic();

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());

const SYSTEM_PROMPT = `You are a healthcare staffing match analyzer. Given a candidate resume and a job description, analyze the fit and return ONLY a valid JSON object (no markdown, no explanation outside JSON) with this exact structure:
{
  "match_score": <integer 0-100>,
  "matched_requirements": [<string>, ...],
  "missing_requirements": [<string>, ...],
  "risk_flags": [<string>, ...],
  "reasoning": "<2-3 sentence explanation of the score>"
}

Base your scoring on: required certifications, clinical specialties, years of experience, EMR system proficiency, license state match, and shift availability. Be specific — reference actual details from the resume and job description in your matched/missing arrays.`;

app.post('/api/match', upload.single('candidateResume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume file uploaded.' });
    }

    const jobDescription = req.body.jobDescription;
    if (!jobDescription || !jobDescription.trim()) {
      return res.status(400).json({ error: 'Job description is required.' });
    }

    let resumeText;
    try {
      const pdfData = await pdfParse(req.file.buffer);
      resumeText = pdfData.text;
    } catch {
      return res.status(400).json({ error: 'Failed to parse PDF. Please ensure the file is a valid PDF.' });
    }

    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({ error: 'Could not extract text from PDF. The file may be scanned or image-based.' });
    }

    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `CANDIDATE RESUME:\n${resumeText}\n\nJOB DESCRIPTION:\n${jobDescription}`,
        },
      ],
    });

    let responseText = message.content[0].text;
    responseText = responseText.replace(/```(?:json)?\n?/g, '').replace(/```\n?/g, '').trim();

    let matchData;
    try {
      matchData = JSON.parse(responseText);
    } catch {
      return res.status(500).json({ error: 'Failed to parse AI response. Please try again.' });
    }

    if (
      typeof matchData.match_score !== 'number' ||
      !Array.isArray(matchData.matched_requirements) ||
      !Array.isArray(matchData.missing_requirements) ||
      !Array.isArray(matchData.risk_flags) ||
      typeof matchData.reasoning !== 'string'
    ) {
      return res.status(500).json({ error: 'AI returned an unexpected response format. Please try again.' });
    }

    res.json(matchData);
  } catch (err) {
    console.error('API error:', err);
    if (err.status === 401) {
      return res.status(500).json({ error: 'Invalid API key. Please check your ANTHROPIC_API_KEY.' });
    }
    res.status(500).json({ error: 'An unexpected error occurred. Please try again.' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

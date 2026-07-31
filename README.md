# Candidate Match Analyzer

AI-powered candidate-to-job match scoring for healthcare staffing. Upload a resume and paste a job description to receive a structured match analysis.

## Setup

```bash
cd candidate-matcher
npm install
cp .env.example .env
# Add your Anthropic API key to .env
npm start
```

Then open **http://localhost:5173** in your browser.

## Running

`npm start` launches both servers concurrently:
- Express API on `http://localhost:3001`
- React frontend (Vite) on `http://localhost:5173`

## Match Score Criteria

Scores are weighted across six dimensions:

| Dimension | What's evaluated |
|---|---|
| **Certifications** | Required licenses (RN, LPN, CNA, CRNA, etc.) present on resume |
| **Clinical specialties** | ICU, ER, OR, NICU, L&D, and other unit-specific experience |
| **Years of experience** | Total years and specialty-specific experience vs. requirement |
| **EMR proficiency** | Epic, Cerner, Meditech, etc. matching between resume and JD |
| **License state** | Active license in the state where the position is located |
| **Shift availability** | Day/night/weekend availability matching |

**Score bands:**
- **75–100** — Strong match (green) — candidate meets most or all key requirements
- **50–74** — Partial match (yellow) — candidate meets some requirements; gaps exist
- **0–49** — Poor match (red) — significant missing requirements or risk factors

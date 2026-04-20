# Resume Screening AI

An AI-powered resume screening web app built with **Python Flask** and **Google Gemini** (free tier). Designed as a beginner-friendly portfolio project for third-year undergraduates and interns.

---
![Website Image](assets/resume.png)

## What It Does

Paste a job description and a candidate's resume — the app uses Google Gemini AI to return:

- Overall match score (0–100%)
- Scores for skills, experience, and education
- A hiring verdict: **Shortlist**, **Maybe**, or **Reject**
- Matched and missing skills
- Strengths, gaps, and a final recommendation

---

## Project Structure

```
resume_screener/
│
├── app.py                  ← Flask backend (main file)
├── requirements.txt        ← Python dependencies
├── .env.example            ← Template for your API key
├── .env                    ← Your actual API key (DO NOT commit)
├── .gitignore              ← Keeps .env out of Git
│
├── templates/
│   └── index.html          ← Frontend HTML page
│
└── static/
    ├── css/
    │   └── style.css       ← Styling
    └── js/
        └── main.js         ← Frontend JavaScript
```

---

## Setup Guide (Step by Step)

### Step 1 — Get a free Gemini API key

1. Go to https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click **Create API key**
4. Copy the key (starts with `AIza...`)

> The free tier gives you generous usage limits — no credit card needed.

---

### Step 2 — Download or clone the project

If you have Git installed:
```bash
git clone https://github.com/yourusername/resume-screener.git
cd resume-screener
```

Or just download and unzip the folder, then open a terminal inside it.

---

### Step 3 — Create a virtual environment

A virtual environment keeps your project's packages separate from the rest of your computer.

**On Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**On Mac / Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

You should see `(venv)` appear at the start of your terminal line. This means it's active.

---

### Step 4 — Install dependencies

```bash
pip install -r requirements.txt
```

This installs Flask, the Gemini SDK, and python-dotenv.

---

### Step 5 — Add your API key

Create a file called `.env` in the project root (same folder as `app.py`):

```bash
# On Windows
copy .env.example .env

# On Mac / Linux
cp .env.example .env
```

Then open `.env` in any text editor and replace `your_api_key_here` with your actual key:

```
GEMINI_API_KEY=AIzaSyAbc123YourActualKeyHere
```

> **Important:** Never share this file or commit it to GitHub. The `.gitignore` already excludes it.

---

### Step 6 — Run the app

```bash
python app.py
```

You should see:
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

Open your browser and go to: **http://localhost:5000**

---

## How to Use the App

1. Paste a job description into the left box
2. Paste a candidate's resume text into the right box
3. Click **Analyze Resume Match**
4. Wait 3–5 seconds — Gemini AI returns the full analysis

---

## API Endpoint Reference

The Flask backend exposes these endpoints:

### `GET /`
Returns the main HTML page.

### `POST /analyze`
Analyzes a resume against a job description.

**Request body (JSON):**
```json
{
  "job_description": "We are hiring a Python developer...",
  "resume_text": "Jane Doe, 3 years Python experience..."
}
```

**Response (JSON):**
```json
{
  "success": true,
  "scores": {
    "overall": 78,
    "skills": 80,
    "experience": 75,
    "education": 70
  },
  "verdict": "Shortlist",
  "matched_skills": ["Python", "Flask", "REST APIs"],
  "missing_skills": ["Docker", "AWS"],
  "strengths": "Strong Python and backend skills...",
  "gaps": "No cloud experience mentioned...",
  "recommendation": "Recommend for technical interview."
}
```

### `GET /health`
Health check — useful if you deploy this.
```json
{ "status": "ok", "api_key_set": true }
```

---

## Testing with curl (Optional)

If you want to test the API directly from the terminal:

```bash
curl -X POST http://localhost:5000/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "job_description": "Looking for a Python developer with Flask and SQL experience.",
    "resume_text": "John Smith. Skills: Python, Flask, PostgreSQL, REST APIs. 2 years at ABC Corp."
  }'
```

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `ModuleNotFoundError: No module named 'flask'` | Make sure your virtual environment is activated and you ran `pip install -r requirements.txt` |
| `GEMINI_API_KEY not set` | Check that your `.env` file exists and has the correct key |
| `403 Forbidden` from Gemini | Your API key may be invalid — double-check it at aistudio.google.com |
| `Address already in use` | Port 5000 is busy. Run `python app.py` with `port=5001` in app.py |
| Page loads but button does nothing | Open browser DevTools (F12) → Console tab — check for errors |

---

## How It Works (for your CV / interviews)

```
User fills form
      ↓
Browser sends POST /analyze (JSON) to Flask
      ↓
Flask validates the input
      ↓
Flask calls Google Gemini API with a structured prompt
      ↓
Gemini returns a JSON response with scores and feedback
      ↓
Flask parses and sends the result back to the browser
      ↓
JavaScript renders scores, charts, and feedback on the page
```

### Key concepts used:
- **REST API design** — POST endpoint that accepts and returns JSON
- **Prompt engineering** — instructing an LLM to return structured JSON output
- **Environment variables** — keeping secrets out of code
- **MVC-like structure** — separating backend logic, templates, and static files
- **Error handling** — validating inputs and catching API failures gracefully

---

## What to Say on Your CV

> **Resume Screening AI** — Developed a full-stack AI web application using Python Flask and Google Gemini API that parses job descriptions and resumes, generates multi-dimensional match scores (skills, experience, education), and produces structured hiring recommendations. Applied prompt engineering techniques to enforce JSON-structured LLM outputs and implemented RESTful API design principles.

---

## License

MIT — free to use, modify, and include in your portfolio.

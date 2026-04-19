"""
Resume Screening AI - Flask Backend (FREE VERSION - NO API)

Author: Aathika
"""

import os
import io
import json
import re
from flask import Flask, render_template, request, jsonify
import pdfplumber
from docx import Document as DocxDocument

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

ALLOWED_EXTENSIONS = {"pdf", "docx", "txt"}


# ═══════════════════════════════════════════════════════════════════════
# FILE HELPERS
# ═══════════════════════════════════════════════════════════════════════

def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def extract_text_from_pdf(file_bytes):
    text_parts = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            if page.extract_text():
                text_parts.append(page.extract_text())
    return "\n".join(text_parts).strip()


def extract_text_from_docx(file_bytes):
    doc = DocxDocument(io.BytesIO(file_bytes))
    return "\n".join([p.text for p in doc.paragraphs if p.text.strip()])


def extract_text_from_file(file_bytes, filename):
    ext = filename.rsplit(".", 1)[1].lower()

    if ext == "pdf":
        return extract_text_from_pdf(file_bytes)
    elif ext == "docx":
        return extract_text_from_docx(file_bytes)
    elif ext == "txt":
        return file_bytes.decode("utf-8", errors="ignore")
    else:
        raise ValueError("Unsupported file type")


# ═══════════════════════════════════════════════════════════════════════
# FREE AI ENGINE (NO API)
# ═══════════════════════════════════════════════════════════════════════

def free_resume_ai(job_description, resume_text):

    # Normalize text
    job_words = set(re.findall(r"\w+", job_description.lower()))
    resume_words = set(re.findall(r"\w+", resume_text.lower()))

    # Skill matching
    matched_skills = list(job_words.intersection(resume_words))
    missing_skills = list(job_words - resume_words)

    skill_score = int((len(matched_skills) / len(job_words)) * 100) if job_words else 0

    # Experience detection
    years = re.findall(r"(\d+)\s+years?", resume_text.lower())
    experience_score = min(int(max(years)) * 10, 100) if years else 50

    # Education heuristic
    education_keywords = ["bsc", "msc", "degree", "university", "college"]
    education_score = 70 if any(word in resume_text.lower() for word in education_keywords) else 50

    # Overall score
    overall_score = int((skill_score * 0.5) + (experience_score * 0.3) + (education_score * 0.2))

    # Verdict
    if overall_score >= 75:
        verdict = "Shortlist"
    elif overall_score >= 50:
        verdict = "Maybe"
    else:
        verdict = "Reject"

    return {
        "candidate_name": "Detected Candidate",
        "overall_score": overall_score,
        "skills_match": skill_score,
        "experience_match": experience_score,
        "education_match": education_score,
        "verdict": verdict,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "strengths": "Strong keyword match between resume and job description",
        "gaps": "Some missing required job keywords",
        "recommendation": "Good candidate for further manual review"
    }


# ═══════════════════════════════════════════════════════════════════════
# ROUTES
# ═══════════════════════════════════════════════════════════════════════

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/extract-text", methods=["POST"])
def extract_text():
    file = request.files.get("cv_file")

    if not file:
        return jsonify({"error": "No file uploaded"}), 400

    try:
        text = extract_text_from_file(file.read(), file.filename)
        return jsonify({"success": True, "text": text})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json()

    job_description = data.get("job_description", "")
    resume_text = data.get("resume_text", "")

    if not job_description or not resume_text:
        return jsonify({"error": "Missing input"}), 400

    result = free_resume_ai(job_description, resume_text)

    return jsonify({
        "success": True,
        "candidate_name": result["candidate_name"],
        "scores": {
            "overall": result["overall_score"],
            "skills": result["skills_match"],
            "experience": result["experience_match"],
            "education": result["education_match"]
        },
        "verdict": result["verdict"],
        "matched_skills": result["matched_skills"],
        "missing_skills": result["missing_skills"],
        "strengths": result["strengths"],
        "gaps": result["gaps"],
        "recommendation": result["recommendation"]
    })


@app.route("/health")
def health():
    return jsonify({"status": "ok", "mode": "FREE_NO_API"})


if __name__ == "__main__":
    app.run(debug=True)
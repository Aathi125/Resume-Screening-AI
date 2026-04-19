/**
 * main.js — Resume Screener Frontend
 * Handles file upload, text extraction, and AI analysis.
 */

// ── State ────────────────────────────────────────────────────────────────────
let extractedResumeText = "";   // text from uploaded file
let manualMode = false;          // true when user chose to paste manually

// ── Character counter for job description ────────────────────────────────────
document.getElementById("jobDesc").addEventListener("input", function () {
  document.getElementById("jobCharCount").textContent = this.value.length + " characters";
});


// ══════════════════════════════════════════════════════════════════════════════
// FILE UPLOAD HANDLERS
// ══════════════════════════════════════════════════════════════════════════════

function handleDragOver(event) {
  event.preventDefault();
  document.getElementById("uploadZone").classList.add("dragover");
}

function handleDragLeave(event) {
  document.getElementById("uploadZone").classList.remove("dragover");
}

function handleDrop(event) {
  event.preventDefault();
  document.getElementById("uploadZone").classList.remove("dragover");
  const file = event.dataTransfer.files[0];
  if (file) uploadFile(file);
}

function handleFileSelect(file) {
  if (file) uploadFile(file);
}

async function uploadFile(file) {
  // Validate file type
  const allowed = ["application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain"];
  const ext = file.name.split(".").pop().toLowerCase();

  if (!["pdf", "docx", "txt"].includes(ext)) {
    showError("Unsupported file type. Please upload a PDF, DOCX, or TXT file.");
    return;
  }

  // Validate file size (5 MB max)
  if (file.size > 5 * 1024 * 1024) {
    showError("File too large. Maximum size is 5 MB.");
    return;
  }

  // Show uploading state in the zone
  const uploadZone = document.getElementById("uploadZone");
  uploadZone.innerHTML = `
    <div class="upload-icon">⏳</div>
    <p class="upload-title">Extracting text<span class="dots"></span></p>
    <p class="upload-sub">${file.name}</p>
  `;

  // Send file to Flask /extract-text endpoint
  const formData = new FormData();
  formData.append("cv_file", file);

  try {
    const response = await fetch("/extract-text", {
      method: "POST",
      body: formData
    });
    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to extract text from file.");
    }

    // Store extracted text
    extractedResumeText = data.text;

    // Show file status bar
    document.getElementById("fileName").textContent  = data.filename;
    document.getElementById("fileChars").textContent = data.char_count + " chars extracted";
    document.getElementById("fileStatus").style.display = "flex";

    // Put text into the hidden preview textarea
    document.getElementById("resumeText").value = data.text;
    document.getElementById("extractedPreview").style.display = "block";

    // Restore the upload zone (smaller, success state)
    uploadZone.innerHTML = `
      <div class="upload-icon">✓</div>
      <p class="upload-title">File loaded successfully</p>
      <p class="upload-sub">Drop another file or <label class="upload-btn" for="cvFileInput" style="padding:4px 12px;font-size:12px;">Browse</label></p>
      <input type="file" id="cvFileInput" accept=".pdf,.docx,.txt" style="display:none" onchange="handleFileSelect(this.files[0])" />
    `;

    hideError();

  } catch (err) {
    showError(err.message);
    resetUploadZone();
  }
}

function resetUploadZone() {
  document.getElementById("uploadZone").innerHTML = `
    <div class="upload-icon">⬆</div>
    <p class="upload-title">Drag & drop your CV here</p>
    <p class="upload-sub">PDF, DOCX, or TXT · Max 5MB</p>
    <label class="upload-btn" for="cvFileInput">Browse file</label>
    <input type="file" id="cvFileInput" accept=".pdf,.docx,.txt" style="display:none"
           onchange="handleFileSelect(this.files[0])" />
  `;
}

function removeFile() {
  extractedResumeText = "";
  document.getElementById("fileStatus").style.display    = "none";
  document.getElementById("extractedPreview").style.display = "none";
  document.getElementById("resumeText").value            = "";
  resetUploadZone();
}

function togglePreview() {
  const textarea = document.getElementById("resumeText");
  const btn      = document.getElementById("previewToggleBtn");
  if (textarea.style.display === "none") {
    textarea.style.display = "block";
    btn.textContent = "Hide";
  } else {
    textarea.style.display = "none";
    btn.textContent = "Show";
  }
}

function toggleManualPaste() {
  manualMode = !manualMode;
  const manualArea = document.getElementById("resumeManual");
  const btn        = document.getElementById("fallbackBtn");
  if (manualMode) {
    manualArea.style.display = "block";
    btn.textContent = "✕ Close manual paste";
    // Clear file upload state
    extractedResumeText = "";
    document.getElementById("fileStatus").style.display    = "none";
    document.getElementById("extractedPreview").style.display = "none";
    resetUploadZone();
  } else {
    manualArea.style.display = "none";
    btn.textContent = "✏ Paste text manually instead";
  }
}


// ══════════════════════════════════════════════════════════════════════════════
// ANALYZE
// ══════════════════════════════════════════════════════════════════════════════

async function analyzeResume() {
  const jobDesc = document.getElementById("jobDesc").value.trim();

  // Get resume text from whichever source the user used
  let resumeText = manualMode
    ? document.getElementById("resumeManual").value.trim()
    : extractedResumeText || document.getElementById("resumeText").value.trim();

  // Validate
  if (!jobDesc) {
    showError("Please paste a job description.");
    return;
  }
  if (!resumeText) {
    showError("Please upload a CV file or paste resume text manually.");
    return;
  }
  if (jobDesc.length < 50) {
    showError("Job description is too short. Please add more detail.");
    return;
  }
  if (resumeText.length < 50) {
    showError("Resume text is too short. Please add more detail.");
    return;
  }

  setLoading(true);
  hideError();
  hideResults();

  try {
    const response = await fetch("/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        job_description: jobDesc,
        resume_text:     resumeText
      })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Unknown error from server.");
    }

    displayResults(data);

  } catch (err) {
    showError("Error: " + err.message);
  } finally {
    setLoading(false);
  }
}


// ══════════════════════════════════════════════════════════════════════════════
// DISPLAY RESULTS
// ══════════════════════════════════════════════════════════════════════════════

function displayResults(data) {
  // Candidate name
  document.getElementById("candidateName").textContent =
    data.candidate_name || "Unknown";

  // Scores
  setScore("Overall",    data.scores.overall);
  setScore("Skills",     data.scores.skills);
  setScore("Experience", data.scores.experience);
  setScore("Education",  data.scores.education);

  // Verdict badge
  const badge = document.getElementById("verdictBadge");
  badge.textContent = data.verdict;
  badge.className   = "verdict-badge verdict-" + data.verdict.toLowerCase();

  // Skills tags
  renderTags("matchedSkills", data.matched_skills || [], "tag-matched");
  renderTags("missingSkills", data.missing_skills || [], "tag-missing");

  // Feedback
  document.getElementById("feedbackStrengths").textContent      = data.strengths;
  document.getElementById("feedbackGaps").textContent           = data.gaps;
  document.getElementById("feedbackRecommendation").textContent = data.recommendation;

  // Show results with fade
  const resultsEl = document.getElementById("results");
  resultsEl.style.display  = "block";
  resultsEl.style.opacity  = "0";
  setTimeout(() => {
    resultsEl.style.transition = "opacity 0.4s";
    resultsEl.style.opacity    = "1";
  }, 10);

  resultsEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

function setScore(name, value) {
  const n = parseInt(value) || 0;
  document.getElementById("score" + name).textContent = n + "%";

  const bar = document.getElementById("bar" + name);
  bar.style.width = n + "%";

  const color = n >= 70 ? "#22c55e" : n >= 45 ? "#f59e0b" : "#ef4444";
  bar.style.background = color;
  document.getElementById("score" + name).style.color = color;
}

function renderTags(containerId, skills, cssClass) {
  const container = document.getElementById(containerId);
  if (!skills || skills.length === 0) {
    container.innerHTML = '<span style="color:#8b8fa8;font-size:13px;">None identified</span>';
    return;
  }
  container.innerHTML = skills.map(s => `<span class="tag ${cssClass}">${s}</span>`).join("");
}


// ══════════════════════════════════════════════════════════════════════════════
// UI HELPERS
// ══════════════════════════════════════════════════════════════════════════════

function setLoading(show) {
  document.getElementById("loading").style.display = show ? "flex" : "none";
  const btn = document.getElementById("analyzeBtn");
  btn.disabled = show;
  btn.querySelector(".btn-text").textContent = show ? "Analyzing..." : "Analyze Resume Match";
}

function showError(message) {
  const box = document.getElementById("errorBox");
  document.getElementById("errorText").textContent = message;
  box.style.display = "flex";
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hideError()   { document.getElementById("errorBox").style.display   = "none"; }
function hideResults() { document.getElementById("results").style.display    = "none"; }

function resetForm() {
  document.getElementById("jobDesc").value    = "";
  document.getElementById("jobCharCount").textContent = "0 characters";
  extractedResumeText = "";
  manualMode = false;
  document.getElementById("resumeManual").style.display = "none";
  document.getElementById("fallbackBtn").textContent    = "✏ Paste text manually instead";
  removeFile();
  hideResults();
  hideError();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

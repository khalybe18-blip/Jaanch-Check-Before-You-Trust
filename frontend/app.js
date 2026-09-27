/**
 * Jaanch — Frontend Application Logic (Redesigned & Themeable)
 * Pure Vanilla JavaScript: Theme Management, Multimodal Verification, Speech API, Progressive Disclosure.
 */

// ---------------------------------------------------------------------------
// SVG Icon Helpers (Zero Emojis)
// ---------------------------------------------------------------------------
const ICONS = {
  checkCircle: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
  xCircle: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
  alertTriangle: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  alertOctagon: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  shieldCheck: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
  scale: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M16 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zM7 21h10M12 3v18M3 7h18"/></svg>`,
  helpCircle: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  userCheck: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>`,
  flag: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
  check: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
  chevronDown: `<svg class="accordion-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`,
  bookOpen: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
  search: `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`
};

function getVerdictIcon(type) {
  switch (type) {
    case "check-circle": return ICONS.checkCircle;
    case "scale": return ICONS.scale;
    case "help-circle": return ICONS.helpCircle;
    case "x-circle": return ICONS.xCircle;
    case "user-check": return ICONS.userCheck;
    default: return ICONS.scale;
  }
}

function getRiskIcon(type) {
  switch (type) {
    case "shield-check": return ICONS.shieldCheck;
    case "alert-triangle": return ICONS.alertTriangle;
    case "alert-octagon": return ICONS.alertOctagon;
    default: return ICONS.shieldCheck;
  }
}

// ---------------------------------------------------------------------------
// App State
// ---------------------------------------------------------------------------
const state = {
  theme: "light",
  currentTab: "text", // "text" | "image"
  selectedImageFile: null,
  selectedImageDataUrl: null,
  isRecording: false,
  recognition: null,
  progressInterval: null,
  currentResultData: null
};

// ---------------------------------------------------------------------------
// DOM Elements
// ---------------------------------------------------------------------------
const elements = {
  // Theme & Banner
  themeToggleBtn: document.getElementById("theme-toggle-btn"),
  backendStatus: document.getElementById("backend-status"),

  // Modal
  btnHowItWorks: document.getElementById("btn-how-it-works"),
  modalHowItWorks: document.getElementById("modal-how-it-works"),
  btnModalClose: document.getElementById("btn-modal-close"),
  btnModalOk: document.getElementById("btn-modal-ok"),

  // Tabs
  tabText: document.getElementById("tab-text"),
  tabImage: document.getElementById("tab-image"),
  panelText: document.getElementById("panel-text"),
  panelImage: document.getElementById("panel-image"),

  // Text Mode
  claimText: document.getElementById("claim-text"),
  btnClearText: document.getElementById("btn-clear-text"),
  charCount: document.getElementById("char-count"),
  btnMic: document.getElementById("btn-mic"),
  micIcon: document.getElementById("mic-icon"),
  micText: document.getElementById("mic-text"),
  micStatusMsg: document.getElementById("mic-status-msg"),
  samplesContainer: document.getElementById("samples-pills-container"),

  // Image Mode
  dropZone: document.getElementById("drop-zone"),
  imageFileInput: document.getElementById("image-file-input"),
  dropZoneIdle: document.getElementById("drop-zone-idle"),
  dropZonePreview: document.getElementById("drop-zone-preview"),
  previewImage: document.getElementById("preview-image"),
  previewFilename: document.getElementById("preview-filename"),
  previewFilesize: document.getElementById("preview-filesize"),
  btnReplaceFile: document.getElementById("btn-replace-file"),
  btnRemoveFile: document.getElementById("btn-remove-file"),

  // Common Controls
  languageSelect: document.getElementById("language-select"),
  btnSubmit: document.getElementById("btn-submit"),
  btnSubmitText: document.getElementById("btn-submit-text"),

  // Error Banner
  errorBanner: document.getElementById("error-banner"),
  errorTitle: document.getElementById("error-title"),
  errorMsg: document.getElementById("error-msg"),
  btnCloseError: document.getElementById("btn-close-error"),

  // Loading State
  loadingCard: document.getElementById("loading-card"),
  loadingTitle: document.getElementById("loading-title"),
  loadingStepDesc: document.getElementById("loading-step-desc"),
  progressBar: document.getElementById("progress-bar"),
  step1: document.getElementById("step-1"),
  step2: document.getElementById("step-2"),
  step3: document.getElementById("step-3"),
  step4: document.getElementById("step-4"),
  step1Text: document.getElementById("step-1-text"),
  step2Text: document.getElementById("step-2-text"),

  // Results Section
  resultsSection: document.getElementById("results-section"),
  claimsCountBadge: document.getElementById("claims-count-badge"),
  sourceTypeBadge: document.getElementById("source-type-badge"),
  btnNewCheck: document.getElementById("btn-new-check"),
  imageSplitView: document.getElementById("image-split-view"),
  resultPreviewImage: document.getElementById("result-preview-image"),
  drawerToggle: document.getElementById("drawer-toggle"),
  extractedTextContent: document.getElementById("extracted-text-content"),
  overallSummaryText: document.getElementById("overall-summary-text"),
  claimsList: document.getElementById("claims-list"),

  // WhatsApp Card
  whatsappCard: document.getElementById("whatsapp-card"),
  whatsappReplyText: document.getElementById("whatsapp-reply-text"),
  btnCopyWa: document.getElementById("btn-copy-wa"),
  copyBtnIcon: document.getElementById("copy-btn-icon"),
  copyBtnText: document.getElementById("copy-btn-text"),
  btnShareWa: document.getElementById("btn-share-wa"),

  // Toast
  toast: document.getElementById("toast"),
  toastIcon: document.getElementById("toast-icon"),
  toastMsg: document.getElementById("toast-msg")
};

// ---------------------------------------------------------------------------
// Initialization
// ---------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initHealthCheck();
  initSamplePills();
  initTabs();
  initTextarea();
  initSpeechRecognition();
  initDragAndDrop();
  initModal();
  initActions();
});

// ---------------------------------------------------------------------------
// Theme Management (Light / Dark)
// ---------------------------------------------------------------------------
function initTheme() {
  const savedTheme = localStorage.getItem("jaanch_theme");
  if (savedTheme) {
    state.theme = savedTheme;
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    state.theme = "dark";
  } else {
    state.theme = "light";
  }

  applyTheme(state.theme);

  elements.themeToggleBtn.addEventListener("click", () => {
    const nextTheme = state.theme === "light" ? "dark" : "light";
    applyTheme(nextTheme);
  });
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("jaanch_theme", theme);
}

// ---------------------------------------------------------------------------
// "How It Works" Modal
// ---------------------------------------------------------------------------
function initModal() {
  elements.btnHowItWorks.addEventListener("click", () => {
    elements.modalHowItWorks.classList.remove("hidden");
  });

  const closeModal = () => {
    elements.modalHowItWorks.classList.add("hidden");
  };

  elements.btnModalClose.addEventListener("click", closeModal);
  elements.btnModalOk.addEventListener("click", closeModal);
  elements.modalHowItWorks.addEventListener("click", (e) => {
    if (e.target === elements.modalHowItWorks) closeModal();
  });
}

// ---------------------------------------------------------------------------
// Backend Health Check & Sample Benchmarks
// ---------------------------------------------------------------------------
async function initHealthCheck() {
  const checkStatus = async () => {
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      if (res.ok && data.llm_configured) {
        elements.backendStatus.textContent = "● Verification Engine Online";
        elements.backendStatus.className = "status-indicator ready";
      } else {
        elements.backendStatus.textContent = "Verification Engine Offline";
        elements.backendStatus.className = "status-indicator error";
      }
    } catch (err) {
      elements.backendStatus.textContent = "Verification Engine Offline";
      elements.backendStatus.className = "status-indicator error";
    }
  };

  await checkStatus();
  // Periodic background check every 30 seconds
  setInterval(checkStatus, 30000);
}

async function initSamplePills() {
  try {
    const res = await fetch("/api/samples");
    const data = await res.json();
    if (data.samples && Array.isArray(data.samples)) {
      renderSamples(data.samples);
    }
  } catch (e) {
    console.warn("Could not retrieve sample presets from API.");
  }
}

function renderSamples(samples) {
  elements.samplesContainer.innerHTML = "";
  samples.forEach((s) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "example-chip";
    chip.textContent = s.title;
    chip.title = s.desc;
    chip.addEventListener("click", () => {
      switchTab("text");
      elements.claimText.value = s.text;
      updateTextareaState();
      hideError();
      elements.claimText.focus();
      elements.claimText.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    elements.samplesContainer.appendChild(chip);
  });
}

// ---------------------------------------------------------------------------
// Tab Management
// ---------------------------------------------------------------------------
function initTabs() {
  elements.tabText.addEventListener("click", () => switchTab("text"));
  elements.tabImage.addEventListener("click", () => switchTab("image"));
}

function switchTab(tabName) {
  state.currentTab = tabName;
  if (tabName === "text") {
    elements.tabText.classList.add("active");
    elements.tabText.setAttribute("aria-selected", "true");
    elements.tabImage.classList.remove("active");
    elements.tabImage.setAttribute("aria-selected", "false");
    elements.panelText.classList.add("active");
    elements.panelImage.classList.remove("active");
    elements.btnSubmitText.textContent = "Verify Claims";
  } else {
    elements.tabImage.classList.add("active");
    elements.tabImage.setAttribute("aria-selected", "true");
    elements.tabText.classList.remove("active");
    elements.tabText.setAttribute("aria-selected", "false");
    elements.panelImage.classList.add("active");
    elements.panelText.classList.remove("active");
    elements.btnSubmitText.textContent = "Analyze Screenshot";
  }
  hideError();
}

// ---------------------------------------------------------------------------
// Text Area & Live Counter
// ---------------------------------------------------------------------------
function initTextarea() {
  elements.claimText.addEventListener("input", updateTextareaState);
  elements.btnClearText.addEventListener("click", () => {
    elements.claimText.value = "";
    updateTextareaState();
    elements.claimText.focus();
  });
}

function updateTextareaState() {
  const len = elements.claimText.value.length;
  elements.charCount.textContent = `${len} / 6000 characters`;
  if (len > 0) {
    elements.btnClearText.classList.remove("hidden");
  } else {
    elements.btnClearText.classList.add("hidden");
  }
}

// ---------------------------------------------------------------------------
// Web Speech API (Microphone Voice Input)
// ---------------------------------------------------------------------------
function initSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    elements.btnMic.title = "Speech recognition is not supported in this browser.";
    elements.btnMic.addEventListener("click", () => {
      showToast("Speech recognition is not supported in this browser. Please type or paste your message.");
    });
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "hi-IN";

  recognition.onstart = () => {
    state.isRecording = true;
    elements.btnMic.classList.add("recording");
    elements.micText.textContent = "Listening...";
    elements.micStatusMsg.textContent = "Listening to speech input...";
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    if (transcript) {
      const currentVal = elements.claimText.value.trim();
      elements.claimText.value = currentVal ? `${currentVal} ${transcript}` : transcript;
      updateTextareaState();
      showToast("Speech input captured successfully.");
    }
  };

  recognition.onerror = (event) => {
    console.error("Speech recognition error:", event.error);
    elements.micStatusMsg.textContent = `Recognition error: ${event.error}`;
  };

  recognition.onend = () => {
    state.isRecording = false;
    elements.btnMic.classList.remove("recording");
    elements.micText.textContent = "Voice Input";
    setTimeout(() => {
      elements.micStatusMsg.textContent = "";
    }, 3000);
  };

  elements.btnMic.addEventListener("click", () => {
    if (state.isRecording) {
      recognition.stop();
    } else {
      try {
        recognition.start();
      } catch (err) {
        console.warn("Recognition start failed:", err);
      }
    }
  });

  state.recognition = recognition;
}

// ---------------------------------------------------------------------------
// Drag & Drop / Image Upload
// ---------------------------------------------------------------------------
function initDragAndDrop() {
  const dropZone = elements.dropZone;
  const fileInput = elements.imageFileInput;

  dropZone.addEventListener("click", (e) => {
    if (e.target.closest("#btn-remove-file") || e.target.closest("#btn-replace-file")) return;
    fileInput.click();
  });

  elements.btnReplaceFile.addEventListener("click", (e) => {
    e.stopPropagation();
    fileInput.click();
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove("dragover");
    });
  });

  dropZone.addEventListener("drop", (e) => {
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleSelectedImage(files[0]);
    }
  });

  fileInput.addEventListener("change", (e) => {
    if (fileInput.files && fileInput.files.length > 0) {
      handleSelectedImage(fileInput.files[0]);
    }
  });

  elements.btnRemoveFile.addEventListener("click", (e) => {
    e.stopPropagation();
    clearSelectedImage();
  });
}

function handleSelectedImage(file) {
  const validTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
  if (!validTypes.includes(file.type.toLowerCase())) {
    showError("Unsupported Format", "Please select a valid PNG, JPG, or WEBP image.");
    return;
  }

  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    showError("File Too Large", "Image size exceeds 10 MB maximum limit.");
    return;
  }

  state.selectedImageFile = file;
  hideError();

  const reader = new FileReader();
  reader.onload = (e) => {
    state.selectedImageDataUrl = e.target.result;
    elements.previewImage.src = e.target.result;
    elements.previewFilename.textContent = file.name;
    elements.previewFilesize.textContent = formatBytes(file.size);
    elements.dropZoneIdle.classList.add("hidden");
    elements.dropZonePreview.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
}

function clearSelectedImage() {
  state.selectedImageFile = null;
  state.selectedImageDataUrl = null;
  elements.imageFileInput.value = "";
  elements.previewImage.src = "";
  elements.dropZonePreview.classList.add("hidden");
  elements.dropZoneIdle.classList.remove("hidden");
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

// ---------------------------------------------------------------------------
// Actions & API Submission
// ---------------------------------------------------------------------------
function initActions() {
  elements.btnSubmit.addEventListener("click", handleSubmit);
  elements.btnCloseError.addEventListener("click", hideError);
  elements.btnNewCheck.addEventListener("click", () => {
    elements.resultsSection.classList.add("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Drawer Toggle for Transcribed Image Content
  elements.drawerToggle.addEventListener("click", () => {
    elements.drawerToggle.classList.toggle("open");
  });

  // Copy Response Action
  elements.btnCopyWa.addEventListener("click", copyWhatsAppReply);
}

async function handleSubmit() {
  hideError();
  const language = elements.languageSelect.value;

  if (state.currentTab === "text") {
    const text = elements.claimText.value.trim();
    if (!text) {
      showError("Empty Message", "Please enter or paste a health forward to verify.");
      return;
    }
    await analyzeText(text, language);
  } else {
    if (!state.selectedImageFile) {
      showError("No Image Selected", "Please select or drop a screenshot of a health assertion.");
      return;
    }
    await analyzeImage(state.selectedImageFile, language);
  }
}

async function analyzeText(text, language) {
  startLoading("text");
  try {
    const response = await fetch("/api/analyze-text", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, language })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || data.error || "Verification request failed.");
    }

    stopLoading();
    renderResults(data);
  } catch (err) {
    stopLoading();
    showError("Verification Notice", err.message);
  }
}

async function analyzeImage(imageFile, language) {
  startLoading("image");
  try {
    const formData = new FormData();
    formData.append("image", imageFile);
    formData.append("language", language);

    const response = await fetch("/api/analyze-image", {
      method: "POST",
      body: formData
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || data.error || "Multimodal image verification failed.");
    }

    stopLoading();
    renderResults(data);
  } catch (err) {
    stopLoading();
    showError("Image Analysis Notice", err.message);
  }
}

// ---------------------------------------------------------------------------
// Loading & Progress Indicator
// ---------------------------------------------------------------------------
function startLoading(mode) {
  elements.btnSubmit.disabled = true;
  elements.resultsSection.classList.add("hidden");
  elements.loadingCard.classList.remove("hidden");
  elements.loadingCard.scrollIntoView({ behavior: "smooth", block: "center" });

  if (mode === "image") {
    elements.loadingTitle.textContent = "Analyzing Screenshot Content...";
    elements.step1Text.textContent = "Transcribing visual text from image";
    elements.step2Text.textContent = "Isolating health assertions";
  } else {
    elements.loadingTitle.textContent = "Analyzing Health Information...";
    elements.step1Text.textContent = "Ingesting message content";
    elements.step2Text.textContent = "Extracting discrete medical assertions";
  }

  // Reset steps
  [elements.step1, elements.step2, elements.step3, elements.step4].forEach((s) => {
    s.className = "step-item";
  });
  elements.step1.classList.add("active");
  elements.progressBar.style.width = "20%";

  let progress = 20;
  let currentStep = 1;

  if (state.progressInterval) clearInterval(state.progressInterval);

  state.progressInterval = setInterval(() => {
    progress += 8;
    if (progress > 92) progress = 92;
    elements.progressBar.style.width = `${progress}%`;

    if (progress >= 40 && currentStep === 1) {
      elements.step1.className = "step-item done";
      elements.step2.className = "step-item active";
      elements.loadingStepDesc.textContent = mode === "image" ? "Parsing extracted health assertions..." : "Parsing checkable health claims...";
      currentStep = 2;
    } else if (progress >= 65 && currentStep === 2) {
      elements.step2.className = "step-item done";
      elements.step3.className = "step-item active";
      elements.loadingStepDesc.textContent = "Analyzing against established medical knowledge...";
      currentStep = 3;
    } else if (progress >= 85 && currentStep === 3) {
      elements.step3.className = "step-item done";
      elements.step4.className = "step-item active";
      elements.loadingStepDesc.textContent = "Computing health risk severity score & guidance...";
      currentStep = 4;
    }
  }, 450);
}

function stopLoading() {
  if (state.progressInterval) clearInterval(state.progressInterval);
  elements.progressBar.style.width = "100%";
  elements.step4.className = "step-item done";
  elements.btnSubmit.disabled = false;
  elements.loadingCard.classList.add("hidden");
}

// ---------------------------------------------------------------------------
// Render Results (Unified for Text & Image)
// ---------------------------------------------------------------------------
function renderResults(data) {
  state.currentResultData = data;
  elements.resultsSection.classList.remove("hidden");

  // Summary header badges
  const claimCount = data.claims ? data.claims.length : 0;
  elements.claimsCountBadge.textContent = `${claimCount} Claim${claimCount === 1 ? "" : "s"} Verified`;

  if (data.source_type === "image") {
    elements.sourceTypeBadge.textContent = "Screenshot Vision AI";
    elements.imageSplitView.classList.remove("hidden");
    if (state.selectedImageDataUrl) {
      elements.resultPreviewImage.src = state.selectedImageDataUrl;
    }
    elements.extractedTextContent.textContent = data.extracted_text || "No readable text extracted.";
  } else {
    elements.sourceTypeBadge.textContent = "Text / Speech Input";
    elements.imageSplitView.classList.add("hidden");
  }

  elements.overallSummaryText.textContent = data.overall_summary || "No assessment summary available.";

  // Render individual claim cards
  elements.claimsList.innerHTML = "";
  if (!data.is_health_related || !data.claims || data.claims.length === 0) {
    const emptyCard = document.createElement("div");
    emptyCard.className = "claim-card";
    emptyCard.innerHTML = `
      <div style="text-align: center; padding: 1.5rem 0;">
        <div style="color: var(--text-muted); margin-bottom: 0.5rem;">${ICONS.shieldCheck}</div>
        <h3 style="color: var(--text-primary); font-size: 1.05rem;">No Specific Health Claims Detected</h3>
        <p style="color: var(--text-muted); font-size: 0.875rem; margin-top: 0.25rem;">
          The submitted content did not contain discrete, verifiable health or dietary assertions.
        </p>
      </div>
    `;
    elements.claimsList.appendChild(emptyCard);
  } else {
    data.claims.forEach((c, idx) => {
      const card = createClaimCard(c, idx);
      elements.claimsList.appendChild(card);
    });
  }

  // Setup accordions
  initAccordions();

  // WhatsApp reply box
  const reply = (data.whatsapp_reply || "").trim();
  if (reply) {
    elements.whatsappCard.classList.remove("hidden");
    elements.whatsappReplyText.textContent = reply;

    const encodedReply = encodeURIComponent(reply);
    elements.btnShareWa.href = `https://wa.me/?text=${encodedReply}`;
  } else {
    elements.whatsappCard.classList.add("hidden");
  }

  elements.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function createClaimCard(claim, idx) {
  const card = document.createElement("div");
  card.className = "claim-card";

  // Border styling
  const cardBorderColor = claim.risk_severity === "critical" ? "#EF4444" : (claim.verdict_color || "var(--border-strong)");
  card.style.setProperty("--card-border-color", cardBorderColor);

  const severityClass = claim.risk_severity || "low";
  const severityLabel = claim.risk_severity_label_en || "Risk Score";
  const severitySvg = getRiskIcon(claim.risk_severity_icon_type);
  const verdictSvg = getVerdictIcon(claim.verdict_icon_type);

  // Red flags items
  let redFlagsListHtml = "";
  if (claim.red_flags && claim.red_flags.length > 0) {
    const items = claim.red_flags.map((f) => `<li>${ICONS.flag} <span>${escapeHtml(f)}</span></li>`).join("");
    redFlagsListHtml = `<ul class="red-flags-list">${items}</ul>`;
  }

  // Verification steps items
  let verifyListHtml = "";
  if (claim.how_to_verify && claim.how_to_verify.length > 0) {
    const items = claim.how_to_verify.map((v) => `<li>${ICONS.check} <span>${escapeHtml(v)}</span></li>`).join("");
    verifyListHtml = `<ul class="verify-steps-list">${items}</ul>`;
  }

  // Accordions section (Progressive Disclosure)
  let accordionsHtml = "";
  if (claim.what_evidence_says || redFlagsListHtml || verifyListHtml) {
    accordionsHtml = `
      <div class="claim-accordions">
        ${claim.what_evidence_says ? `
          <div class="accordion-item">
            <div class="accordion-header open">
              <div class="accordion-title-box">
                ${ICONS.bookOpen}
                <span>Established Medical Evidence</span>
              </div>
              ${ICONS.chevronDown}
            </div>
            <div class="accordion-body">
              <p>${escapeHtml(claim.what_evidence_says)}</p>
            </div>
          </div>
        ` : ''}

        ${redFlagsListHtml ? `
          <div class="accordion-item">
            <div class="accordion-header">
              <div class="accordion-title-box">
                ${ICONS.flag}
                <span>Deceptive Rhetorical Patterns (${claim.red_flags.length})</span>
              </div>
              ${ICONS.chevronDown}
            </div>
            <div class="accordion-body">
              ${redFlagsListHtml}
            </div>
          </div>
        ` : ''}

        ${verifyListHtml ? `
          <div class="accordion-item">
            <div class="accordion-header">
              <div class="accordion-title-box">
                ${ICONS.search}
                <span>Independent Verification Protocol</span>
              </div>
              ${ICONS.chevronDown}
            </div>
            <div class="accordion-body">
              ${verifyListHtml}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // Safety Note Box
  let safetyNoteHtml = "";
  if (claim.safety_note && claim.safety_note.trim()) {
    const isCritical = claim.risk_severity === "critical";
    safetyNoteHtml = `
      <div class="safety-alert-box ${isCritical ? 'critical-alert' : ''}">
        <div class="safety-icon-box">
          ${isCritical ? ICONS.alertOctagon : ICONS.alertTriangle}
        </div>
        <div class="safety-body">
          <strong>${isCritical ? 'Critical Health Warning' : 'Health Safety Caution'}</strong>
          <p>${escapeHtml(claim.safety_note)}</p>
        </div>
      </div>
    `;
  }

  card.innerHTML = `
    <!-- Badges Header -->
    <div class="claim-badges-bar">
      <div class="badges-group">
        <!-- Prominent Risk Severity Badge -->
        <span class="badge-risk ${severityClass}" title="Potential health risk if believed or followed">
          <span class="risk-icon">${severitySvg}</span>
          <span class="risk-text">${escapeHtml(severityLabel)}</span>
        </span>

        <!-- Graded Verdict Badge -->
        <span class="badge-verdict" style="color: ${claim.verdict_color};">
          <span class="verdict-icon">${verdictSvg}</span>
          <span>${escapeHtml(claim.verdict_label_en || claim.verdict)}</span>
          <span class="verdict-hi-sub">(${escapeHtml(claim.verdict_label_hi || '')})</span>
        </span>
      </div>

      <!-- Confidence Level -->
      <span class="badge-confidence" title="Scientific certainty of assessment">
        ${capitalize(claim.confidence || 'medium')} Confidence
      </span>
    </div>

    <!-- Claim Quote Box -->
    <div class="claim-quote-box">
      <span class="claim-quote-title">Evaluated Medical Assertion</span>
      <p class="claim-quote-text">“${escapeHtml(claim.claim)}”</p>
    </div>

    <!-- Assessment Explanation -->
    <div class="claim-explanation">
      <p>${escapeHtml(claim.explanation)}</p>
    </div>

    <!-- Progressive Disclosure Accordions -->
    ${accordionsHtml}

    <!-- Safety Warning Callout -->
    ${safetyNoteHtml}
  `;

  return card;
}

function initAccordions() {
  document.querySelectorAll(".accordion-header").forEach((header) => {
    header.addEventListener("click", () => {
      header.classList.toggle("open");
    });
  });
}

// ---------------------------------------------------------------------------
// Copy Response Action
// ---------------------------------------------------------------------------
async function copyWhatsAppReply() {
  const reply = elements.whatsappReplyText.textContent;
  if (!reply) return;

  try {
    await navigator.clipboard.writeText(reply);
    elements.copyBtnIcon.innerHTML = `<polyline points="20 6 9 17 4 12"/>`;
    elements.copyBtnText.textContent = "Copied";
    showToast("Response template copied to clipboard.");

    setTimeout(() => {
      elements.copyBtnIcon.innerHTML = `<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`;
      elements.copyBtnText.textContent = "Copy Response";
    }, 2500);
  } catch (err) {
    const textarea = document.createElement("textarea");
    textarea.value = reply;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    showToast("Response template copied to clipboard.");
  }
}

// ---------------------------------------------------------------------------
// Error & Toast Utilities
// ---------------------------------------------------------------------------
function showError(title, msg) {
  elements.errorTitle.textContent = title;
  elements.errorMsg.textContent = msg;
  elements.errorBanner.classList.remove("hidden");
  elements.errorBanner.scrollIntoView({ behavior: "smooth", block: "center" });
}

function hideError() {
  elements.errorBanner.classList.add("hidden");
}

function showToast(msg) {
  elements.toastMsg.textContent = msg;
  elements.toast.classList.remove("hidden");

  setTimeout(() => {
    elements.toast.classList.add("hidden");
  }, 3200);
}

function escapeHtml(str) {
  if (!str) return "";
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

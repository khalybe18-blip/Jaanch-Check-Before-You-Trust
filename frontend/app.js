/**
 * Jaanch — Clinical Verification System (Complete Frontend Architecture)
 * Supports: Text/Speech/Image/Video Verification, Ayurveda & Medical Science Modes,
 * Full Report Voice Output (Web Speech API), Live Report Translation,
 * Evidence Strength, Why this Conclusion, Real References & Dedicated Evidence Dossier.
 */

// -----------------------------------------------------------------------------
// Verdict, Risk & Confidence Visual Mappings
// -----------------------------------------------------------------------------
const VERDICT_CONFIG = {
  "Well Supported": { tone: "text-low", color: "var(--low)", dot: "bg-low", glyph: "✓", label: "Well Supported" },
  "Mixed": { tone: "text-moderate", color: "var(--moderate)", dot: "bg-moderate", glyph: "±", label: "Mixed" },
  "Unsupported": { tone: "text-muted", color: "var(--muted-foreground)", dot: "bg-muted-foreground", glyph: "?", label: "Unsupported" },
  "Misleading": { tone: "text-critical", color: "var(--critical)", dot: "bg-critical", glyph: "✕", label: "Misleading" },
  "Needs Expert": { tone: "text-info", color: "var(--info)", dot: "bg-info", glyph: "⚕", label: "Needs Expert" },
  // Snake case fallbacks
  "well_supported": { tone: "text-low", color: "var(--low)", dot: "bg-low", glyph: "✓", label: "Well Supported" },
  "mixed": { tone: "text-moderate", color: "var(--moderate)", dot: "bg-moderate", glyph: "±", label: "Mixed" },
  "unsupported": { tone: "text-muted", color: "var(--muted-foreground)", dot: "bg-muted-foreground", glyph: "?", label: "Unsupported" },
  "misleading": { tone: "text-critical", color: "var(--critical)", dot: "bg-critical", glyph: "✕", label: "Misleading" },
  "needs_expert": { tone: "text-info", color: "var(--info)", dot: "bg-info", glyph: "⚕", label: "Needs Expert" }
};

const RISK_CONFIG = {
  "Critical": { text: "critical", bg: "var(--critical-soft)", bar: "var(--critical)", color: "var(--critical)", level: 3, label: "Critical" },
  "Moderate": { text: "moderate", bg: "var(--moderate-soft)", bar: "var(--moderate)", color: "var(--moderate)", level: 2, label: "Moderate" },
  "Low": { text: "low", bg: "var(--low-soft)", bar: "var(--low)", color: "var(--low)", level: 1, label: "Low" },
  "critical": { text: "critical", bg: "var(--critical-soft)", bar: "var(--critical)", color: "var(--critical)", level: 3, label: "Critical" },
  "medium": { text: "moderate", bg: "var(--moderate-soft)", bar: "var(--moderate)", color: "var(--moderate)", level: 2, label: "Moderate" },
  "moderate": { text: "moderate", bg: "var(--moderate-soft)", bar: "var(--moderate)", color: "var(--moderate)", level: 2, label: "Moderate" },
  "low": { text: "low", bg: "var(--low-soft)", bar: "var(--low)", color: "var(--low)", level: 1, label: "Low" }
};

const STAGES = [
  "Reading message & media",
  "Transcribing & extracting claims",
  "Evaluating clinical evidence",
  "Synthesizing Jaanch report"
];

const DEFAULT_EXAMPLES = [
  "Does turmeric cure a cold?",
  "Is this vaccine safe?",
  "Does lemon water cure diabetes?",
  "Ashwagandha for cortisol & anxiety"
];

// -----------------------------------------------------------------------------
// Application State
// -----------------------------------------------------------------------------
const state = {
  dark: false,
  mode: "text", // "text" | "image" | "video"
  analysisMode: "medical_science", // "medical_science" | "ayurveda"
  selectedLanguage: "same",
  selectedLanguageLabel: "Match source",
  reportLanguage: "english", // "english" | "hindi" | "hinglish"
  
  // File inputs
  selectedFile: null,
  selectedVideoFile: null,
  selectedImageDataUrl: null,

  // Speech Recognition (Input)
  recording: false,
  recordSeconds: 0,
  recordTimer: null,
  speechRecognition: null,

  // Loading Pipeline
  loading: false,
  loadingStage: 0,
  stageInterval: null,

  // Results
  currentReport: null,

  // Voice Output (SpeechSynthesis)
  voiceState: "idle", // "idle" | "playing" | "paused" | "completed"
  utterance: null
};

// -----------------------------------------------------------------------------
// DOM Elements Cache
// -----------------------------------------------------------------------------
let el = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  initTheme();
  initBackendStatus();
  initExamples();
  initAnalysisModeToggle();
  initModeTabs();
  initTextarea();
  initSpeechInput();
  initDropzone();
  initVideoDropzone();
  initLanguagePicker();
  initVerifyAction();
  initModal();
  initWhatsAppActions();
  initVoiceOutput();
  initReportTranslation();
});

function cacheElements() {
  el = {
    workspaceGrid: document.getElementById("workspace-grid"),
    themeToggle: document.getElementById("btn-theme-toggle"),
    backendStatus: document.getElementById("backend-status-text"),
    howItWorksBtn: document.getElementById("btn-how-it-works"),
    modalHowItWorks: document.getElementById("modal-how-it-works"),
    modalCloseBtn: document.getElementById("btn-close-modal"),

    // Analysis Mode
    modeBtnAyurveda: document.getElementById("mode-btn-ayurveda"),
    modeBtnMedical: document.getElementById("mode-btn-medical"),
    activeModeLabel: document.getElementById("active-mode-label"),
    modeSubMicrocopy: document.getElementById("mode-sub-microcopy"),

    // Input Tabs
    tabSlider: document.getElementById("tab-slider"),
    tabBtnText: document.getElementById("tab-btn-text"),
    tabBtnImage: document.getElementById("tab-btn-image"),
    tabBtnVideo: document.getElementById("tab-btn-video"),
    modeTextContainer: document.getElementById("mode-text-container"),
    modeImageContainer: document.getElementById("mode-image-container"),
    modeVideoContainer: document.getElementById("mode-video-container"),

    // Text & Speech Input
    claimInput: document.getElementById("claim-input"),
    fieldWrapper: document.getElementById("textarea-field-wrapper"),
    charCounter: document.getElementById("char-counter"),
    btnClearInput: document.getElementById("btn-clear-input"),
    examplesContainer: document.getElementById("example-chips-container"),

    voiceControlsIdle: document.getElementById("voice-controls-idle"),
    voiceControlsRecording: document.getElementById("voice-controls-recording"),
    btnSpeak: document.getElementById("btn-speak"),
    btnStopRec: document.getElementById("btn-stop-rec"),
    listeningTimer: document.getElementById("listening-timer"),

    // Screenshot Input
    fileInput: document.getElementById("file-input-screenshot"),
    dropzoneEmpty: document.getElementById("dropzone-empty"),
    imagePreviewGrid: document.getElementById("image-preview-grid"),
    imagePreviewElement: document.getElementById("image-preview-element"),
    imageScanningOverlay: document.getElementById("image-scanning-overlay"),
    previewMetaFile: document.getElementById("preview-meta-file"),
    previewMetaSize: document.getElementById("preview-meta-size"),
    previewMetaType: document.getElementById("preview-meta-type"),
    btnReplaceScreenshot: document.getElementById("btn-replace-screenshot"),
    btnRemoveScreenshot: document.getElementById("btn-remove-screenshot"),

    // Video Input
    fileInputVideo: document.getElementById("file-input-video"),
    videoDropzoneEmpty: document.getElementById("video-dropzone-empty"),
    videoPreviewGrid: document.getElementById("video-preview-grid"),
    videoPreviewElement: document.getElementById("video-preview-element"),
    videoMetaFile: document.getElementById("video-meta-file"),
    videoMetaSize: document.getElementById("video-meta-size"),
    videoMetaType: document.getElementById("video-meta-type"),
    btnReplaceVideo: document.getElementById("btn-replace-video"),
    btnRemoveVideo: document.getElementById("btn-remove-video"),

    // Language & CTA
    langButtonsGroup: document.getElementById("lang-buttons-group"),
    btnVerifyAction: document.getElementById("btn-verify-action"),
    ctaBtnContent: document.getElementById("cta-btn-content"),
    ctaLabelText: document.getElementById("cta-label-text"),
    ctaArrowIcon: document.getElementById("cta-arrow-icon"),
    bottomProgressLine: document.getElementById("bottom-progress-line"),
    bottomProgressFill: document.getElementById("bottom-progress-fill"),

    // WhatsApp Share
    whatsappSection: document.getElementById("whatsapp-share-section"),
    waReplyTextBody: document.getElementById("wa-reply-text-body"),
    waTimestampTime: document.getElementById("wa-timestamp-time"),
    waPreviewLangTag: document.getElementById("wa-preview-lang-tag"),
    btnCopyWaReply: document.getElementById("btn-copy-wa-reply"),
    copyReplyBtnLabel: document.getElementById("copy-reply-btn-label"),
    copyIconSvg: document.getElementById("copy-icon-svg"),
    btnShareWaExternal: document.getElementById("btn-share-wa-external"),
    shareWaBtnLabel: document.getElementById("share-wa-btn-label"),

    // Report Section
    reportSection: document.getElementById("report-card-section"),
    reportSummaryText: document.getElementById("report-summary-text"),
    riskSegmentedBar: document.getElementById("risk-segmented-bar"),
    riskCountCritical: document.getElementById("risk-count-critical"),
    riskCountModerate: document.getElementById("risk-count-moderate"),
    riskCountLow: document.getElementById("risk-count-low"),
    claimsListContainer: document.getElementById("claims-list-container"),

    // Video Exhibit Panel
    videoReportExhibit: document.getElementById("video-report-exhibit"),
    videoTranscriptText: document.getElementById("video-transcript-text"),

    // Voice Player in Report
    reportUtilityToolbar: document.getElementById("report-utility-toolbar"),
    btnVoicePlay: document.getElementById("btn-voice-play"),
    btnVoicePause: document.getElementById("btn-voice-pause"),
    btnVoiceStop: document.getElementById("btn-voice-stop"),
    btnVoiceReplay: document.getElementById("btn-voice-replay"),
    voiceStatusIndicator: document.getElementById("voice-status-indicator"),
    voiceStatusText: document.getElementById("voice-status-text"),
    voiceStatusDot: document.getElementById("voice-status-dot"),

    // Report Language Dropdown
    reportLangSelect: document.getElementById("report-lang-select"),

    // Toast
    toastNotice: document.getElementById("toast-notice"),
    toastNoticeMsg: document.getElementById("toast-notice-msg")
  };
}

// -----------------------------------------------------------------------------
// FEATURE 1: Analysis Mode Toggle Logic
// -----------------------------------------------------------------------------
function initAnalysisModeToggle() {
  el.modeBtnAyurveda?.addEventListener("click", () => {
    setAnalysisMode("ayurveda");
  });

  el.modeBtnMedical?.addEventListener("click", () => {
    setAnalysisMode("medical_science");
  });
}

function setAnalysisMode(mode) {
  state.analysisMode = mode;
  const isAyur = (mode === "ayurveda");
  if (isAyur) {
    el.modeBtnAyurveda?.classList.add("active");
    el.modeBtnMedical?.classList.remove("active");
    if (el.activeModeLabel) el.activeModeLabel.textContent = "Ayurveda (Dual-Perspective)";
    if (el.modeSubMicrocopy) el.modeSubMicrocopy.textContent = "Traditional Ayurvedic texts & dual clinical perspective";
  } else {
    el.modeBtnMedical?.classList.add("active");
    el.modeBtnAyurveda?.classList.remove("active");
    if (el.activeModeLabel) el.activeModeLabel.textContent = "Medical Science";
    if (el.modeSubMicrocopy) el.modeSubMicrocopy.textContent = "Modern clinical evidence & peer-reviewed trials";
  }

  // If a report has already been generated, re-render immediately with the chosen perspective without calling Gemini
  if (state.currentReport) {
    renderReport(state.currentReport);
  }
}

// -----------------------------------------------------------------------------
// Theme Management (.dark on <html>, persists in localStorage)
// -----------------------------------------------------------------------------
function initTheme() {
  const saved = localStorage.getItem("jaanch-theme");
  if (saved) {
    state.dark = saved === "dark";
  } else {
    state.dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  applyTheme(state.dark);

  el.themeToggle?.addEventListener("click", () => {
    state.dark = !state.dark;
    applyTheme(state.dark);
  });
}

function applyTheme(isDark) {
  document.documentElement.classList.toggle("dark", isDark);
  localStorage.setItem("jaanch-theme", isDark ? "dark" : "light");

  const bgPhoto = document.getElementById("bg-photo");
  const bgDarkTint = document.getElementById("bg-dark-tint");
  if (bgPhoto) {
    bgPhoto.style.opacity = isDark ? "0.55" : "0.75";
    bgPhoto.style.filter = isDark ? "brightness(0.85)" : "none";
  }
  if (bgDarkTint) {
    bgDarkTint.style.display = isDark ? "block" : "none";
  }
}

// -----------------------------------------------------------------------------
// Backend Status & Preset Samples
// -----------------------------------------------------------------------------
async function initBackendStatus() {
  try {
    const res = await fetch("/api/health");
    const data = await res.json();
    if (res.ok && data.llm_configured) {
      if (el.backendStatus) el.backendStatus.textContent = "Engine online";
    } else {
      if (el.backendStatus) el.backendStatus.textContent = "Setup required";
    }
  } catch {
    if (el.backendStatus) el.backendStatus.textContent = "Offline mode";
  }
}

async function initExamples() {
  try {
    const res = await fetch("/api/samples");
    const data = await res.json();
    const samples = (data.samples && data.samples.length > 0)
      ? data.samples.map(s => s.text)
      : DEFAULT_EXAMPLES;
    renderExampleChips(samples);
  } catch {
    renderExampleChips(DEFAULT_EXAMPLES);
  }
}

function renderExampleChips(chips) {
  if (!el.examplesContainer) return;
  el.examplesContainer.innerHTML = "";
  chips.slice(0, 4).forEach(text => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-chip example-chip";
    btn.textContent = text.length > 44 ? `${text.slice(0, 42)}…` : text;
    btn.title = text;
    btn.addEventListener("click", () => {
      setMode("text");
      el.claimInput.value = text;
      handleTextareaInput();
      el.claimInput.focus();
    });
    el.examplesContainer.appendChild(btn);
  });
}

// -----------------------------------------------------------------------------
// Input Tabs Navigation (Text | Screenshot | Video)
// -----------------------------------------------------------------------------
function initModeTabs() {
  el.tabBtnText?.addEventListener("click", () => setMode("text"));
  el.tabBtnImage?.addEventListener("click", () => setMode("image"));
  el.tabBtnVideo?.addEventListener("click", () => setMode("video"));
}

function setMode(mode) {
  state.mode = mode;

  // Reset tab active states
  el.tabBtnText?.classList.remove("active");
  el.tabBtnText?.setAttribute("aria-selected", "false");
  el.tabBtnImage?.classList.remove("active");
  el.tabBtnImage?.setAttribute("aria-selected", "false");
  el.tabBtnVideo?.classList.remove("active");
  el.tabBtnVideo?.setAttribute("aria-selected", "false");

  // Reset container visibility
  el.modeTextContainer?.classList.add("hidden");
  el.modeImageContainer?.classList.add("hidden");
  el.modeVideoContainer?.classList.add("hidden");

  if (mode === "text") {
    el.tabBtnText?.classList.add("active");
    el.tabBtnText?.setAttribute("aria-selected", "true");
    el.modeTextContainer?.classList.remove("hidden");
    if (el.tabSlider) el.tabSlider.style.transform = "translateX(0%)";
  } else if (mode === "image") {
    el.tabBtnImage?.classList.add("active");
    el.tabBtnImage?.setAttribute("aria-selected", "true");
    el.modeImageContainer?.classList.remove("hidden");
    if (el.tabSlider) el.tabSlider.style.transform = "translateX(100%)";
  } else if (mode === "video") {
    el.tabBtnVideo?.classList.add("active");
    el.tabBtnVideo?.setAttribute("aria-selected", "true");
    el.modeVideoContainer?.classList.remove("hidden");
    if (el.tabSlider) el.tabSlider.style.transform = "translateX(200%)";
  }

  updateVerifyButtonState();
}

// -----------------------------------------------------------------------------
// Text Input Handling
// -----------------------------------------------------------------------------
function initTextarea() {
  el.claimInput?.addEventListener("input", handleTextareaInput);
  el.claimInput?.addEventListener("focus", () => el.fieldWrapper?.classList.add("focused"));
  el.claimInput?.addEventListener("blur", () => el.fieldWrapper?.classList.remove("focused"));
  el.btnClearInput?.addEventListener("click", clearTextarea);
  
  el.claimInput?.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (el.btnVerifyAction && !el.btnVerifyAction.disabled && !state.loading) {
        handleVerify();
      }
    }
  });
}

function handleTextareaInput() {
  const val = el.claimInput.value;
  const len = val.length;
  if (el.charCounter) el.charCounter.textContent = `${len}/2000`;
  if (el.btnClearInput) {
    if (len > 0) el.btnClearInput.classList.remove("hidden");
    else el.btnClearInput.classList.add("hidden");
  }
  updateVerifyButtonState();
}

function clearTextarea() {
  el.claimInput.value = "";
  handleTextareaInput();
  el.claimInput.focus();
}

// -----------------------------------------------------------------------------
// Speech Recognition (Voice Input)
// -----------------------------------------------------------------------------
function initSpeechInput() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    if (el.btnSpeak) el.btnSpeak.style.display = "none";
    return;
  }

  state.speechRecognition = new SpeechRec();
  state.speechRecognition.continuous = true;
  state.speechRecognition.interimResults = true;
  state.speechRecognition.lang = "hi-IN,en-IN";

  state.speechRecognition.onresult = (event) => {
    let transcript = "";
    for (let i = event.resultIndex; i < event.results.length; ++i) {
      transcript += event.results[i][0].transcript;
    }
    if (transcript.trim()) {
      el.claimInput.value = transcript.trim();
      handleTextareaInput();
    }
  };

  state.speechRecognition.onerror = (e) => {
    console.warn("Speech recognition error:", e);
    stopRecording();
  };

  state.speechRecognition.onend = () => {
    if (state.recording) stopRecording();
  };

  el.btnSpeak?.addEventListener("click", startRecording);
  el.btnStopRec?.addEventListener("click", stopRecording);
}

function startRecording() {
  if (!state.speechRecognition) return;
  state.recording = true;
  state.recordSeconds = 0;
  el.voiceControlsIdle?.classList.add("hidden");
  el.voiceControlsRecording?.classList.remove("hidden");

  try {
    state.speechRecognition.start();
  } catch (err) {
    console.error("Speech start error:", err);
  }

  state.recordTimer = setInterval(() => {
    state.recordSeconds++;
    const m = Math.floor(state.recordSeconds / 60);
    const s = state.recordSeconds % 60;
    if (el.listeningTimer) {
      el.listeningTimer.textContent = `Listening ${m}:${s < 10 ? '0' : ''}${s}`;
    }
  }, 1000);
}

function stopRecording() {
  state.recording = false;
  clearInterval(state.recordTimer);
  el.voiceControlsRecording?.classList.add("hidden");
  el.voiceControlsIdle?.classList.remove("hidden");

  try {
    state.speechRecognition?.stop();
  } catch {}
}

// -----------------------------------------------------------------------------
// Screenshot Dropzone & Upload
// -----------------------------------------------------------------------------
function initDropzone() {
  const input = el.fileInput;
  const dropzone = el.dropzoneEmpty;
  if (!input || !dropzone) return;

  dropzone.addEventListener("click", () => input.click());
  input.addEventListener("change", (e) => handleImageFile(e.target.files[0]));

  ["dragenter", "dragover"].forEach(ev => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach(ev => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
    });
  });

  dropzone.addEventListener("drop", (e) => {
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  });

  el.btnReplaceScreenshot?.addEventListener("click", () => input.click());
  el.btnRemoveScreenshot?.addEventListener("click", clearImageFile);
}

function handleImageFile(file) {
  if (!file || !file.type.startsWith("image/")) {
    showToast("Please select a valid image (PNG, JPG, WEBP).");
    return;
  }

  state.selectedFile = file;
  const reader = new FileReader();
  reader.onload = (e) => {
    state.selectedImageDataUrl = e.target.result;
    if (el.imagePreviewElement) el.imagePreviewElement.src = e.target.result;
    if (el.previewMetaFile) el.previewMetaFile.textContent = file.name;
    if (el.previewMetaSize) el.previewMetaSize.textContent = `${(file.size / 1024).toFixed(0)} KB`;
    if (el.previewMetaType) el.previewMetaType.textContent = file.type.replace("image/", "").toUpperCase();

    el.dropzoneEmpty?.classList.add("hidden");
    el.imagePreviewGrid?.classList.remove("hidden");
    updateVerifyButtonState();
  };
  reader.readAsDataURL(file);
}

function clearImageFile() {
  state.selectedFile = null;
  state.selectedImageDataUrl = null;
  if (el.fileInput) el.fileInput.value = "";
  if (el.imagePreviewElement) el.imagePreviewElement.src = "";
  el.imagePreviewGrid?.classList.add("hidden");
  el.dropzoneEmpty?.classList.remove("hidden");
  updateVerifyButtonState();
}

// -----------------------------------------------------------------------------
// FEATURE 3: Video / Reel Dropzone & Upload
// -----------------------------------------------------------------------------
function initVideoDropzone() {
  const input = el.fileInputVideo;
  const dropzone = el.videoDropzoneEmpty;
  if (!input || !dropzone) return;

  dropzone.addEventListener("click", () => input.click());
  input.addEventListener("change", (e) => handleVideoFile(e.target.files[0]));

  ["dragenter", "dragover"].forEach(ev => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach(ev => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
    });
  });

  dropzone.addEventListener("drop", (e) => {
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleVideoFile(e.dataTransfer.files[0]);
    }
  });

  el.btnReplaceVideo?.addEventListener("click", () => input.click());
  el.btnRemoveVideo?.addEventListener("click", clearVideoFile);
}

function handleVideoFile(file) {
  if (!file || !file.type.startsWith("video/")) {
    showToast("Please select a valid video file (MP4, WEBM, MOV).");
    return;
  }

  if (file.size > 50 * 1024 * 1024) {
    showToast("Video size exceeds 50 MB limit. Please choose a shorter reel.");
    return;
  }

  state.selectedVideoFile = file;
  const url = URL.createObjectURL(file);
  if (el.videoPreviewElement) {
    el.videoPreviewElement.src = url;
    el.videoPreviewElement.load();
  }

  if (el.videoMetaFile) el.videoMetaFile.textContent = file.name;
  if (el.videoMetaSize) el.videoMetaSize.textContent = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
  if (el.videoMetaType) el.videoMetaType.textContent = file.type.replace("video/", "").toUpperCase();

  el.videoDropzoneEmpty?.classList.add("hidden");
  el.videoPreviewGrid?.classList.remove("hidden");
  updateVerifyButtonState();
}

function clearVideoFile() {
  state.selectedVideoFile = null;
  if (el.fileInputVideo) el.fileInputVideo.value = "";
  if (el.videoPreviewElement) {
    el.videoPreviewElement.pause();
    el.videoPreviewElement.src = "";
  }
  el.videoPreviewGrid?.classList.add("hidden");
  el.videoDropzoneEmpty?.classList.remove("hidden");
  updateVerifyButtonState();
}

// -----------------------------------------------------------------------------
// Language Selection (Source Reply preference)
// -----------------------------------------------------------------------------
function initLanguagePicker() {
  const buttons = el.langButtonsGroup?.querySelectorAll(".btn-lang");
  buttons?.forEach(btn => {
    btn.addEventListener("click", () => {
      buttons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.selectedLanguage = btn.getAttribute("data-lang");
      state.selectedLanguageLabel = btn.textContent.trim();
    });
  });
}

// -----------------------------------------------------------------------------
// Verify Button Action & Pipeline Submission
// -----------------------------------------------------------------------------
function updateVerifyButtonState() {
  let canVerify = false;
  if (state.mode === "text") {
    canVerify = el.claimInput.value.trim().length > 0;
    if (el.ctaLabelText) el.ctaLabelText.textContent = "Verify claims";
  } else if (state.mode === "image") {
    canVerify = !!state.selectedFile;
    if (el.ctaLabelText) el.ctaLabelText.textContent = "Analyze screenshot";
  } else if (state.mode === "video") {
    canVerify = !!state.selectedVideoFile;
    if (el.ctaLabelText) el.ctaLabelText.textContent = "Analyze health video";
  }

  if (el.btnVerifyAction) {
    el.btnVerifyAction.disabled = !canVerify || state.loading;
  }
}

function initVerifyAction() {
  el.btnVerifyAction?.addEventListener("click", handleVerify);
}

async function handleVerify() {
  if (state.loading) return;

  startLoading();

  try {
    let result = null;

    if (state.mode === "text") {
      const text = el.claimInput.value.trim();
      const res = await fetch("/api/analyze-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          language: state.selectedLanguage,
          analysis_mode: state.analysisMode
        })
      });
      result = await res.json();
      if (!res.ok) throw new Error(result.message || result.error || "Analysis failed.");

    } else if (state.mode === "image") {
      const formData = new FormData();
      formData.append("image", state.selectedFile);
      formData.append("language", state.selectedLanguage);
      formData.append("analysis_mode", state.analysisMode);
      const res = await fetch("/api/analyze-image", {
        method: "POST",
        body: formData
      });
      result = await res.json();
      if (!res.ok) throw new Error(result.message || result.error || "Screenshot analysis failed.");

    } else if (state.mode === "video") {
      const formData = new FormData();
      formData.append("video", state.selectedVideoFile);
      formData.append("language", state.selectedLanguage);
      formData.append("analysis_mode", state.analysisMode);
      const res = await fetch("/api/analyze-video", {
        method: "POST",
        body: formData
      });
      result = await res.json();
      if (!res.ok) throw new Error(result.message || result.error || "Video analysis failed.");
    }

    stopLoading();
    renderReport(result);

    // Scroll to report on mobile
    setTimeout(() => {
      if (window.matchMedia("(max-width: 1023px)").matches) {
        document.getElementById("analysis")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 80);

  } catch (err) {
    stopLoading();
    showToast(err.message || "Verification request failed.");
  }
}

function startLoading() {
  state.loading = true;
  state.loadingStage = 0;
  if (el.btnVerifyAction) el.btnVerifyAction.disabled = true;

  if (state.mode === "image" && el.imageScanningOverlay) {
    el.imageScanningOverlay.classList.remove("hidden");
  }

  if (el.bottomProgressLine) el.bottomProgressLine.classList.remove("hidden");
  if (el.bottomProgressFill) el.bottomProgressFill.style.width = "25%";

  if (el.ctaLabelText) el.ctaLabelText.textContent = `${STAGES[0]}…`;
  if (el.ctaArrowIcon) el.ctaArrowIcon.classList.add("hidden");

  state.stageInterval = setInterval(() => {
    state.loadingStage = Math.min(state.loadingStage + 1, STAGES.length - 1);
    if (el.ctaLabelText) el.ctaLabelText.textContent = `${STAGES[state.loadingStage]}…`;
    const pct = ((state.loadingStage + 1) / STAGES.length) * 100;
    if (el.bottomProgressFill) el.bottomProgressFill.style.width = `${pct}%`;
  }, 600);
}

function stopLoading() {
  state.loading = false;
  if (state.stageInterval) clearInterval(state.stageInterval);

  if (el.imageScanningOverlay) el.imageScanningOverlay.classList.add("hidden");
  if (el.bottomProgressLine) el.bottomProgressLine.classList.add("hidden");
  if (el.btnVerifyAction) el.btnVerifyAction.disabled = false;
  if (el.ctaArrowIcon) el.ctaArrowIcon.classList.remove("hidden");
  if (el.ctaLabelText) el.ctaLabelText.textContent = "Verified — run again";
}

// -----------------------------------------------------------------------------
// Report & Claims Rendering (Dual-Perspective Enabled)
// -----------------------------------------------------------------------------
function renderReport(data) {
  if (!data) return;
  state.currentReport = data;

  // Stop any previous speech synthesis
  stopVoicePlayback();

  // Determine active perspective based on canonical state.analysisMode
  const isAyurveda = (state.analysisMode === "ayurveda");
  const activePerspective = (isAyurveda ? data.ayurveda : data.medical_science) || data;

  // Transform workspace from initial centered mode to 2-column split layout
  if (el.workspaceGrid) {
    el.workspaceGrid.classList.remove("initial-mode");
    el.workspaceGrid.classList.add("analyzed-mode");
  }

  // 1. WhatsApp Share Card (reflecting active perspective)
  const reply = (activePerspective.whatsapp_reply || data.whatsapp_reply || "").trim();
  if (reply) {
    if (el.waReplyTextBody) el.waReplyTextBody.textContent = reply;
    if (el.waPreviewLangTag) el.waPreviewLangTag.textContent = `Preview · ${state.selectedLanguageLabel}`;
    const now = new Date();
    if (el.waTimestampTime) el.waTimestampTime.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    el.whatsappSection?.classList.remove("hidden");
  } else {
    el.whatsappSection?.classList.add("hidden");
  }

  // 2. Executive Summary & Sync Language Dropdown
  const claims = activePerspective.claims || data.claims || [];
  if (data.report_language) {
    state.reportLanguage = String(data.report_language).toLowerCase();
  }
  if (el.reportLangSelect) {
    el.reportLangSelect.value = state.reportLanguage || "english";
  }
  if (el.reportSummaryText) {
    el.reportSummaryText.textContent = activePerspective.overall_summary || data.overall_summary || "No executive clinical summary returned.";
  }

  // Video Exhibit / Transcript (if available)
  if (data.source_type === "video" && (data.transcript || data.extracted_text)) {
    if (el.videoTranscriptText) {
      el.videoTranscriptText.textContent = data.transcript || data.extracted_text || "Audio transcript verified.";
    }
    el.videoReportExhibit?.classList.remove("hidden");
  } else {
    el.videoReportExhibit?.classList.add("hidden");
  }

  // 3. Risk Profile Segmented Bar & Counts
  let criticalCount = 0;
  let moderateCount = 0;
  let lowCount = 0;

  if (el.riskSegmentedBar) el.riskSegmentedBar.innerHTML = "";
  claims.forEach((c) => {
    const rawRisk = (c.risk_severity || c.risk || "low").toLowerCase();
    let barColor = "var(--low)";
    if (rawRisk === "critical") {
      criticalCount++;
      barColor = "var(--critical)";
    } else if (rawRisk === "moderate" || rawRisk === "medium") {
      moderateCount++;
      barColor = "var(--moderate)";
    } else {
      lowCount++;
    }

    if (el.riskSegmentedBar) {
      const seg = document.createElement("span");
      seg.className = "risk-seg";
      seg.style.backgroundColor = barColor;
      el.riskSegmentedBar.appendChild(seg);
    }
  });

  if (el.riskCountCritical) el.riskCountCritical.textContent = criticalCount;
  if (el.riskCountModerate) el.riskCountModerate.textContent = moderateCount;
  if (el.riskCountLow) el.riskCountLow.textContent = lowCount;

  // 4. Claims Articles
  if (el.claimsListContainer) {
    el.claimsListContainer.innerHTML = "";
    claims.forEach((c, idx) => {
      const article = createClaimArticle(c, idx, state.analysisMode);
      el.claimsListContainer.appendChild(article);
    });
  }

  el.reportSection?.classList.remove("hidden");

  // Reset Voice state to ready
  updateVoiceStatus("idle");
}

function createClaimArticle(c, idx, analysisMode) {
  const article = document.createElement("article");
  article.className = "claim-article animate-rise";
  article.style.animationDelay = `${150 + idx * 120}ms`;

  const rawVerdict = c.verdict || "Well Supported";
  const vConfig = VERDICT_CONFIG[rawVerdict] || VERDICT_CONFIG[rawVerdict.toLowerCase()] || {
    tone: "text-muted", color: "var(--muted-foreground)", dot: "bg-muted-foreground", glyph: "✓", label: rawVerdict
  };
  const verdictLabel = c.verdict_label_en || vConfig.label || rawVerdict;

  const rawRisk = (c.risk_severity || c.risk || "Low").toString();
  const rConfig = RISK_CONFIG[rawRisk] || RISK_CONFIG[rawRisk.toLowerCase()] || RISK_CONFIG["Low"];
  const isCritical = (rConfig.text === "critical");

  const confLevel = (c.confidence || "Medium").toLowerCase();
  const confBars = confLevel === "high" ? 3 : confLevel === "low" ? 1 : 2;

  // Evidence Strength
  const evStrength = c.evidence_strength || "Moderate";
  const evStrengthClass = evStrength.toLowerCase();

  // Video Timestamp Badge
  let timestampHtml = "";
  if (c.timestamp) {
    timestampHtml = `<span class="video-timestamp-tag">⏱ ${escapeHtml(c.timestamp)}</span>`;
  }

  // Critical Crimson left rail
  let railHtml = isCritical ? `<span class="critical-crimson-rail"></span>` : "";

  // Confidence meter bars
  let meterBarsHtml = "";
  for (let i = 1; i <= 3; i++) {
    meterBarsHtml += `<span class="meter-bar ${i <= confBars ? 'filled' : 'empty'}"></span>`;
  }

  // FEATURE 1: Conflicting Evidence (Genuine Trusted Source Disagreement Only)
  const evObj = c.evidence || {};
  const conflictingList = Array.isArray(evObj.conflicting) ? evObj.conflicting : (Array.isArray(c.conflicting_evidence) ? c.conflicting_evidence : []);
  let conflictingHtml = "";
  if (conflictingList.length > 0) {
    const confItemsHtml = conflictingList.map(confItem => {
      const srcA = confItem.source_a || {};
      const srcB = confItem.source_b || {};
      return `
        <div class="conflicting-item-wrap">
          <div class="conflicting-sources-grid">
            <div class="conflicting-source-card">
              <div class="conflicting-source-header">
                <span class="conf-src-pill">Source A</span>
                <strong>${escapeHtml(srcA.name || 'Authoritative Source A')}</strong>
              </div>
              <p class="conflicting-pos-text">${escapeHtml(srcA.position || 'Stance on this claim.')}</p>
              ${srcA.url ? `<a href="${escapeHtml(srcA.url)}" target="_blank" rel="noopener noreferrer" class="btn-open-source-link"><span>Verify ↗</span></a>` : ''}
            </div>
            <div class="conflicting-source-card">
              <div class="conflicting-source-header">
                <span class="conf-src-pill">Source B</span>
                <strong>${escapeHtml(srcB.name || 'Authoritative Source B')}</strong>
              </div>
              <p class="conflicting-pos-text">${escapeHtml(srcB.position || 'Divergent stance on this claim.')}</p>
              ${srcB.url ? `<a href="${escapeHtml(srcB.url)}" target="_blank" rel="noopener noreferrer" class="btn-open-source-link"><span>Verify ↗</span></a>` : ''}
            </div>
          </div>
          ${confItem.why_they_differ ? `
            <div class="conflicting-context-row">
              <strong class="label-mono" style="font-weight: 700; color: var(--foreground);">Why They Differ:</strong>
              <span>${escapeHtml(confItem.why_they_differ)}</span>
            </div>
          ` : ''}
          ${confItem.important_context ? `
            <div class="conflicting-context-row" style="background-color: var(--muted); padding: 0.375rem 0.5rem; border-radius: 4px; margin-top: 0.25rem;">
              <strong class="label-mono" style="font-weight: 700; color: var(--brand);">Important Context:</strong>
              <span>${escapeHtml(confItem.important_context)}</span>
            </div>
          ` : ''}
        </div>
      `;
    }).join("");

    conflictingHtml = `
      <div class="conflicting-evidence-card">
        <div class="conflicting-evidence-header">
          <span style="font-size: 1rem;">⚖️</span>
          <span class="conflicting-heading-text"><strong>Trusted Sources Disagree</strong></span>
          <span class="badge-concept-tag" style="background-color: #FEF3C7; color: #92400E; border-color: #FDE68A; font-weight: 600;">Genuine Clinical Divergence</span>
        </div>
        <div class="conflicting-evidence-body">
          ${confItemsHtml}
        </div>
      </div>
    `;
  }

  // FEATURE 2: Information-Risk / Manipulation / Fear Detection
  const infoRisk = c.information_risk || {};
  const infoRiskLevel = (infoRisk.level || "low").toLowerCase();
  const infoRiskLabel = infoRisk.level_label_en || (infoRiskLevel === 'high' ? 'High' : infoRiskLevel === 'moderate' ? 'Moderate' : 'Low');
  const infoRiskSignals = Array.isArray(infoRisk.signals) ? infoRisk.signals : [];
  const infoRiskSummary = infoRisk.summary || "";

  let infoRiskCardHtml = "";
  if (infoRiskSignals.length > 0 || infoRiskLevel === 'high' || infoRiskLevel === 'moderate') {
    const signalChipsHtml = infoRiskSignals.map(sig => {
      const typeLabel = sig.type_label_en || sig.type || "Manipulation Pattern";
      const exp = sig.explanation || "";
      const span = sig.evidence_span || "";
      return `
        <div class="info-risk-signal-item">
          <div class="info-risk-signal-header">
            <span class="info-risk-signal-chip signal-${(sig.severity || 'moderate').toLowerCase()}">⚠️ ${escapeHtml(typeLabel)}</span>
            ${span ? `<span class="info-risk-span-quote">“${escapeHtml(span)}”</span>` : ''}
          </div>
          ${exp ? `<p class="info-risk-signal-exp">${escapeHtml(exp)}</p>` : ''}
        </div>
      `;
    }).join("");

    infoRiskCardHtml = `
      <div class="info-risk-card info-risk-${infoRiskLevel}">
        <div class="info-risk-card-header">
          <div style="display: flex; align-items: center; gap: 0.375rem;">
            <span>🛡️</span>
            <span class="info-risk-heading-text"><strong>Information Risk & Communication Patterns</strong></span>
          </div>
          <span class="info-risk-level-badge level-${infoRiskLevel}">${escapeHtml(infoRiskLabel)} Risk</span>
        </div>
        <div class="info-risk-card-body">
          ${signalChipsHtml ? `<div class="info-risk-signals-container">${signalChipsHtml}</div>` : ''}
          ${infoRiskSummary ? `<p class="info-risk-summary-text">${escapeHtml(infoRiskSummary)}</p>` : ''}
        </div>
      </div>
    `;
  }

  // FEATURE 3: Context-Aware Claim Analysis (Challenge 2)
  const ctx = c.context_analysis || {};
  const ctxStatus = (ctx.context_status || "adequate").toLowerCase();
  const ctxStatusLabel = ctx.context_status_label_en || (
    ctxStatus === 'adequate' ? 'Context Adequate' :
    ctxStatus === 'partially_missing' ? 'Context Missing' :
    ctxStatus === 'materially_missing' ? 'Materially Missing Context' :
    ctxStatus === 'altered' ? 'Context Altered' :
    ctxStatus === 'insufficient_context' ? 'Insufficient Context' : 'Context Checked'
  );
  const ctxGlyph = ctx.context_status_glyph || (ctxStatus === 'adequate' ? '✓' : ctxStatus === 'insufficient_context' ? '?' : '⚠');
  const missingContextList = Array.isArray(ctx.missing_context) ? ctx.missing_context : [];
  const alteredContextList = Array.isArray(ctx.altered_context) ? ctx.altered_context : [];
  const manipulationsList = Array.isArray(ctx.context_manipulation) ? ctx.context_manipulation : [];
  const interpEffect = ctx.interpretation_effect || "";
  const ctxAssessment = ctx.context_aware_assessment || "";

  let contextCheckHtml = "";
  const hasContextDetails = missingContextList.length > 0 || alteredContextList.length > 0 || manipulationsList.length > 0 || interpEffect || ctxStatus !== 'adequate';

  if (hasContextDetails) {
    let missingHtml = "";
    if (missingContextList.length > 0) {
      const missItems = missingContextList.map(m => {
        const factorName = (typeof m === 'object' && m !== null) ? (m.factor || 'Context') : String(m);
        const why = (typeof m === 'object' && m !== null) ? (m.why_it_matters || '') : '';
        return `
          <div class="context-factor-item">
            <span class="context-factor-tag tag-missing">Missing: ${escapeHtml(factorName)}</span>
            ${why ? `<span class="context-factor-exp">${escapeHtml(why)}</span>` : ''}
          </div>
        `;
      }).join("");
      missingHtml = `
        <div class="context-factor-section">
          <strong class="context-subheading">WHAT'S MISSING</strong>
          <div class="context-factors-list">${missItems}</div>
        </div>
      `;
    }

    let alteredHtml = "";
    if (alteredContextList.length > 0) {
      const altItems = alteredContextList.map(a => {
        const factor = (typeof a === 'object' && a !== null) ? (a.factor || 'Parameter') : 'Context';
        const exp = (typeof a === 'object' && a !== null) ? (a.explanation || '') : String(a);
        return `
          <div class="context-factor-item">
            <span class="context-factor-tag tag-altered">Altered: ${escapeHtml(factor)}</span>
            ${exp ? `<span class="context-factor-exp">${escapeHtml(exp)}</span>` : ''}
          </div>
        `;
      }).join("");
      alteredHtml = `
        <div class="context-factor-section">
          <strong class="context-subheading">ALTERED CONTEXT</strong>
          <div class="context-factors-list">${altItems}</div>
        </div>
      `;
    }

    let manipulationsHtml = "";
    if (manipulationsList.length > 0 && !missingHtml && !alteredHtml) {
      const manipItems = manipulationsList.map(m => {
        const typeLabel = m.type_label_en || m.type || 'Context Adjustment';
        const exp = m.explanation || '';
        return `
          <div class="context-factor-item">
            <span class="context-factor-tag tag-altered">${escapeHtml(typeLabel)}</span>
            ${exp ? `<span class="context-factor-exp">${escapeHtml(exp)}</span>` : ''}
          </div>
        `;
      }).join("");
      manipulationsHtml = `
        <div class="context-factor-section">
          <strong class="context-subheading">CONTEXT ADJUSTMENTS</strong>
          <div class="context-factors-list">${manipItems}</div>
        </div>
      `;
    }

    contextCheckHtml = `
      <div class="context-check-card status-${ctxStatus}">
        <div class="context-check-header">
          <div style="display: flex; align-items: center; gap: 0.45rem;">
            <span class="context-header-icon">${ctxGlyph}</span>
            <span class="context-heading-text"><strong>CONTEXT CHECK</strong></span>
          </div>
          <span class="context-status-badge status-${ctxStatus}">${ctxGlyph} ${escapeHtml(ctxStatusLabel)}</span>
        </div>
        <div class="context-check-body">
          ${missingHtml}
          ${alteredHtml}
          ${manipulationsHtml}
          ${interpEffect ? `
            <div class="context-impact-row">
              <strong class="context-subheading">HOW THE CLAIM CHANGES</strong>
              <p class="context-impact-p">${escapeHtml(interpEffect)}</p>
            </div>
          ` : ''}
          ${ctxAssessment && ctxAssessment !== interpEffect ? `
            <div class="context-assessment-row">
              <strong class="context-subheading">WHY IT MATTERS</strong>
              <p class="context-impact-p">${escapeHtml(ctxAssessment)}</p>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  // "Why Did Jaanch Reach This Conclusion?" (Structured, Expandable, Zero CoT leakage)
  const why = c.why_conclusion || {};
  const whyAssertion = (typeof why === 'object' && why !== null) ? (why.assertion || '') : '';
  const whyEvidence = (typeof why === 'object' && why !== null) ? (why.evidence_considered || '') : '';
  const whyFactor = (typeof why === 'object' && why !== null) ? (why.key_factor || '') : '';
  const whySummary = (typeof why === 'object' && why !== null) ? (why.summary || '') : (typeof why === 'string' ? why : '');

  let whyConclusionHtml = "";
  if (whySummary || whyAssertion || whyEvidence || whyFactor) {
    whyConclusionHtml = `
      <div class="why-conclusion-card">
        <button type="button" class="why-conclusion-trigger" aria-expanded="false">
          <span style="display: flex; align-items: center; gap: 0.5rem;">
            <svg viewBox="0 0 24 24" style="height: 0.9375rem; width: 0.9375rem; color: var(--brand); flex-shrink: 0;" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
            <span class="why-title-text"><strong>Why did Jaanch reach this conclusion?</strong> <span class="why-subtitle-micro">Evidence & reasoning summary</span></span>
          </span>
          <svg viewBox="0 0 24 24" class="why-chevron-icon" style="height: 0.875rem; width: 0.875rem; transition: transform 0.2s;" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
        <div class="why-conclusion-body hidden">
          ${whyAssertion ? `<div class="why-factor-row"><span class="why-factor-label">Assertion</span><span>${escapeHtml(whyAssertion)}</span></div>` : ''}
          ${whyEvidence ? `<div class="why-factor-row"><span class="why-factor-label">Evidence</span><span>${escapeHtml(whyEvidence)}</span></div>` : ''}
          ${whyFactor ? `<div class="why-factor-row"><span class="why-factor-label">Key Factor</span><span>${escapeHtml(whyFactor)}</span></div>` : ''}
          ${whySummary ? `<div class="why-factor-row"><span class="why-factor-label">Conclusion</span><span>${escapeHtml(whySummary)}</span></div>` : ''}
        </div>
      </div>
    `;
  }

  // Red Flags list
  const redFlags = Array.isArray(c.red_flags) ? c.red_flags : (Array.isArray(c.redFlags) ? c.redFlags : []);
  let redFlagsHtml = "";
  if (redFlags.length > 0) {
    const items = redFlags.map(f => {
      const fStr = (typeof f === 'object' && f !== null) ? (f.description || f.flag || JSON.stringify(f)) : String(f);
      return `<li><span style="color: var(--critical); font-weight: bold;">—</span><span>${escapeHtml(fStr)}</span></li>`;
    }).join("");
    redFlagsHtml = `
      <div class="accordion-item">
        <button type="button" class="accordion-trigger-btn">
          <span class="accordion-trigger-title">Red flags</span>
          <svg viewBox="0 0 24 24" class="accordion-chevron" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
        <div class="accordion-collapsible-body">
          <div class="accordion-content-inner">
            <ul class="red-flags-ul">${items}</ul>
          </div>
        </div>
      </div>
    `;
  }

  // Critical Alert Box
  const safetyNote = (typeof c.safety_note === 'string' ? c.safety_note : '') || (typeof c.safetyNote === 'string' ? c.safetyNote : '');
  let criticalAlertHtml = "";
  if (isCritical && safetyNote) {
    criticalAlertHtml = `
      <div class="critical-alert-box">
        <svg viewBox="0 0 24 24" style="height: 1rem; width: 1rem; flex-shrink: 0; margin-top: 0.125rem;" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
        <span><strong style="font-weight: 600;">High-risk advice.</strong> ${escapeHtml(safetyNote)}</span>
      </div>
    `;
  }

  const explanationStr = (typeof c.explanation === 'string' ? c.explanation : '') || '';

  article.innerHTML = `
    ${railHtml}
    <aside class="claim-meta-aside">
      <div>
        <p class="label-mono" style="color: var(--muted-foreground);">CLAIM</p>
        <p class="claim-number-big">${String(idx + 1).padStart(2, "0")}</p>
      </div>
      <div>
        <p class="label-mono" style="color: var(--muted-foreground);">RISK SEVERITY</p>
        <p class="badge-risk-tag ${rConfig.text}">
          ${isCritical ? `
            <svg viewBox="0 0 24 24" style="height: 0.875rem; width: 0.875rem;" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
          ` : ''}
          ${escapeHtml(rConfig.label || rConfig.text)}
        </p>
      </div>
    </aside>

    <div style="min-width: 0; flex: 1;">
      <div class="claim-top-header" style="display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; flex-wrap: wrap; margin-bottom: 0.375rem;">
        <div class="verdict-line">
          <span class="verdict-circle" style="background-color: ${vConfig.color};">${vConfig.glyph}</span>
          <span class="verdict-text-label" style="color: ${vConfig.color};">${escapeHtml(verdictLabel)}</span>
          ${timestampHtml}
        </div>
        <div class="claim-top-meta-badges" style="display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap;">
          <div>
            <p class="label-mono" style="color: var(--muted-foreground); margin: 0 0 0.25rem 0;">EVIDENCE STRENGTH</p>
            <div>
              <span class="evidence-strength-badge ${evStrengthClass}">${escapeHtml(evStrength)}</span>
            </div>
          </div>
          <div>
            <p class="label-mono" style="color: var(--muted-foreground); margin: 0 0 0.25rem 0;">CONTEXT STATUS</p>
            <div>
              <span class="context-status-aside-badge status-${ctxStatus}">${ctxGlyph} ${escapeHtml(ctxStatusLabel)}</span>
            </div>
          </div>
        </div>
      </div>

      <blockquote class="claim-quote-h3">“${escapeHtml(c.claim || '')}”</blockquote>
      <p class="claim-explanation-p">${escapeHtml(explanationStr)}</p>

      ${contextCheckHtml}
      ${conflictingHtml}
      ${whyConclusionHtml}
      ${criticalAlertHtml}

      ${redFlagsHtml ? `<div class="accordion-sections-wrap">${redFlagsHtml}</div>` : ''}
    </div>
  `;

  // Bind why conclusion trigger
  const whyBtn = article.querySelector(".why-conclusion-trigger");
  if (whyBtn) {
    whyBtn.addEventListener("click", () => {
      const body = article.querySelector(".why-conclusion-body");
      const chevron = whyBtn.querySelector(".why-chevron-icon");
      const isHidden = body?.classList.toggle("hidden");
      whyBtn.setAttribute("aria-expanded", !isHidden);
      if (chevron) chevron.style.transform = isHidden ? "rotate(0deg)" : "rotate(180deg)";
    });
  }

  // Bind standard accordion triggers
  article.querySelectorAll(".accordion-trigger-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".accordion-item");
      item.classList.toggle("open");
    });
  });

  return article;
}

// -----------------------------------------------------------------------------
// FEATURE 2: Full Report Voice Output (Web Speech Synthesis)
// -----------------------------------------------------------------------------
function initVoiceOutput() {
  if (!('speechSynthesis' in window)) {
    if (el.reportVoiceToolbar) el.reportVoiceToolbar.style.display = "none";
    return;
  }

  el.btnVoicePlay?.addEventListener("click", handleVoicePlay);
  el.btnVoicePause?.addEventListener("click", handleVoicePause);
  el.btnVoiceStop?.addEventListener("click", handleVoiceStop);
  el.btnVoiceReplay?.addEventListener("click", handleVoiceReplay);
}

function assembleFullSpokenReportText(report) {
  if (!report) return "";
  
  // Use active perspective if available
  const isAyur = (state.analysisMode === "ayurveda");
  const activePersp = (isAyur ? report.ayurveda : report.medical_science) || report;
  const parts = [];

  // Summary
  const summary = activePersp.overall_summary || report.overall_summary;
  if (summary) {
    parts.push(`Executive Summary: ${summary}.`);
  }

  // Claims
  const claims = activePersp.claims || report.claims || [];
  claims.forEach((c, idx) => {
    parts.push(`Claim number ${idx + 1}: ${c.claim}.`);
    parts.push(`Verdict: ${c.verdict_label_en || c.verdict || 'Evaluated'}.`);
    parts.push(`Risk severity is ${c.risk_severity || 'Low'}, with ${c.confidence || 'Medium'} model confidence and ${c.evidence_strength || 'Moderate'} evidence strength.`);
    
    if (c.explanation) {
      parts.push(`Explanation: ${c.explanation}.`);
    }

    if (c.information_risk && typeof c.information_risk === 'object' && c.information_risk.level && c.information_risk.level !== 'low') {
      parts.push(`Information risk is ${c.information_risk.level}. ${c.information_risk.summary || ''}`);
    }

    if (c.evidence && c.evidence.conflicting && c.evidence.conflicting.length > 0) {
      const conf = c.evidence.conflicting[0];
      parts.push(`Trusted sources disagree on this claim: ${conf.why_they_differ || ''}`);
    }

    if (c.why_conclusion && typeof c.why_conclusion === 'object' && c.why_conclusion.summary) {
      parts.push(`Reasoning: ${c.why_conclusion.summary}.`);
    }

    if (c.safety_note) {
      parts.push(`Safety notice: ${c.safety_note}.`);
    }
  });

  const waReply = activePersp.whatsapp_reply || report.whatsapp_reply;
  if (waReply) {
    parts.push(`Generated response for WhatsApp: ${waReply}.`);
  }

  return parts.join(" ");
}

function handleVoicePlay() {
  if (state.voiceState === "paused") {
    window.speechSynthesis.resume();
    updateVoiceStatus("playing");
    return;
  }

  if (!state.currentReport) {
    showToast("No analysis active to play.");
    return;
  }

  stopVoicePlayback();

  const spokenText = assembleFullSpokenReportText(state.currentReport);
  if (!spokenText.trim()) return;

  state.utterance = new SpeechSynthesisUtterance(spokenText);
  state.utterance.rate = 1.0;
  state.utterance.pitch = 1.0;

  // Language assignment
  const lang = (state.reportLanguage || "english").toLowerCase();
  if (lang.includes("hindi") || lang === "hi") {
    state.utterance.lang = "hi-IN";
  } else {
    state.utterance.lang = "en-US";
  }

  state.utterance.onstart = () => updateVoiceStatus("playing");
  state.utterance.onend = () => updateVoiceStatus("completed");
  state.utterance.onerror = (e) => {
    console.warn("Speech error:", e);
    updateVoiceStatus("idle");
  };

  window.speechSynthesis.speak(state.utterance);
}

function handleVoicePause() {
  if (state.voiceState === "playing") {
    window.speechSynthesis.pause();
    updateVoiceStatus("paused");
  } else if (state.voiceState === "paused") {
    window.speechSynthesis.resume();
    updateVoiceStatus("playing");
  }
}

function handleVoiceStop() {
  stopVoicePlayback();
  updateVoiceStatus("idle");
}

function handleVoiceReplay() {
  stopVoicePlayback();
  handleVoicePlay();
}

function stopVoicePlayback() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  state.voiceState = "idle";
}

function updateVoiceStatus(status) {
  state.voiceState = status;
  if (status === "playing") {
    if (el.voiceStatusText) el.voiceStatusText.textContent = "Speaking…";
    if (el.voiceStatusDot) el.voiceStatusDot.style.backgroundColor = "var(--critical)";
    if (el.btnVoicePlay) {
      el.btnVoicePlay.disabled = true;
      el.btnVoicePlay.classList.add("is-playing");
    }
    if (el.btnVoicePause) el.btnVoicePause.disabled = false;
    if (el.btnVoiceStop) el.btnVoiceStop.disabled = false;
  } else if (status === "paused") {
    if (el.voiceStatusText) el.voiceStatusText.textContent = "Paused";
    if (el.voiceStatusDot) el.voiceStatusDot.style.backgroundColor = "var(--moderate)";
    if (el.btnVoicePlay) {
      el.btnVoicePlay.disabled = false;
      el.btnVoicePlay.classList.remove("is-playing");
    }
    if (el.btnVoicePause) el.btnVoicePause.disabled = false;
    if (el.btnVoiceStop) el.btnVoiceStop.disabled = false;
  } else if (status === "completed") {
    if (el.voiceStatusText) el.voiceStatusText.textContent = "Completed";
    if (el.voiceStatusDot) el.voiceStatusDot.style.backgroundColor = "var(--low)";
    if (el.btnVoicePlay) {
      el.btnVoicePlay.disabled = false;
      el.btnVoicePlay.classList.remove("is-playing");
    }
    if (el.btnVoicePause) el.btnVoicePause.disabled = true;
    if (el.btnVoiceStop) el.btnVoiceStop.disabled = true;
  } else {
    if (el.voiceStatusText) el.voiceStatusText.textContent = "Ready";
    if (el.voiceStatusDot) el.voiceStatusDot.style.backgroundColor = "var(--brand)";
    if (el.btnVoicePlay) {
      el.btnVoicePlay.disabled = false;
      el.btnVoicePlay.classList.remove("is-playing");
    }
    if (el.btnVoicePause) el.btnVoicePause.disabled = true;
    if (el.btnVoiceStop) el.btnVoiceStop.disabled = true;
  }
}

// -----------------------------------------------------------------------------
// FEATURE 4: Live Full Report Language Translation (No re-analysis)
// -----------------------------------------------------------------------------
function initReportTranslation() {
  el.reportLangSelect?.addEventListener("change", async (e) => {
    const targetLang = e.target.value;
    if (targetLang === state.reportLanguage || !state.currentReport) return;
    await translateReportView(targetLang);
  });
}

async function translateReportView(targetLang) {
  if (!state.currentReport) return;

  stopVoicePlayback();
  if (el.reportLangSelect) el.reportLangSelect.disabled = true;

  const targetLabel = targetLang === "hindi" ? "हिंदी (Hindi)" : targetLang === "hinglish" ? "Hinglish" : "English";
  showToast(`Translating report into ${targetLabel}…`);

  try {
    const res = await fetch("/api/translate-report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        report: state.currentReport,
        target_language: targetLang
      })
    });

    const translated = await res.json();
    if (!res.ok) throw new Error(translated.message || "Translation failed.");

    state.reportLanguage = targetLang;
    renderReport(translated);
    showToast(`Report converted to ${targetLabel}.`);

  } catch (err) {
    if (el.reportLangSelect) {
      el.reportLangSelect.value = state.reportLanguage || "english";
    }
    showToast(`Could not translate report: ${err.message}`);
  } finally {
    if (el.reportLangSelect) {
      el.reportLangSelect.disabled = false;
    }
  }
}

// -----------------------------------------------------------------------------
// WhatsApp Copy & Share Handlers
// -----------------------------------------------------------------------------
function initWhatsAppActions() {
  el.btnCopyWaReply?.addEventListener("click", copyWhatsApp);
  el.btnShareWaExternal?.addEventListener("click", shareWhatsApp);
}

async function copyWhatsApp() {
  const text = el.waReplyTextBody?.textContent;
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  if (el.copyReplyBtnLabel) el.copyReplyBtnLabel.textContent = "Copied";
  if (el.copyIconSvg) el.copyIconSvg.innerHTML = `<polyline points="20 6 9 17 4 12"></polyline>`;
  showToast("Reply template copied to clipboard.");

  setTimeout(() => {
    if (el.copyReplyBtnLabel) el.copyReplyBtnLabel.textContent = "Copy reply";
    if (el.copyIconSvg) el.copyIconSvg.innerHTML = `<rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>`;
  }, 2000);
}

function shareWhatsApp() {
  const text = el.waReplyTextBody?.textContent;
  if (!text) return;

  if (el.shareWaBtnLabel) el.shareWaBtnLabel.textContent = "Opening WhatsApp…";
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");

  setTimeout(() => {
    if (el.shareWaBtnLabel) el.shareWaBtnLabel.textContent = "Share to WhatsApp";
  }, 2500);
}

// -----------------------------------------------------------------------------
// "How It Works" Modal Dialog
// -----------------------------------------------------------------------------
function initModal() {
  el.howItWorksBtn?.addEventListener("click", () => {
    el.modalHowItWorks?.classList.remove("hidden");
  });

  const closeModal = () => {
    el.modalHowItWorks?.classList.add("hidden");
  };

  el.modalCloseBtn?.addEventListener("click", closeModal);
  el.modalHowItWorks?.addEventListener("click", (e) => {
    if (e.target === el.modalHowItWorks) closeModal();
  });
}

// -----------------------------------------------------------------------------
// Toast Notice & Utilities
// -----------------------------------------------------------------------------
function showToast(msg) {
  if (!el.toastNotice || !el.toastNoticeMsg) return;
  el.toastNoticeMsg.textContent = msg;
  el.toastNotice.classList.remove("hidden");
  setTimeout(() => {
    el.toastNotice.classList.add("hidden");
  }, 3000);
}

function escapeHtml(str) {
  if (!str) return "";
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

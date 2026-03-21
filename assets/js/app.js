import { cloudConfig } from "./config.js";
import { demoScenarios, patternDefinitions } from "./data.js";
import { analyzeContent, enrichWithCloudProxy, enrichWithGroq, generateReport } from "./engine.js";

const settingsStorageKey = "trustlens-cloud-settings";

const supportedOcrTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
const defaultDemoScenario = demoScenarios.find((scenario) => scenario.id === "job") || demoScenarios[0];

const state = {
  imageFile: null,
  imageUrl: "",
  ocrText: "",
  settings: loadSettings(),
};

const elements = {
  text: document.querySelector("#analysis-text"),
  url: document.querySelector("#analysis-url"),
  imageInput: document.querySelector("#image-input"),
  uploadBox: document.querySelector("#upload-box"),
  imagePreviewWrap: document.querySelector("#image-preview-wrap"),
  imagePreview: document.querySelector("#image-preview"),
  imageName: document.querySelector("#image-name"),
  ocrPreviewWrap: document.querySelector("#ocr-preview-wrap"),
  ocrStatus: document.querySelector("#ocr-status"),
  ocrText: document.querySelector("#ocr-text"),
  analyzeButton: document.querySelector("#analyze-button"),
  clearButton: document.querySelector("#clear-button"),
  scenarioChips: document.querySelector("#scenario-chips"),
  riskRing: document.querySelector("#risk-ring"),
  riskScore: document.querySelector("#risk-score"),
  riskLabel: document.querySelector("#risk-label"),
  summaryHeadline: document.querySelector("#summary-headline"),
  summaryText: document.querySelector("#summary-text"),
  patternBars: document.querySelector("#pattern-bars"),
  evidenceList: document.querySelector("#evidence-list"),
  actionList: document.querySelector("#action-list"),
  replyDraft: document.querySelector("#reply-draft"),
  reportOutput: document.querySelector("#report-output"),
  copyReply: document.querySelector("#copy-reply"),
  analysisMode: document.querySelector("#analysis-mode"),
  settingsDrawer: document.querySelector("#settings-drawer"),
  toggleSettings: document.querySelector("#toggle-settings"),
  closeSettings: document.querySelector("#close-settings"),
  proxyUrlInput: document.querySelector("#proxy-url-input"),
  apiKeyInput: document.querySelector("#api-key-input"),
  modelInput: document.querySelector("#model-input"),
  saveSettings: document.querySelector("#save-settings"),
  resetSettings: document.querySelector("#reset-settings"),
  loadBestDemo: document.querySelector("#load-best-demo"),
  presenterMode: document.querySelector("#presenter-mode"),
  resetPitch: document.querySelector("#reset-pitch"),
};

function loadSettings() {
  const saved = window.localStorage.getItem(settingsStorageKey);
  if (!saved) {
    return { ...cloudConfig };
  }

  try {
    return { ...cloudConfig, ...JSON.parse(saved) };
  } catch {
    return { ...cloudConfig };
  }
}

function saveSettings(settings) {
  state.settings = settings;
  window.localStorage.setItem(settingsStorageKey, JSON.stringify(settings));
}

function applySettingsToForm() {
  elements.proxyUrlInput.value = state.settings.proxyUrl || "";
  elements.apiKeyInput.value = state.settings.apiKey || "";
  elements.modelInput.value = state.settings.model || cloudConfig.model;
  updateModePill();
}

function hasProxyUrl() {
  return Boolean(state.settings.proxyUrl?.trim());
}

function hasBrowserKey() {
  return Boolean(state.settings.apiKey?.trim());
}

function updateModePill({ cloudUsed = false, source = "" } = {}) {
  if (cloudUsed && source === "proxy") {
    elements.analysisMode.textContent = "Secure cloud proxy";
    return;
  }

  if (cloudUsed && source === "browserKey") {
    elements.analysisMode.textContent = "Cloud + local AI";
    return;
  }

  if (source === "proxyError") {
    elements.analysisMode.textContent = hasBrowserKey() ? "Proxy fallback" : "Local AI fallback";
    return;
  }

  if (source === "browserKeyError") {
    elements.analysisMode.textContent = hasProxyUrl() ? "Proxy ready" : "Local AI fallback";
    return;
  }

  if (hasProxyUrl()) {
    elements.analysisMode.textContent = "Proxy ready";
    return;
  }

  elements.analysisMode.textContent = hasBrowserKey() ? "Browser-key fallback" : "Demo mode";
}

function setActiveScenario(id) {
  elements.scenarioChips.querySelectorAll("[data-scenario-id]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.scenarioId === id);
  });
}

function setPresenterMode(enabled) {
  document.body.classList.toggle("presenter-mode", enabled);
  if (elements.presenterMode) {
    elements.presenterMode.textContent = enabled ? "Exit presenter mode" : "Presenter mode";
  }
}

function togglePresenterMode() {
  setPresenterMode(!document.body.classList.contains("presenter-mode"));
}

function revealOnScroll() {
  const revealables = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.14 }
  );

  revealables.forEach((element) => observer.observe(element));
}

function setVerdictVisual(score, label) {
  const color =
    score > 85 ? "#ff6f6b" : score > 65 ? "#ff925f" : score > 40 ? "#ffb65c" : "#7df9cf";

  elements.riskRing.style.setProperty("--score", String(score));
  elements.riskRing.style.setProperty("--ring-color", color);
  elements.riskScore.textContent = String(score);
  elements.riskLabel.textContent = label;
  elements.riskLabel.style.color = color;
}

function renderPatterns(patterns) {
  const rows = patternDefinitions
    .map((pattern) => {
      const value = Math.round(patterns[pattern.key] || 0);
      return `
        <div class="pattern-row">
          <div class="pattern-label">
            <span>${pattern.label}</span>
            <strong>${value}</strong>
          </div>
          <div class="pattern-track">
            <div class="pattern-fill" style="width: ${value}%"></div>
          </div>
        </div>
      `;
    })
    .join("");

  elements.patternBars.innerHTML = rows;
}

function renderEvidence(evidence) {
  elements.evidenceList.innerHTML =
    evidence
      .slice(0, 6)
      .map(
        (item) => `
          <article class="evidence-item">
            <h4>${item.title}</h4>
            <p>${item.detail}</p>
          </article>
        `
      )
      .join("") ||
    `
      <article class="evidence-item">
        <h4>No strong evidence yet</h4>
        <p>TrustLens needs more context to identify risk signals.</p>
      </article>
    `;
}

function renderActions(actions) {
  elements.actionList.innerHTML =
    actions
      .map(
        (item) => `
          <article class="action-item">
            <h4>${item.title}</h4>
            <p>${item.detail}</p>
          </article>
        `
      )
      .join("") ||
    `
      <article class="action-item">
        <h4>Verify carefully</h4>
        <p>Use an official source before you trust the sender.</p>
      </article>
    `;
}

function renderResult(result, cloudResult = null) {
  const cloudVerdict = cloudResult?.verdict?.trim();
  const cloudExplanation = cloudResult?.explanation?.trim();
  const cloudActions = Array.isArray(cloudResult?.actions)
    ? cloudResult.actions.map((item) =>
        typeof item === "string" ? { title: "Recommended action", detail: item } : item
      )
    : null;

  setVerdictVisual(result.score, result.label);
  elements.summaryHeadline.textContent = cloudVerdict || result.summary.headline;
  elements.summaryText.textContent = cloudExplanation || result.summary.detail;
  renderPatterns(result.patterns);
  renderEvidence(result.evidence);
  renderActions(cloudActions || result.actions);
  elements.replyDraft.value = cloudResult?.safeReply?.trim() || result.reply;
  elements.reportOutput.value = generateReport(result);
}

function setStatusState({ headline, detail, score = 0, label = "Awaiting analysis" }) {
  setVerdictVisual(score, label);
  elements.summaryHeadline.textContent = headline;
  elements.summaryText.textContent = detail;
}

function renderScenarioChips() {
  elements.scenarioChips.innerHTML = demoScenarios
    .map(
      (scenario) => `
        <button class="chip" type="button" data-scenario-id="${scenario.id}">
          ${scenario.label}
        </button>
      `
    )
    .join("");

  elements.scenarioChips.querySelectorAll("[data-scenario-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const scenario = demoScenarios.find((item) => item.id === button.dataset.scenarioId);
      if (scenario) {
        loadScenario(scenario, true);
      }
    });
  });
}

function loadScenario(scenario, shouldAnalyze = false) {
  elements.text.value = scenario.text;
  elements.url.value = scenario.url;
  clearImageState();
  setActiveScenario(scenario.id);
  setStatusState({
    headline: `${scenario.label} loaded`,
    detail: "Click Analyze Content to run the TrustLens scan.",
  });

  if (shouldAnalyze) {
    runAnalysis();
  }
}

function clearImageState() {
  if (state.imageUrl) {
    URL.revokeObjectURL(state.imageUrl);
  }

  state.imageFile = null;
  state.imageUrl = "";
  state.ocrText = "";
  elements.imageInput.value = "";
  elements.imagePreviewWrap.classList.add("hidden");
  elements.ocrPreviewWrap.classList.add("hidden");
  elements.imagePreview.removeAttribute("src");
  elements.imageName.textContent = "";
  elements.ocrStatus.textContent = "Waiting for image";
  elements.ocrText.textContent = "Upload an image to extract text.";
}

function clearAll() {
  elements.text.value = "";
  elements.url.value = "";
  clearImageState();
  setActiveScenario("");
  elements.replyDraft.value = "";
  elements.reportOutput.value = "";
  elements.patternBars.innerHTML = "";
  elements.evidenceList.innerHTML = "";
  elements.actionList.innerHTML = "";
  setStatusState({
    headline: "Paste suspicious content to begin.",
    detail:
      "TrustLens will explain the strongest risk signals, likely scam pattern, and safest response.",
  });
}

function handleImage(file) {
  clearImageState();

  if (!supportedOcrTypes.has(file.type)) {
    elements.ocrPreviewWrap.classList.remove("hidden");
    elements.ocrStatus.textContent = "Unsupported image type";
    elements.ocrText.textContent = "Use a PNG, JPG, or WEBP screenshot for OCR.";
    return;
  }

  state.imageFile = file;
  state.imageUrl = URL.createObjectURL(file);
  elements.imagePreview.src = state.imageUrl;
  elements.imageName.textContent = file.name;
  elements.imagePreviewWrap.classList.remove("hidden");
  elements.ocrPreviewWrap.classList.remove("hidden");
  elements.ocrStatus.textContent = "Ready to extract";
  elements.ocrText.textContent = "OCR will run automatically during analysis.";
}

async function runOcr() {
  if (!state.imageFile || !window.Tesseract) {
    return "";
  }

  elements.ocrPreviewWrap.classList.remove("hidden");
  elements.ocrStatus.textContent = "Extracting text...";
  elements.ocrText.textContent = "Reading screenshot content.";

  try {
    const result = await window.Tesseract.recognize(state.imageFile, "eng", {
      logger: (message) => {
        if (message.status === "recognizing text") {
          elements.ocrStatus.textContent = `OCR ${Math.round((message.progress || 0) * 100)}%`;
        }
      },
    });

    state.ocrText = result.data.text.trim();
    elements.ocrStatus.textContent = state.ocrText ? "Extraction complete" : "No text detected";
    elements.ocrText.textContent = state.ocrText || "TrustLens could not detect readable text in this screenshot.";
    return state.ocrText;
  } catch (error) {
    elements.ocrStatus.textContent = "OCR failed";
    elements.ocrText.textContent = "The screenshot could not be processed. You can still paste the text manually.";
    return "";
  }
}

async function runAnalysis() {
  const text = elements.text.value.trim();
  const url = elements.url.value.trim();

  if (!text && !url && !state.imageFile) {
    setStatusState({
      headline: "No content to analyze.",
      detail: "Paste suspicious text, add a URL, or upload a screenshot first.",
      label: "Waiting for input",
    });
    return;
  }

  elements.analyzeButton.disabled = true;
  elements.analyzeButton.textContent = "Analyzing...";
  setStatusState({
    headline: "Running TrustLens scan...",
    detail: "Extracting patterns, evidence, and recommended actions.",
    label: "Analyzing",
  });

  try {
    const ocrText = state.imageFile ? await runOcr() : state.ocrText;
    const heuristics = analyzeContent({ text, url, ocrText });
    let cloudResult = null;
    let cloudMode = { cloudUsed: false, source: "" };

    if (hasProxyUrl()) {
      try {
        cloudResult = await enrichWithCloudProxy({
          proxyUrl: state.settings.proxyUrl.trim(),
          model: state.settings.model || cloudConfig.model,
          content: { text, url, ocrText },
          heuristics,
        });
        cloudMode = { cloudUsed: true, source: "proxy" };
      } catch (error) {
        cloudMode = { cloudUsed: false, source: "proxyError" };
      }
    }

    if (!cloudResult && hasBrowserKey()) {
      try {
        cloudResult = await enrichWithGroq({
          apiKey: state.settings.apiKey.trim(),
          model: state.settings.model || cloudConfig.model,
          content: { text, url, ocrText },
          heuristics,
        });
        cloudMode = { cloudUsed: true, source: "browserKey" };
      } catch (error) {
        cloudMode = cloudMode.source === "proxyError"
          ? cloudMode
          : { cloudUsed: false, source: "browserKeyError" };
      }
    }

    updateModePill(cloudMode);
    renderResult(heuristics, cloudResult);
  } finally {
    elements.analyzeButton.disabled = false;
    elements.analyzeButton.textContent = "Analyze Content";
  }
}

function copyReplyDraft() {
  if (!elements.replyDraft.value) {
    return;
  }

  navigator.clipboard.writeText(elements.replyDraft.value).then(() => {
    const original = elements.copyReply.textContent;
    elements.copyReply.textContent = "Copied";
    window.setTimeout(() => {
      elements.copyReply.textContent = original;
    }, 1200);
  });
}

function openSettings() {
  elements.settingsDrawer.classList.remove("hidden");
  elements.settingsDrawer.setAttribute("aria-hidden", "false");
}

function closeSettings() {
  elements.settingsDrawer.classList.add("hidden");
  elements.settingsDrawer.setAttribute("aria-hidden", "true");
}

function setupUploadInteractions() {
  elements.imageInput.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (file) {
      handleImage(file);
    }
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    elements.uploadBox.addEventListener(eventName, (event) => {
      event.preventDefault();
      elements.uploadBox.classList.add("drag-active");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    elements.uploadBox.addEventListener(eventName, (event) => {
      event.preventDefault();
      elements.uploadBox.classList.remove("drag-active");
    });
  });

  elements.uploadBox.addEventListener("drop", (event) => {
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      handleImage(file);
    }
  });
}

function setupSettings() {
  elements.toggleSettings.addEventListener("click", openSettings);
  elements.closeSettings.addEventListener("click", closeSettings);
  elements.saveSettings.addEventListener("click", () => {
    saveSettings({
      provider: "groq",
      proxyUrl: elements.proxyUrlInput.value.trim(),
      apiKey: elements.apiKeyInput.value.trim(),
      model: elements.modelInput.value.trim() || cloudConfig.model,
    });
    updateModePill();
    closeSettings();
  });

  elements.resetSettings.addEventListener("click", () => {
    saveSettings({ ...cloudConfig });
    applySettingsToForm();
  });

  elements.settingsDrawer.addEventListener("click", (event) => {
    if (event.target === elements.settingsDrawer) {
      closeSettings();
    }
  });
}

function seedInitialDemo() {
  const params = new URLSearchParams(window.location.search);
  const preferredScenario =
    demoScenarios.find((scenario) => window.location.hash.includes(scenario.id)) || defaultDemoScenario;

  setPresenterMode(params.get("present") === "1");
  loadScenario(preferredScenario, false);
  runAnalysis();
}

function bindEvents() {
  elements.analyzeButton.addEventListener("click", runAnalysis);
  elements.clearButton.addEventListener("click", clearAll);
  elements.copyReply.addEventListener("click", copyReplyDraft);
  elements.loadBestDemo?.addEventListener("click", () => loadScenario(defaultDemoScenario, true));
  elements.presenterMode?.addEventListener("click", togglePresenterMode);
  elements.resetPitch?.addEventListener("click", () => {
    setPresenterMode(false);
    clearAll();
    seedInitialDemo();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function init() {
  revealOnScroll();
  renderScenarioChips();
  applySettingsToForm();
  setupUploadInteractions();
  setupSettings();
  bindEvents();
  seedInitialDemo();
}

init();

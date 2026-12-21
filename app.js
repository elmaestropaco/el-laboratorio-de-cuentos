const BASE_RUBRIC = {
  scale: 5,
  criteria: [
    "Coherencia y estructura",
    "Creatividad y originalidad",
    "Vocabulario y precisión",
    "Ortografía y puntuación",
    "Presentación / Expresión oral"
  ]
};

const THEME_KEY = "lab_cuentos_theme_v4";
const HISTORY_KEY = "lab_cuentos_history_v4";
function bankKey() {
  return el.difficulty.value === "short" ? "lab_short_v1" : "lab_cuentos_bank_v4";
}

function defaultBank() {
  const short = el.difficulty.value === "short";
  state.bank = deepClone(short ? SHORT_DATA : BASE_DATA);
  state.wildcards = [...(short ? SHORT_WILDCARDS : BASE_WILDCARDS)];
}
const RUBRIC_KEY = "lab_cuentos_rubric_v2";
const SOUND_KEY = "lab_cuentos_sound_muted_v2";
const FONT_KEY = "lab_cuentos_font_school_v1";
const COOKIE_KEY = "lab_cookie_consent_v1";

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

const state = {
  level: "mix_all",
  wildcardEnabled: false,
  autoTimer: true,
  muted: false,
  handwriting: false,
  isSpinning: false,
  values: {
    protagonista: "Pulsa GENERAR",
    escenario: "Pulsa GENERAR",
    tercero: "Pulsa GENERAR",
    comodin: "Desactivado"
  },
  locked: {
    protagonista: false,
    escenario: false,
    tercero: false,
    comodin: false
  },
  timer: {
    id: null,
    countdownId: null,
    durationSec: 0,
    remainingSec: 0,
    paused: false,
    started: false
  },
  history: [],
  bank: deepClone(BASE_DATA),
  wildcards: [...BASE_WILDCARDS],
  rubric: deepClone(BASE_RUBRIC),
  sound: {
    audioContext: null,
    engineId: null
  }
};

const el = {
  difficulty: document.getElementById("difficulty"),
  startBtn: document.getElementById("startTimerBtn"),
  levelSelect: document.getElementById("levelSelect"),
  levelHint: document.getElementById("levelHint"),
  timerSelect: document.getElementById("timerSelect"),
  customTimerWrap: document.getElementById("customTimerWrap"),
  customTimerMin: document.getElementById("customTimerMin"),
  customTimerSec: document.getElementById("customTimerSec"),
  wildcardToggle: document.getElementById("wildcardToggle"),
  autoTimerToggle: document.getElementById("autoTimerToggle"),
  muteToggle: document.getElementById("muteToggle"),
  generateBtn: document.getElementById("generateBtn"),
  helpBtn: document.getElementById("helpBtn"),
  helpDialog: document.getElementById("helpDialog"),
  helpCloseBtn: document.getElementById("helpCloseBtn"),
  fullscreenBtn: document.getElementById("fullscreenBtn"),
  fontToggleBtn: document.getElementById("fontToggleBtn"),
  pdfBtn: document.getElementById("pdfBtn"),
  copyBtn: document.getElementById("copyBtn"),
  generateKeepTimerBtn: document.getElementById("generateKeepTimerBtn"),
  toast: document.getElementById("toast"),
  cookieBanner: document.getElementById("cookieBanner"),
  cookieAcceptBtn: document.getElementById("cookieAcceptBtn"),
  cookieRejectBtn: document.getElementById("cookieRejectBtn"),
  slots: document.getElementById("slots"),
  wildcardSlot: document.getElementById("wildcardSlot"),
  lockBtns: [...document.querySelectorAll(".lock-btn")],
  themeBtns: [...document.querySelectorAll(".js-theme")],
  labels: {
    tercero: document.getElementById("label-tercero")
  },
  values: {
    protagonista: document.getElementById("value-protagonista"),
    escenario: document.getElementById("value-escenario"),
    tercero: document.getElementById("value-tercero"),
    comodin: document.getElementById("value-comodin")
  },
  timerText: document.getElementById("timerText"),
  timerDisplay: document.getElementById("timerDisplay"),
  globalCountdown: document.getElementById("globalCountdown"),
  globalCountdownNumber: document.getElementById("globalCountdownNumber"),
  pauseTimerBtn: document.getElementById("pauseTimerBtn"),
  resumeTimerBtn: document.getElementById("resumeTimerBtn"),
  resetTimerBtn: document.getElementById("resetTimerBtn"),
  stopTimerBtn: document.getElementById("stopTimerBtn"),
  progressBar: document.getElementById("progressBar"),
  progressTrack: document.querySelector(".progress-track"),
  historyBody: document.getElementById("historyBody"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  bank: {
    level: document.getElementById("bankLevelSelect"),
    category: document.getElementById("bankCategorySelect"),
    textarea: document.getElementById("bankTextarea"),
    reloadBtn: document.getElementById("bankReloadBtn"),
    saveBtn: document.getElementById("bankSaveBtn"),
    resetBtn: document.getElementById("bankResetBtn"),
    status: document.getElementById("bankStatus")
  },
  rubric: {
    scaleSelect: document.getElementById("rubricScaleSelect"),
    criterionInput: document.getElementById("rubricCriterionInput"),
    addBtn: document.getElementById("rubricAddBtn"),
    resetBtn: document.getElementById("rubricResetBtn"),
    criteriaList: document.getElementById("rubricCriteriaList"),
    head: document.getElementById("rubricHead"),
    body: document.getElementById("rubricBody"),
    sheetHead: document.getElementById("sheetRubricHead"),
    sheetBody: document.getElementById("sheetRubricBody")
  },
  sheet: {
    container: document.getElementById("teacherSheet"),
    nivel: document.getElementById("sheetNivel"),
    protagonista: document.getElementById("sheetProtagonista"),
    escenario: document.getElementById("sheetEscenario"),
    tercero: document.getElementById("sheetTercero"),
    thirdLabel: document.getElementById("sheetThirdLabel"),
    comodinWrap: document.getElementById("sheetComodinWrap"),
    comodin: document.getElementById("sheetComodin"),
    lines: document.getElementById("sheetLines")
  }
};

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDifferent(arr, previous) {
  const alternatives = arr.filter(value => value !== previous);
  return alternatives.length ? randomFrom(alternatives) : arr[0];
}

function escapeText(value) {
  const node = document.createElement("span");
  node.textContent = value;
  return node.innerHTML;
}

function parseLines(text) {
  return text.split("\n").map((line) => line.trim()).filter(Boolean);
}

function isPlaceholder(text) {
  return text.startsWith("Pulsa") || text === "Desactivado";
}

function findEmoji(text, slotKey) {
  const lower = text.toLowerCase();
  const rules = [
    ["ratón","🐭"],["niña","👧"],["pato","🦆"],["rana","🐸"],["tortuga","🐢"],["conejo","🐰"],["bruja","🧙‍♀️"],["jirafa","🦒"],["fantasma","👻"],["gata","🐱"],["oso ","🐻"],["mago","🧙‍♂️"],["músico","🎵"],
    ["parque","🛝"],["granja","🚜"],["luna","🌙"],["río","🏞️"],["jardín","🌷"],["casa","🏡"],["zoo","🦒"],["piscina","🏊"],["patio","🏫"],["cueva","⛰️"],["circo","🎪"],["barco","⛵"],["torre","🗼"],
    ["pelota","⚽"],["globo","🎈"],["caja","📦"],["libro","📖"],["sombrero","🎩"],["flor","🌻"],["lápiz","✏️"],["bicicleta","🚲"],["botón","🔘"],["mochila","🎒"],["brújula","🧭"],["linterna","🔦"],["huevo","🥚"],["helado","🍦"],["moneda","🪙"],
    ["astronaut", "🚀"], ["pirata", "🏴‍☠️"], ["robot", "🤖"], ["gato", "🐱"], ["perro", "🐶"], ["drag", "🐉"],
    ["abuela", "👵"], ["extraterrest", "👽"], ["detective", "🕵️"], ["hacker", "💻"], ["cient", "🔬"], ["soldado", "🪖"],
    ["bosque", "🌲"], ["colegio", "🏫"], ["playa", "🏖️"], ["castillo", "🏰"], ["museo", "🏛️"], ["planeta", "🪐"],
    ["tren", "🚆"], ["ciudad", "🏙️"], ["isla", "🏝️"], ["biblioteca", "📚"], ["teatro", "🎭"], ["imperio", "🏛️"],
    ["mapa", "🗺️"], ["llave", "🗝️"], ["reloj", "⏰"], ["zapatillas", "👟"], ["espejo", "🪞"], ["carta", "✉️"],
    ["mascara", "🎭"], ["máscara", "🎭"], ["frasco", "🧪"], ["radio", "📻"], ["diálogo", "💬"], ["final", "🏁"], ["giro", "🔄"]
  ];

  for (const [keyword, emoji] of rules) {
    if (lower.includes(keyword)) return emoji;
  }

  const defaults = { protagonista: "🧍", escenario: "📍", tercero: "🧩", comodin: "🎯" };
  return defaults[slotKey] || "✨";
}

function displayValue(slotKey, value) {
  if (!value || isPlaceholder(value)) return value;
  return `${findEmoji(value, slotKey)} ${value}`;
}

let toastTimerId = null;
function showToast(message) {
  if (!el.toast) return;
  el.toast.textContent = message;
  el.toast.classList.remove("hidden");
  requestAnimationFrame(() => {
    el.toast.classList.add("show");
  });
  if (toastTimerId) clearTimeout(toastTimerId);
  toastTimerId = setTimeout(() => {
    el.toast.classList.remove("show");
    setTimeout(() => {
      el.toast.classList.add("hidden");
    }, 220);
  }, 1300);
}

let analyticsLoaded = false;
function loadAnalytics() {
  if (analyticsLoaded) return;
  const measurementId = "G-YDXC6GK3VE";
  if (!measurementId) return;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(){ window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", measurementId);

  analyticsLoaded = true;
}

function applyCookieConsent(consent) {
  localStorage.setItem(COOKIE_KEY, consent);
  if (analyticsLoaded && consent === "rejected") {
    window["ga-disable-G-YDXC6GK3VE"] = true;
    location.reload();
  }
  el.cookieBanner.classList.add("hidden");
  if (consent === "accepted") {
    loadAnalytics();
  }
}

function initCookieBanner() {
  const consent = localStorage.getItem(COOKIE_KEY);
  if (consent === "accepted") {
    loadAnalytics();
    return;
  }
  if (consent === "rejected") {
    return;
  }
  el.cookieBanner.classList.remove("hidden");
}

function applyTheme(theme) {
  if (theme === "default") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.setAttribute("data-theme", theme);
  }
  localStorage.setItem(THEME_KEY, theme);
}

function loadTheme() {
  applyTheme(localStorage.getItem(THEME_KEY) || "default");
}

function applyFontMode(handwritingOn) {
  state.handwriting = handwritingOn;
  document.body.classList.toggle("handwriting-mode", handwritingOn);
  if (el.fontToggleBtn) {
    el.fontToggleBtn.textContent = handwritingOn ? "🔤 Letra normal" : "✍️ Letra escolar";
  }
  localStorage.setItem(FONT_KEY, handwritingOn ? "1" : "0");
}

function loadFontMode() {
  const saved = localStorage.getItem(FONT_KEY) === "1";
  applyFontMode(saved);
}

function saveBank() {
  localStorage.setItem(bankKey(), JSON.stringify({ bank: state.bank, wildcards: state.wildcards, version: 2 }));
}

function loadBank() {
  defaultBank();
  try {
    const raw = JSON.parse(localStorage.getItem(bankKey()) || "null");
    if (!raw) return;
    // El editor antiguo guardaba también las listas que no se habían tocado.
    function restored(items, defaults, oldSize) {
      if (!Array.isArray(items) || !items.length) return defaults;
      if (el.difficulty.value === "short" && !raw.version &&
          items.length === oldSize && items.every((value, i) => value === defaults[i])) return defaults;
      return items;
    }
    if (raw.bank && typeof raw.bank === "object") {
      for (const level of Object.keys(BASE_DATA)) {
        if (!raw.bank[level]) continue;
        for (const key of ["protagonista", "escenario", "tercero"]) {
          const arr = raw.bank[level][key];
          state.bank[level][key] = restored(arr, state.bank[level][key], 12);
        }
      }
    }
    state.wildcards = restored(raw.wildcards, state.wildcards, 8);
  } catch {
    defaultBank();
  }
}

function saveRubric() {
  localStorage.setItem(RUBRIC_KEY, JSON.stringify(state.rubric));
}

function loadRubric() {
  try {
    const raw = JSON.parse(localStorage.getItem(RUBRIC_KEY) || "null");
    if (!raw) return;
    const scale = Number(raw.scale);
    if ([2, 3, 4, 5].includes(scale)) state.rubric.scale = scale;
    if (Array.isArray(raw.criteria) && raw.criteria.length) {
      state.rubric.criteria = raw.criteria.map((c) => String(c).trim()).filter(Boolean).slice(0, 20);
    }
  } catch {
    state.rubric = deepClone(BASE_RUBRIC);
  }
}

function saveSound() {
  localStorage.setItem(SOUND_KEY, state.muted ? "1" : "0");
}

function loadSound() {
  state.muted = localStorage.getItem(SOUND_KEY) === "1";
  el.muteToggle.checked = state.muted;
}

function saveHistory() {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history));
}

function loadHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    if (!Array.isArray(raw)) {
      state.history = [];
      return;
    }

    state.history = raw.slice(0, 10).map((item) => {
      if (typeof item === "string") {
        return {
          stamp: "--:--",
          course: getCurrentLevelData().title,
          text: item
        };
      }
      return {
        stamp: item.stamp || "--:--",
        course: item.course || "-",
        text: item.text || "-"
      };
    });
  } catch {
    state.history = [];
  }
}

function buildWritingLines(count = 18) {
  el.sheet.lines.innerHTML = "";
  for (let i = 0; i < count; i += 1) {
    const div = document.createElement("div");
    div.className = "line";
    el.sheet.lines.appendChild(div);
  }
}

function getSlotElement(key) {
  return document.querySelector(`.slot[data-slot="${key}"]`);
}

function getMixedLevelData() {
  const merged = {
    title: "Modo loco (mezcla de todos los cursos)",
    label3: "Elemento sorpresa",
    protagonista: [],
    escenario: [],
    tercero: []
  };

  for (const levelKey of Object.keys(BASE_DATA)) {
    const item = state.bank[levelKey];
    merged.protagonista.push(...item.protagonista);
    merged.escenario.push(...item.escenario);
    merged.tercero.push(...item.tercero);
  }

  return merged;
}

const visualMode = document.getElementById("visualMode");
function illustrated() {
  return visualMode.value !== "normal";
}

function currentWildcards() {
  return illustrated() ? illustratedBank.comodin : state.wildcards;
}

function putPicture(node, value, mode) {
  if (!mode || mode === "normal" || !Object.hasOwn(pictures, value)) {
    node.textContent = value;
    return;
  }
  const image = new Image();
  image.src = pictures[value];
  image.alt = mode === "images" ? value : "";
  image.className = "clue-img";
  node.replaceChildren(image);
  if (mode === "both") node.append(value);
}

function getCurrentLevelData() {
  if (illustrated()) return {...illustratedBank, title: "Pistas ilustradas", label3: "Objeto clave"};
  if (state.level === "mix_all") return getMixedLevelData();
  return state.bank[state.level];
}

function updateLevelLabels() {
  const current = getCurrentLevelData();
  const thirdLabel = current.label3;
  el.labels.tercero.textContent = thirdLabel;
  el.sheet.thirdLabel.textContent = `${thirdLabel}:`;
  el.levelHint.classList.toggle("hidden", illustrated() || state.level !== "mix_all");
}

function updateWildcardVisibility() {
  const enabled = state.wildcardEnabled;
  el.wildcardSlot.classList.toggle("hidden", !enabled);
  el.wildcardSlot.setAttribute("aria-hidden", String(!enabled));
  el.slots.classList.toggle("with-wildcard", enabled);

  if (enabled && state.values.comodin === "Desactivado") state.values.comodin = randomFrom(currentWildcards());
  if (!enabled) {
    state.values.comodin = "Desactivado";
    state.locked.comodin = false;
  }
}

function renderLocks() {
  el.lockBtns.forEach((btn) => {
    const key = btn.dataset.lock;
    const on = state.locked[key];
    btn.setAttribute("aria-pressed", String(on));
    btn.textContent = on ? "🔒 Fijado" : "🔓 Fijar";
    btn.setAttribute("aria-label", (on ? "Soltar " : "Fijar ") + btn.parentElement.querySelector("h2").textContent);
    btn.disabled = state.isSpinning;
  });
}

function buildPrompt() {

  const parts = [
    `protagonista: ${displayValue("protagonista", state.values.protagonista)}`,
    `escenario: ${displayValue("escenario", state.values.escenario)}`,
    `${getCurrentLevelData().label3.toLowerCase()}: ${displayValue("tercero", state.values.tercero)}`
  ];

  if (state.wildcardEnabled && state.values.comodin !== "Desactivado") {
    parts.push(`comodín: ${displayValue("comodin", state.values.comodin)}`);
  }

  return `Reto: ${parts.join(" | ")}.`;
}

function renderSheet() {
  el.sheet.nivel.textContent = getCurrentLevelData().title;
  for (const key of Object.keys(el.values)) {
    putPicture(el.sheet[key], state.values[key], visualMode.value);
  }
  const showWildcard = state.wildcardEnabled && state.values.comodin !== "Desactivado";
  el.sheet.comodinWrap.classList.toggle("hidden", !showWildcard);

}

function paintCard(key, value) {
  if (illustrated()) return putPicture(el.values[key], value, visualMode.value);
  const icon = document.createElement("span");
  icon.className = "picture";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = findEmoji(value, key);
  el.values[key].replaceChildren(icon, value);
}

function renderValues() {
  for (const key of Object.keys(el.values)) paintCard(key, state.values[key]);
  renderSheet();
}

function preview() {
  state.level = el.levelSelect.value;
  if (state.level !== "mix_all" && !el.bank.textarea.closest("details").open) {
    el.bank.level.value = state.level;
    loadEditorFromState();
  }
  state.wildcardEnabled = el.wildcardToggle.checked;
  const level = getCurrentLevelData();
  for (const key of Object.keys(state.locked)) {
    state.locked[key] = false;
    state.values[key] = key === "comodin" ? currentWildcards()[0] : level[key][0];
  }
  updateLevelLabels();
  updateWildcardVisibility();
  renderValues();
  renderLocks();
  document.getElementById("bankMode").textContent = el.difficulty.selectedOptions[0].text;
}

function renderHistory() {
  el.historyBody.innerHTML = "";
  if (!state.history.length) {
    const tr = document.createElement("tr");
    tr.innerHTML = "<td colspan=\"5\">Sin retos guardados todavía.</td>";
    el.historyBody.appendChild(tr);
    return;
  }

  state.history.forEach((entry, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeText(entry.stamp)}</td>
      <td>${escapeText(entry.course)}</td>
      <td>${escapeText(entry.text)}</td>
      <td><button class="btn-mini history-copy-btn" type="button" data-copy-history="${index}">📋 Copiar</button></td>
      <td><button class="btn-mini danger history-copy-btn" type="button" data-delete-history="${index}">🗑️ Borrar</button></td>
    `;
    el.historyBody.appendChild(tr);
  });

  el.historyBody.querySelectorAll("[data-copy-history]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const idx = Number(btn.dataset.copyHistory);
      const item = state.history[idx];
      if (!item) return;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(item.text);
          showToast("✅ Historial copiado");
        } else {
          window.prompt("Copia el reto:", item.text);
        }
      } catch {
        window.prompt("Copia el reto:", item.text);
      }
    });
  });

  el.historyBody.querySelectorAll("[data-delete-history]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.deleteHistory);
      if (!Number.isFinite(idx)) return;
      state.history.splice(idx, 1);
      saveHistory();
      renderHistory();
    });
  });
}

function pushHistory() {
  const now = new Date();
  const stamp = now.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  state.history.unshift({
    stamp,
    course: getCurrentLevelData().title,
    text: buildPrompt()
  });
  state.history = state.history.slice(0, 10);
  saveHistory();
  renderHistory();
}

function getAudioContext() {
  if (state.muted || !(window.AudioContext || window.webkitAudioContext)) return null;
  if (!state.sound.audioContext || state.sound.audioContext.state === "closed") {
    state.sound.audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  return state.sound.audioContext;
}

function beep(freq = 880, duration = 0.08, gainLevel = 0.03) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.value = freq;
  gain.gain.value = gainLevel;
  osc.connect(gain);
  gain.connect(ctx.destination);
  const now = ctx.currentTime;
  osc.start(now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.stop(now + duration);
}

function dingSound() {
  beep(740, 0.11, 0.03);
  setTimeout(() => beep(980, 0.11, 0.03), 60);
}

function coinStopSound() {
  if (state.muted) return;
  beep(980, 0.08, 0.045);
  setTimeout(() => beep(1320, 0.06, 0.04), 45);
}

function alarmEndSound() {
  if (state.muted) return;
  const pattern = [1200, 980, 1320, 900, 1450, 860, 1520, 840];
  pattern.forEach((freq, i) => {
    setTimeout(() => beep(freq, 0.16, 0.06), i * 130);
  });
}

function startEngineSound() {
  stopEngineSound();
  if (state.muted) return;
  state.sound.engineId = setInterval(() => beep(420 + Math.random() * 200, 0.05, 0.014), 90);
}

function stopEngineSound() {
  if (state.sound.engineId) {
    clearInterval(state.sound.engineId);
    state.sound.engineId = null;
  }
}

function formatTime(sec) {
  const mm = Math.floor(sec / 60).toString().padStart(2, "0");
  const ss = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${mm}:${ss}`;
}

function setTimerButtons() {
  const running = state.timer.started && !state.timer.paused;
  const paused = state.timer.started && state.timer.paused;
  const active = state.timer.started || state.timer.durationSec > 0;

  el.startBtn.hidden = active;
  el.generateKeepTimerBtn.hidden = !state.timer.started;
  el.pauseTimerBtn.disabled = !running;
  el.resumeTimerBtn.disabled = !paused;
  el.resetTimerBtn.disabled = !active;
  el.stopTimerBtn.disabled = !active;
}

function resetTimerDisplayStyles() {
  el.timerDisplay.classList.remove("warn", "danger");
}

function paintTimer() {
  const total = state.timer.durationSec || 1;
  const remain = state.timer.remainingSec;

  el.timerDisplay.textContent = formatTime(remain);
  el.timerText.textContent = state.timer.paused ? "Cronómetro en pausa" : "Tiempo restante";

  resetTimerDisplayStyles();
  if (remain <= 10 && remain > 5) el.timerDisplay.classList.add("warn");
  if (remain <= 5) el.timerDisplay.classList.add("danger");

  const progress = ((total - remain) / total) * 100;
  el.progressBar.style.width = `${progress}%`;
  el.progressTrack.setAttribute("aria-valuenow", String(Math.floor(progress)));
}

function clearTimerIntervals() {
  if (state.timer.id) {
    clearInterval(state.timer.id);
    state.timer.id = null;
  }
  if (state.timer.countdownId) {
    clearInterval(state.timer.countdownId);
    state.timer.countdownId = null;
  }
}

function stopAndResetTimerUi(message = "Sin cronómetro activo") {
  clearTimerIntervals();
  state.timer.started = false;
  state.timer.paused = false;
  state.timer.durationSec = 0;
  state.timer.remainingSec = 0;
  el.timerText.textContent = message;
  el.timerDisplay.textContent = "00:00";
  el.progressBar.style.width = "0%";
  el.progressTrack.setAttribute("aria-valuenow", "0");
  el.globalCountdown.classList.add("hidden");
  el.globalCountdown.setAttribute("aria-hidden", "true");
  resetTimerDisplayStyles();
  setTimerButtons();
}

function timerTick() {
  if (state.timer.paused) return;

  const left = Math.max(0, Math.ceil((state.timer.end - Date.now()) / 1000));
  if (left === state.timer.remainingSec) return;
  state.timer.remainingSec = left;

  if (state.timer.remainingSec <= 0) {
    state.timer.remainingSec = 0;
    paintTimer();
    clearTimerIntervals();
    state.timer.started = false;
    state.timer.paused = false;
    el.timerText.textContent = "Tiempo finalizado";
    setTimerButtons();
    alarmEndSound();
    return;
  }

  if (state.timer.remainingSec <= 5) {
    beep(1200, 0.06, 0.035);
  }

  paintTimer();
}

function startTimerRuntime() {
  state.timer.started = true;
  state.timer.paused = false;
  paintTimer();
  setTimerButtons();

  state.timer.end = Date.now() + state.timer.remainingSec * 1000;
  state.timer.id = setInterval(timerTick, 200);
}

function startCountdownBeforeTimer(seconds, onFinish) {
  let value = seconds;
  el.globalCountdownNumber.textContent = String(value);
  el.globalCountdown.classList.remove("hidden");
  el.globalCountdown.setAttribute("aria-hidden", "false");
  beep(760, 0.05, 0.03);

  state.timer.countdownId = setInterval(() => {
    value -= 1;
    if (value <= 0) {
      clearInterval(state.timer.countdownId);
      state.timer.countdownId = null;
      el.globalCountdown.classList.add("hidden");
      el.globalCountdown.setAttribute("aria-hidden", "true");
      dingSound();
      onFinish();
      return;
    }

    el.globalCountdownNumber.textContent = String(value);
    beep(760, 0.05, 0.03);
  }, 1000);
}

function getSelectedDurationSec() {
  const value = el.timerSelect.value;
  if (value === "0") return null;
  if (value === "custom") {
    const min = Number(el.customTimerMin.value);
    const sec = Number(el.customTimerSec.value);
    const m = Number.isFinite(min) ? Math.max(0, Math.floor(min)) : 0;
    const s = Number.isFinite(sec) ? Math.max(0, Math.min(59, Math.floor(sec))) : 0;
    const total = (m * 60) + s;
    if (!el.customTimerMin.checkValidity() || !el.customTimerSec.checkValidity() || total <= 0 || total > 7200) return null;
    return Math.min(120 * 60, total);
  }
  const minutes = Number(value);
  if (!Number.isFinite(minutes) || minutes <= 0) return null;
  return Math.round(minutes * 60);
}

function startTimer(totalSeconds) {
  clearTimerIntervals();
  if (!totalSeconds) {
    stopAndResetTimerUi("Sin cronómetro activo");
    return;
  }

  state.timer.durationSec = totalSeconds;
  state.timer.remainingSec = state.timer.durationSec;
  el.timerDisplay.textContent = formatTime(state.timer.remainingSec);
  el.timerText.textContent = "Cuenta atrás para empezar";
  setTimerButtons();

  startCountdownBeforeTimer(5, startTimerRuntime);
}

function pauseTimer() {
  if (!state.timer.started || state.timer.paused) return;
  state.timer.left = Math.max(0, state.timer.end - Date.now());
  state.timer.paused = true;
  paintTimer();
  setTimerButtons();
}

function resumeTimer() {
  if (state.timer.paused) state.timer.end = Date.now() + state.timer.left;
  if (!state.timer.started || !state.timer.paused) return;
  state.timer.paused = false;
  paintTimer();
  setTimerButtons();
}

function resetTimer() {
  if (!state.timer.durationSec) {
    stopAndResetTimerUi("Sin cronómetro activo");
    return;
  }

  clearTimerIntervals();
  state.timer.remainingSec = state.timer.durationSec;
  state.timer.started = false;
  state.timer.paused = false;
  el.timerText.textContent = "Reiniciado. Cuenta atrás para empezar";
  paintTimer();
  setTimerButtons();
  startCountdownBeforeTimer(5, startTimerRuntime);
}

function stopTimer() {
  stopAndResetTimerUi("Cronómetro detenido");
}

function getSpinTargets() {
  const base = ["protagonista", "escenario", "tercero"];
  if (state.wildcardEnabled) base.push("comodin");
  return base.filter((key) => !state.locked[key]);
}

function roll(key, duration, level) {
  const pool = key === "comodin" ? currentWildcards() : level[key];
  const result = randomDifferent(pool, state.values[key]);
  const slot = getSlotElement(key);
  slot.classList.add("rolling");
  const start = performance.now();
  return new Promise(resolve => {
    function step() {
      const remaining = duration - (performance.now() - start);
      if (remaining <= 0) {
        state.values[key] = result;
        paintCard(key, result);
        slot.classList.remove("rolling");
        coinStopSound();
        resolve();
        return;
      }
      const delay = 75 + 220 * Math.max(0, 1 - remaining / 1100) ** 2;
      slot.style.setProperty("--speed", delay + "ms");
      paintCard(key, randomFrom(pool));
      setTimeout(step, Math.min(remaining, delay));
    }
    step();
  });
}

function validTime() {
  if (el.timerSelect.value !== "custom" || getSelectedDurationSec()) return true;
  showToast("Elige entre 1 segundo y 120 minutos. Segundos de 0 a 59.");
  return false;
}

async function spinAndGenerate({resetTimer = true} = {}) {
  const targets = getSpinTargets();
  if (state.isSpinning) return;
  if (!targets.length) return showToast("Suelta al menos una pista para generar otra.");
  if (resetTimer && state.autoTimer && !validTime()) return;
  const controls = [el.generateBtn, el.generateKeepTimerBtn, document.getElementById("distribute"), el.pdfBtn, el.copyBtn,
    visualMode, document.getElementById("chainStart"), document.getElementById("sheetPrint"), el.levelSelect, el.difficulty, el.wildcardToggle, el.timerSelect, el.startBtn,
    el.bank.saveBtn, el.bank.resetBtn, el.customTimerMin, el.customTimerSec];
  state.isSpinning = true;
  controls.forEach(control => control.disabled = true);
  renderLocks();
  el.generateBtn.textContent = "🎰 Generando…";
  if (resetTimer) stopAndResetTimerUi("Generando reto…");
  try {
    getAudioContext()?.resume().catch(() => {});
    startEngineSound();
    let duration = 0;
    const level = getCurrentLevelData();
    await Promise.all(targets.map(key => {
      duration += randomInt(2000, 4000);
      return roll(key, duration, level);
    }));
    renderSheet();
    pushHistory();
    if (resetTimer) {
      if (state.autoTimer && getSelectedDurationSec()) startTimer(getSelectedDurationSec());
      else stopAndResetTimerUi("Listo para empezar");
    }
  } finally {
    stopEngineSound();
    state.isSpinning = false;
    controls.forEach(control => control.disabled = false);
    el.levelSelect.disabled = el.difficulty.disabled = illustrated();
    renderLocks();
    el.generateBtn.textContent = "🎲 Generar historia";
  }
}

function toggleLock(key) {
  if (key === "comodin" && !state.wildcardEnabled) return;
  state.locked[key] = !state.locked[key];
  renderLocks();
}

function setBankStatus(message) {
  el.bank.status.textContent = message;
}

function getEditorItems() {
  const level = el.bank.level.value;
  const category = el.bank.category.value;
  if (category === "comodin") return state.wildcards;
  return state.bank[level][category];
}

function loadEditorFromState() {
  setBankStatus("");
  el.bank.textarea.value = getEditorItems().join("\n");
}

function saveEditorToState() {
  const values = [...new Set(parseLines(el.bank.textarea.value))];
  if (!values.length) {
    setBankStatus("Debes incluir al menos una línea válida.");
    return;
  }

  const level = el.bank.level.value;
  const category = el.bank.category.value;
  if (category === "comodin") state.wildcards = values;
  else state.bank[level][category] = values;

  saveBank();
  loadEditorFromState();
  if (!illustrated() && !state.locked[category] && (category === "comodin" ? state.wildcardEnabled : state.level === level)) {
    state.values[category] = values[0];
    renderValues();
  }
  setBankStatus("Banco guardado correctamente.");
}

function resetBankDefaults() {
  if (!confirm("¿Restaurar todos los cursos de esta dificultad?")) return;
  defaultBank();
  saveBank();
  loadEditorFromState();
  preview();
  setBankStatus("Banco restaurado a valores por defecto.");
}

function rubricFaceIcon(score, scale) {
  const faces = ["😢", "🙁", "😐", "🙂", "😄"];
  if (scale <= 1) return faces[faces.length - 1];
  const idx = Math.round(((score - 1) / (scale - 1)) * (faces.length - 1));
  return faces[Math.max(0, Math.min(faces.length - 1, idx))];
}

function rubricHeaderHtml(scale) {
  let marks = "";
  for (let i = 1; i <= scale; i += 1) {
    marks += `<th class="rubric-head-cell"><div class="rubric-face">${rubricFaceIcon(i, scale)}</div><div class="rubric-score">${i}</div></th>`;
  }
  return `<tr><th>Criterio</th>${marks}<th>Observaciones</th></tr>`;
}

function rubricBodyHtml(criteria, scale) {
  if (!criteria.length) return `<tr><td colspan="${scale + 2}">Sin criterios. Añade al menos uno.</td></tr>`;

  return criteria.map((criterion) => {
    let marks = "";
    for (let i = 1; i <= scale; i += 1) marks += "<td>□</td>";
    return `<tr><td>${escapeText(criterion)}</td>${marks}<td></td></tr>`;
  }).join("");
}

function renderRubricEditor() {
  el.rubric.scaleSelect.value = String(state.rubric.scale);
  el.rubric.criteriaList.innerHTML = "";

  state.rubric.criteria.forEach((criterion, index) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${escapeText(criterion)}</span><button class="btn-mini danger" type="button" data-remove-criterion="${index}">Eliminar</button>`;
    el.rubric.criteriaList.appendChild(li);
  });

  el.rubric.criteriaList.querySelectorAll("[data-remove-criterion]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.removeCriterion);
      if (state.rubric.criteria.length <= 1) return;
      state.rubric.criteria.splice(idx, 1);
      saveRubric();
      renderRubric();
    });
  });
}

function renderRubric() {
  const scale = state.rubric.scale;
  const criteria = state.rubric.criteria;
  const head = rubricHeaderHtml(scale);
  const body = rubricBodyHtml(criteria, scale);

  el.rubric.head.innerHTML = head;
  el.rubric.body.innerHTML = body;
  el.rubric.sheetHead.innerHTML = head;
  el.rubric.sheetBody.innerHTML = body;
  renderRubricEditor();
}

function resetRubricDefaults() {
  state.rubric = deepClone(BASE_RUBRIC);
  saveRubric();
  renderRubric();
}

async function openPdfPrintWindow() {
  await document.fonts.load(state.handwriting ? "16pt Escolar" : "12pt Nunito");
  await Promise.all([...document.querySelectorAll("main img")].map(img => img.decode().catch(() => {})));
  window.print();
}

async function copyPrompt() {
  const text = buildPrompt();
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    showToast("✅ Reto copiado");
    return;
  }
  window.prompt("Copia el reto:", text);
}

function updateTimerCustomVisibility() {
  const off = el.timerSelect.value === "0";
  document.querySelector(".timer-panel").hidden = off;
  el.autoTimerToggle.parentElement.hidden = off;
  el.customTimerWrap.classList.toggle("hidden", el.timerSelect.value !== "custom");
}

function setupEvents() {
  document.getElementById("cookies").onclick = () => el.cookieBanner.classList.remove("hidden");
  el.cookieAcceptBtn.addEventListener("click", () => {
    applyCookieConsent("accepted");
    showToast("✅ Cookies aceptadas");
  });
  el.cookieRejectBtn.addEventListener("click", () => {
    applyCookieConsent("rejected");
    showToast("❌ Cookies rechazadas");
  });

  el.themeBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.theme));
  });

  el.fontToggleBtn.addEventListener("click", () => {
    applyFontMode(!state.handwriting);
  });

  el.helpBtn.addEventListener("click", () => {
    if (typeof el.helpDialog.showModal === "function") {
      el.helpDialog.showModal();
      return;
    }
    window.alert("1) Elige curso y cronómetro. 2) Pulsa GENERAR. 3) Bloquea columnas con candado. 4) Activa comodín opcional. 5) Exporta en PDF.");
  });
  el.helpCloseBtn.addEventListener("click", () => el.helpDialog.close());

  el.levelSelect.addEventListener("change", preview);
  el.difficulty.onchange = () => {
    if (el.bank.textarea.value !== getEditorItems().join("\n") && !confirm("¿Cambiar de dificultad y descartar los cambios sin guardar?")) {
      el.difficulty.value = el.difficulty.value === "short" ? "long" : "short";
      return;
    }
    loadBank();
    loadEditorFromState();
    preview();
  };
  el.timerSelect.onchange = () => {
    stopAndResetTimerUi("Listo para empezar");
    updateTimerCustomVisibility();
  };
  el.startBtn.onclick = () => {
    getAudioContext()?.resume().catch(() => {});
    if (validTime()) startTimer(getSelectedDurationSec());
  };

  el.wildcardToggle.addEventListener("change", () => {
    state.wildcardEnabled = el.wildcardToggle.checked;
    updateWildcardVisibility();
    renderLocks();
    renderValues();
  });

  el.autoTimerToggle.addEventListener("change", () => {
    state.autoTimer = el.autoTimerToggle.checked;
  });

  el.muteToggle.addEventListener("change", () => {
    state.muted = el.muteToggle.checked;
    saveSound();
    if (state.muted) stopEngineSound();
  });

  el.lockBtns.forEach((btn) => {
    btn.addEventListener("click", () => toggleLock(btn.dataset.lock));
  });

  el.generateBtn.addEventListener("click", () => spinAndGenerate({ resetTimer: true }));
  if (el.generateKeepTimerBtn) {
    el.generateKeepTimerBtn.addEventListener("click", () => {
      spinAndGenerate({ resetTimer: false });
    });
  }

  el.pauseTimerBtn.addEventListener("click", pauseTimer);
  el.resumeTimerBtn.addEventListener("click", resumeTimer);
  el.resetTimerBtn.addEventListener("click", resetTimer);
  el.stopTimerBtn.addEventListener("click", stopTimer);

  el.pdfBtn.addEventListener("click", () => {
    openPdfPrintWindow();
  });

  el.copyBtn.addEventListener("click", () => {
    copyPrompt().catch(() => window.prompt("Copia el reto:", buildPrompt()));
  });

  el.fullscreenBtn.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        document.body.classList.add("fullscreen-mode");
      } else {
        if (window.confirm("¿Salir del modo pizarra?")) {
          await document.exitFullscreen();
          document.body.classList.remove("fullscreen-mode");
        }
      }
    } catch {
      document.body.classList.toggle("fullscreen-mode");
    }
  });

  document.addEventListener("keydown", async (event) => {
    if (event.key !== "Escape" || !document.fullscreenElement) return;
    event.preventDefault();
    event.stopPropagation();
    if (!window.confirm("¿Salir del modo pizarra?")) return;
    try {
      await document.exitFullscreen();
    } catch {
      document.body.classList.remove("fullscreen-mode");
    }
  }, true);

  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement) document.body.classList.remove("fullscreen-mode");
  });

  el.bank.level.addEventListener("change", loadEditorFromState);
  el.bank.category.addEventListener("change", loadEditorFromState);
  el.bank.reloadBtn.addEventListener("click", () => {
    loadEditorFromState();
    setBankStatus("Contenido recargado desde banco actual.");
  });
  el.bank.saveBtn.addEventListener("click", saveEditorToState);
  el.bank.resetBtn.addEventListener("click", resetBankDefaults);

  el.clearHistoryBtn.addEventListener("click", () => {
    if (!window.confirm("¿Quieres vaciar todo el historial?")) return;
    state.history = [];
    saveHistory();
    renderHistory();
    showToast("🧹 Historial vaciado");
  });

  el.rubric.scaleSelect.addEventListener("change", () => {
    const nextScale = Number(el.rubric.scaleSelect.value);
    if (![2, 3, 4, 5].includes(nextScale)) return;
    state.rubric.scale = nextScale;
    saveRubric();
    renderRubric();
  });

  el.rubric.addBtn.addEventListener("click", () => {
    const value = el.rubric.criterionInput.value.trim();
    if (!value || state.rubric.criteria.length >= 20) return;
    state.rubric.criteria.push(value);
    el.rubric.criterionInput.value = "";
    saveRubric();
    renderRubric();
  });

  el.rubric.resetBtn.addEventListener("click", resetRubricDefaults);
}

function init() {
  initCookieBanner();
  loadTheme();
  loadFontMode();
  loadSound();
  loadBank();
  loadRubric();
  loadHistory();

  preview();
  renderHistory();
  renderRubric();
  loadEditorFromState();
  updateTimerCustomVisibility();
  stopAndResetTimerUi("Listo para empezar");
  setupEvents();
}

init();

/**
 * 人生四色湯 4color｜雙語互動應用、Hash 路由與報告輸出引擎
 * Copyright © 2026 Tom Chen. All Rights Reserved.
 * 版權所有 開發者 Tom Chen
 */
"use strict";

const app = document.querySelector("#app");
const KEYS = ["D", "I", "S", "C"];
const OPTION_LABELS = ["A", "B", "C", "D"];
const STORAGE_KEY = "fourcolor_soup_session_v2";
const LANG_KEY = "fourcolor_soup_lang_v1";

// 固定但每題打散的選項排列，避免位置偏差
const ORDERS = [
  [1, 3, 0, 2],
  [2, 0, 3, 1],
  [3, 1, 2, 0],
  [0, 2, 1, 3],
  [2, 3, 1, 0],
  [1, 0, 2, 3],
  [3, 2, 0, 1],
  [0, 3, 1, 2],
  [2, 1, 3, 0],
  [3, 0, 2, 1],
  [1, 2, 0, 3],
  [0, 1, 3, 2]
];

const STAGE_ICONS = {
  school: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>`,
  marriage: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M12 16.5s-3-1.8-3-3.8a1.7 1.7 0 0 1 3-1 1.7 1.7 0 0 1 3 1c0 2-3 3.8-3 3.8z"/></svg>`,
  work: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/></svg>`,
  senior: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22v-9"/><path d="M12 13C12 8 8 5 3 5c0 5 3 8 9 8z"/><path d="M12 13c0-5 4-8 9-8 0 5-3 8-9 8z"/></svg>`
};

const state = {
  lang: "zh",
  page: "home",
  name: "",
  gender: "undisclosed",
  stage: null,
  answers: [],
  step: 0,
  shareName: false,
  focusStyle: null,
  previewType: "D",
  autoAdvance: false,
  checkedActions: {},
  sharedScores: null,
  sharedName: "",
  isSharedView: false,
  currentLegalTab: "about"
};

/* =========================================================
   Bilingual Data Accessors
   ========================================================= */
function ui() {
  return UI_STRINGS[state.lang] || UI_STRINGS.zh;
}

function localizedData() {
  if (state.lang === "en") {
    return {
      meta: { ...SITE_META, ...EN_DATA.SITE_META },
      types: EN_DATA.TYPES,
      blends: EN_DATA.BLEND_PROFILES,
      stages: EN_DATA.STAGES,
      questions: EN_DATA.QUESTIONS,
      scenario: EN_DATA.SCENARIO,
      legal: EN_DATA.LEGAL_SECTIONS
    };
  }
  return {
    meta: SITE_META,
    types: TYPES,
    blends: BLEND_PROFILES,
    stages: STAGES,
    questions: QUESTIONS,
    scenario: SCENARIO,
    legal: LEGAL_SECTIONS
  };
}

function normalizeGender(raw) {
  if (GENDER_KEYS.includes(raw)) return raw;
  const legacyMap = { 女性: "female", 男性: "male", 其他: "other", 不透露: "undisclosed" };
  return legacyMap[raw] || "undisclosed";
}

function detectInitialLang() {
  try {
    const hashStr = window.location.hash || "";
    const qIdx = hashStr.indexOf("?");
    if (qIdx !== -1) {
      const hLang = new URLSearchParams(hashStr.slice(qIdx + 1)).get("lang");
      if (hLang === "en" || hLang === "zh") return hLang;
    }
    const qLang = new URLSearchParams(window.location.search).get("lang");
    if (qLang === "en" || qLang === "zh") return qLang;
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "en" || saved === "zh") return saved;
  } catch {
    // 靜默回退中文
  }
  return "zh";
}

function privacyHref() {
  return state.lang === "en" ? "privacy.html?lang=en" : "privacy.html";
}

function syncStaticChrome() {
  const s = ui();
  const { meta } = localizedData();
  document.documentElement.lang = s.htmlLang;
  document.title = s.docTitle;

  const setText = (sel, val) => {
    const el = document.querySelector(sel);
    if (el) el.textContent = val;
  };

  setText("#brandNameText", s.brandName);
  setText("#brandSubText", s.brandSub);
  setText("#navCopyright", s.navCopyright);
  setText("#navDisclaimer", s.navDisclaimer);
  setText("#aboutBtn", s.navAbout);
  setText("#footerTitle", s.footerTitle);
  setText("#footerPrivacy", s.footerPrivacy);
  setText("#footerAbout", s.footerAbout);
  setText("#footerPrivacyLink", s.footerPrivacyLink);
  setText("#footerCopyrightBtn", s.navCopyright);
  setText("#footerDisclaimerBtn", s.navDisclaimer);
  setText("#footerCopyright", meta.copyrightLine);
  setText("#footerDisclaimer", s.footerDisclaimer);
  setText("#dialogTabAbout", s.dialogTabAbout);
  setText("#dialogTabCopyright", s.dialogTabCopyright);
  setText("#dialogTabDisclaimer", s.dialogTabDisclaimer);
  setText("#dialogFootCopy", s.dialogFootCopy);
  setText("#closeDialogBtn", s.dialogOk);

  const brandHome = document.querySelector("#brandHome");
  if (brandHome) brandHome.setAttribute("aria-label", s.brandHomeAria);
  const logoImg = document.querySelector("#brandLogoImg");
  if (logoImg) logoImg.alt = s.logoAlt;
  const closeX = document.querySelector("#closeDialogX");
  if (closeX) closeX.setAttribute("aria-label", s.dialogCloseAria);
  const privLink = document.querySelector("#footerPrivacyLink");
  if (privLink) privLink.setAttribute("href", privacyHref());
  const clearBtn = document.querySelector("#clearLocalDataBtn");
  if (clearBtn && !clearLocalArmed) clearBtn.textContent = s.footerClear;

  document.querySelectorAll("#langSwitch [data-lang]").forEach((btn) => {
    const active = btn.dataset.lang === state.lang;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
}

function setLang(nextLang) {
  const valid = nextLang === "en" ? "en" : "zh";
  if (valid === state.lang) return;
  state.lang = valid;
  try {
    localStorage.setItem(LANG_KEY, valid);
  } catch {
    // 忽略
  }
  syncStaticChrome();

  if (infoDialog && infoDialog.open) {
    renderLegalTab(state.currentLegalTab);
  }

  if (state.page === "quiz") {
    renderQuiz({ updateHash: false });
  } else if (state.page === "report") {
    renderReport(true, { updateHash: true, replaceHash: true });
  } else {
    renderHome({ updateHash: false });
  }
}

/* =========================================================
   Session Storage & Local Data Helpers
   ========================================================= */
function saveSession() {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        name: state.name,
        gender: state.gender,
        stage: state.stage,
        answers: state.answers,
        step: state.step,
        shareName: state.shareName,
        focusStyle: state.focusStyle,
        autoAdvance: state.autoAdvance,
        checkedActions: state.checkedActions
      })
    );
  } catch {
    // 忽略受限環境
  }
}

function loadSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved && typeof saved === "object") {
      if (typeof saved.name === "string") state.name = saved.name;
      if (typeof saved.gender === "string") state.gender = normalizeGender(saved.gender);
      if (saved.stage && STAGES[saved.stage]) state.stage = saved.stage;
      if (Array.isArray(saved.answers)) state.answers = saved.answers.slice(0, QUESTIONS.length);
      if (typeof saved.step === "number") state.step = Math.max(0, Math.min(saved.step, QUESTIONS.length - 1));
      if (typeof saved.shareName === "boolean") state.shareName = saved.shareName;
      if (saved.focusStyle && TYPES[saved.focusStyle]) state.focusStyle = saved.focusStyle;
      if (typeof saved.autoAdvance === "boolean") state.autoAdvance = saved.autoAdvance;
      if (saved.checkedActions && typeof saved.checkedActions === "object") state.checkedActions = saved.checkedActions;
    }
  } catch {
    // 忽略
  }
}

function clearSessionStorage() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // 忽略
  }
}

function hasAnyLocalData() {
  try {
    if (sessionStorage.getItem(STORAGE_KEY) !== null) return true;
  } catch {
    // 忽略
  }
  return Boolean(
    state.name.trim() ||
    state.gender !== "undisclosed" ||
    state.stage !== null ||
    state.answers.some(Boolean) ||
    Object.keys(state.checkedActions).length > 0
  );
}

function resetAllLocalState() {
  Object.assign(state, {
    name: "",
    gender: "undisclosed",
    stage: null,
    answers: [],
    step: 0,
    shareName: false,
    focusStyle: null,
    checkedActions: {},
    sharedScores: null,
    sharedName: "",
    isSharedView: false
  });
  clearSessionStorage();
}

const esc = (x) =>
  String(x).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

function getDisplayName() {
  if (state.isSharedView) {
    return state.sharedName.trim() || ui().defaultDisplayName;
  }
  return state.name.trim() || ui().defaultDisplayName;
}

let toastTimer = null;
function toast(msg) {
  const el = document.querySelector("#toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

function scrollTop() {
  window.scrollTo({ top: 0, behavior: "instant" });
}

/* =========================================================
   Hash Routing & Shareable Result URLs
   ========================================================= */
let suppressHashSync = false;

function getSiteBaseUrl() {
  try {
    const { protocol, hostname, origin, pathname } = window.location;
    const isRealWeb =
      (protocol === "https:" || protocol === "http:") &&
      hostname &&
      hostname !== "localhost" &&
      hostname !== "127.0.0.1";
    if (isRealWeb) {
      return origin + pathname.replace(/index\.html$/, "");
    }
  } catch {
    // 回退至正式站網址
  }
  return SITE_META.canonicalUrl;
}

function buildResultHash(scores, stageKey, focusKey, includeName = false) {
  const safeStage = STAGES[stageKey] ? stageKey : "work";
  const sc = KEYS.map((k) => Math.max(0, Math.min(QUESTIONS.length, Number(scores[k]) || 0))).join("-");
  const params = new URLSearchParams();
  params.set("s", safeStage);
  params.set("sc", sc);
  if (TYPES[focusKey]) params.set("f", focusKey);
  if (state.lang === "en") params.set("lang", "en");
  if (includeName) {
    const rawName = state.isSharedView ? state.sharedName.trim() : state.name.trim();
    if (rawName) params.set("n", rawName.slice(0, 24));
  }
  return `#result?${params.toString()}`;
}

function buildShareResultUrl() {
  const res = getResult();
  const hash = buildResultHash(res.scores, state.stage || "work", res.focus, state.shareName);
  return `${getSiteBaseUrl()}${hash}`;
}

function setRouteHash(targetHash, { replace = false } = {}) {
  if (suppressHashSync) return;
  try {
    if (window.location.hash === targetHash) return;
    if (replace && typeof history.replaceState === "function") {
      history.replaceState(null, "", targetHash);
    } else if (typeof history.pushState === "function") {
      history.pushState(null, "", targetHash);
    } else {
      window.location.hash = targetHash;
    }
  } catch {
    // 沙盒 iframe 靜默略過
  }
}

function parseSharedResultHash(hashStr) {
  const qIndex = hashStr.indexOf("?");
  if (qIndex === -1) return null;
  const params = new URLSearchParams(hashStr.slice(qIndex + 1));
  const scRaw = params.get("sc");
  if (!scRaw) return null;
  const parts = scRaw.split("-").map((v) => Number(v));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > QUESTIONS.length)) {
    return null;
  }
  const sum = parts.reduce((acc, n) => acc + n, 0);
  if (sum !== QUESTIONS.length) return null;

  const scores = { D: parts[0], I: parts[1], S: parts[2], C: parts[3] };
  const stage = STAGES[params.get("s")] ? params.get("s") : "work";
  const focus = TYPES[params.get("f")] ? params.get("f") : null;
  const name = (params.get("n") || "").slice(0, 24);
  const lang = params.get("lang");
  return { scores, stage, focus, name, lang };
}

function handleRouteFromHash() {
  const rawHash = window.location.hash || "#home";
  suppressHashSync = true;
  try {
    if (rawHash.startsWith("#quiz/")) {
      const qNum = Number(rawHash.slice(6));
      if (!state.stage) {
        renderHome({ updateHash: false });
        setRouteHash("#home", { replace: true });
        return;
      }
      if (Number.isInteger(qNum) && qNum >= 1 && qNum <= QUESTIONS.length) {
        const answeredLen = state.answers.filter(Boolean).length;
        const maxAllowed = Math.min(QUESTIONS.length - 1, answeredLen);
        state.step = Math.min(qNum - 1, maxAllowed);
        state.isSharedView = false;
        renderQuiz({ updateHash: false });
        return;
      }
    }

    if (rawHash.startsWith("#result")) {
      const hasLocalComplete = state.answers.filter(Boolean).length === QUESTIONS.length;
      const parsed = parseSharedResultHash(rawHash);
      if (parsed) {
        if (parsed.lang === "en" || parsed.lang === "zh") {
          state.lang = parsed.lang;
          syncStaticChrome();
        }
        const localScores = hasLocalComplete
          ? Object.fromEntries(KEYS.map((k) => [k, state.answers.filter((a) => a === k).length]))
          : null;
        const matchesLocal = localScores && KEYS.every((k) => localScores[k] === parsed.scores[k]);

        if (matchesLocal) {
          state.isSharedView = false;
          state.sharedScores = null;
          state.stage = parsed.stage;
          state.focusStyle = parsed.focus;
        } else {
          state.isSharedView = true;
          state.sharedScores = parsed.scores;
          state.sharedName = parsed.name;
          state.stage = parsed.stage;
          state.focusStyle = parsed.focus;
        }
        renderReport(false, { updateHash: false });
        return;
      }
      if (hasLocalComplete) {
        state.isSharedView = false;
        state.sharedScores = null;
        if (!state.stage) state.stage = "work";
        renderReport(false, { updateHash: false });
        return;
      }
    }

    state.isSharedView = false;
    state.sharedScores = null;
    renderHome({ updateHash: false });
  } finally {
    suppressHashSync = false;
  }
}

/* =========================================================
   Home Page
   ========================================================= */
function renderTypePreviewHtml(key) {
  const { types } = localizedData();
  const t = types[key];
  return `
    <div class="type-preview" id="typePreviewBox" aria-live="polite">
      <div>
        <span class="type-preview-badge" style="background:${t.color};color:${t.ink}">${t.key} · ${t.colorName}｜${t.flavor}</span>
        <div class="type-preview-title">${t.name} · ${t.title}</div>
        <p class="type-preview-desc">${t.shortDesc}</p>
      </div>
    </div>
  `;
}

function renderHome({ updateHash = true } = {}) {
  clearTimeout(autoAdvanceTimer);
  state.page = "home";
  state.isSharedView = false;
  state.sharedScores = null;
  if (updateHash) setRouteHash("#home");

  const s = ui();
  const { meta, types, stages, questions } = localizedData();
  const answeredCount = state.answers.filter(Boolean).length;
  const hasCompleted = answeredCount === questions.length && Boolean(state.stage);
  const hasDraft = answeredCount > 0 && answeredCount < questions.length && Boolean(state.stage);
  const displayName = esc(state.name.trim() || s.defaultDisplayName);

  const draftBanner = hasCompleted
    ? `<div class="draft-banner">
        <div><strong>${s.draftDoneTitle}</strong>${s.draftDoneSub(displayName)}</div>
        <div class="draft-actions">
          <button type="button" class="btn-sm solid" id="resumeReportBtn">${s.draftResumeReport}</button>
          <button type="button" class="btn-sm ghost" id="clearDraftBtn">${s.draftClear}</button>
        </div>
      </div>`
    : hasDraft
      ? `<div class="draft-banner">
          <div><strong>${s.draftProgressTitle}</strong>${s.draftProgressSub(answeredCount, questions.length)}</div>
          <div class="draft-actions">
            <button type="button" class="btn-sm solid" id="resumeQuizBtn">${s.draftResumeQuiz}</button>
            <button type="button" class="btn-sm ghost" id="clearDraftBtn">${s.draftRestart}</button>
          </div>
        </div>`
      : "";

  const stageButtons = Object.values(stages)
    .map((st) => {
      const subParts = state.lang === "en"
        ? st.desc.split(", ").slice(0, 2).join(" · ")
        : st.desc.split("、").slice(0, 2).join("・");
      return `
        <button type="button" class="stage ${state.stage === st.key ? "selected" : ""}" data-stage="${st.key}" aria-pressed="${state.stage === st.key}">
          <span class="stage-ico">${STAGE_ICONS[st.key]}</span>
          <span class="stage-meta">
            <strong>${st.name}</strong>
            <small>${subParts}</small>
          </span>
        </button>`;
    })
    .join("");

  const genderButtons = GENDER_KEYS.map(
    (gKey) => `
      <button type="button" class="chip ${state.gender === gKey ? "selected" : ""}" data-gender="${gKey}" aria-pressed="${state.gender === gKey}">
        ${s.genderOptions[gKey]}
      </button>`
  ).join("");

  app.innerHTML = `
    <div class="wrap fade-in">
      <div class="hero">
        <section>
          <div class="eyebrow">${s.heroEyebrow}</div>
          <h1 class="hero-title">${s.heroTitleLine1}<br>${s.heroTitleLine2Prefix}<span class="accent">${s.heroTitleAccent}</span></h1>
          <p class="intro">${s.heroIntro}</p>

          <figure class="hero-visual">
            <picture>
              <source srcset="assets/hero-main.webp" type="image/webp">
              <img src="assets/hero-main.jpg" alt="${esc(s.heroAlt)}" width="1024" height="682" fetchpriority="high" decoding="async">
            </picture>
          </figure>

          <div class="hero-art" role="group" aria-label="${esc(s.heroDeckAria)}">
            ${KEYS.map((k) => {
              const t = types[k];
              const isAct = state.previewType === k;
              const subColor = state.lang === "en" ? t.colorName : `${t.colorName}・${t.title.slice(0, 2)}`;
              return `
                <button type="button" class="type-tile ${k} ${isAct ? "active" : ""}" data-preview-type="${k}" aria-pressed="${isAct}">
                  <div class="type-tile-top">
                    <strong>${k}</strong>
                    <span class="type-dot" aria-hidden="true"></span>
                  </div>
                  <div class="type-tile-meta">
                    <span class="type-tile-name">${t.name}</span>
                    <span class="type-tile-color">${subColor}</span>
                  </div>
                </button>`;
            }).join("")}
          </div>

          ${renderTypePreviewHtml(state.previewType)}

          <div class="facts">
            ${s.facts.map((f) => `<span>${f}</span>`).join("")}
          </div>
        </section>

        <form class="panel" id="beginForm" novalidate>
          ${draftBanner}
          <h2>${s.formTitle}</h2>
          <p class="hint">${s.formHint}</p>

          <label class="field" for="nameInput">${s.nameLabel} <span class="label-optional">${s.nameOptional}</span></label>
          <input class="input" id="nameInput" maxlength="24" placeholder="${esc(s.namePlaceholder)}" value="${esc(state.name)}" autocomplete="off">

          <div class="field">${s.genderLabel} <span class="label-optional">${s.genderOptional}</span></div>
          <div class="gender-options" role="group" aria-label="${esc(s.genderGroupAria)}">
            ${genderButtons}
          </div>

          <div class="field" id="stageFieldLabel">${s.stageLabel} <span class="label-required">${s.stageRequired}</span></div>
          <div class="stage-grid" id="stageGrid" role="group" aria-labelledby="stageFieldLabel">
            ${stageButtons}
          </div>
          <div class="form-error" id="formError" role="alert" aria-live="assertive"></div>

          <button class="primary wide" type="submit">
            ${s.startBtn}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M13 5l7 7-7 7"/></svg>
          </button>

          <p class="privacy">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span>${meta.privacyLine} <a href="${privacyHref()}">${s.privacyPolicyLink}</a></span>
          </p>
        </form>
      </div>

      <section class="how" aria-label="${esc(s.howAria)}">
        ${s.howSteps.map((step) => `
          <article>
            <span class="how-num">${step.num}</span>
            <h3>${step.title}</h3>
            <p>${step.desc}</p>
          </article>
        `).join("")}
      </section>
    </div>
  `;

  document.querySelectorAll("[data-preview-type]").forEach((btn) => {
    btn.onclick = () => {
      state.previewType = btn.dataset.previewType;
      document.querySelectorAll("[data-preview-type]").forEach((x) => {
        const active = x === btn;
        x.classList.toggle("active", active);
        x.setAttribute("aria-pressed", String(active));
      });
      const box = document.querySelector("#typePreviewBox");
      if (box) box.outerHTML = renderTypePreviewHtml(state.previewType);
    };
  });

  const resumeReportBtn = document.querySelector("#resumeReportBtn");
  if (resumeReportBtn) {
    resumeReportBtn.onclick = () => {
      renderReport();
      scrollTop();
    };
  }
  const resumeQuizBtn = document.querySelector("#resumeQuizBtn");
  if (resumeQuizBtn) {
    resumeQuizBtn.onclick = () => {
      const firstEmpty = state.answers.findIndex((a) => !a);
      state.step = firstEmpty === -1 ? Math.min(state.answers.length, questions.length - 1) : firstEmpty;
      renderQuiz();
      scrollTop();
    };
  }
  const clearDraftBtn = document.querySelector("#clearDraftBtn");
  if (clearDraftBtn) {
    clearDraftBtn.onclick = () => {
      resetAllLocalState();
      renderHome({ updateHash: false });
      setRouteHash("#home", { replace: true });
      toast(ui().toastCleared);
    };
  }

  const nameInput = document.querySelector("#nameInput");
  const formError = document.querySelector("#formError");
  const stageGrid = document.querySelector("#stageGrid");

  nameInput.addEventListener("input", (e) => {
    state.name = e.target.value;
    saveSession();
  });

  document.querySelectorAll("[data-gender]").forEach((b) => {
    b.onclick = () => {
      state.gender = b.dataset.gender;
      document.querySelectorAll("[data-gender]").forEach((x) => {
        const sel = x === b;
        x.classList.toggle("selected", sel);
        x.setAttribute("aria-pressed", String(sel));
      });
      saveSession();
    };
  });

  document.querySelectorAll("[data-stage]").forEach((b) => {
    b.onclick = () => {
      state.stage = b.dataset.stage;
      document.querySelectorAll("[data-stage]").forEach((x) => {
        const sel = x === b;
        x.classList.toggle("selected", sel);
        x.setAttribute("aria-pressed", String(sel));
      });
      formError.textContent = "";
      stageGrid.classList.remove("has-error");
      saveSession();
    };
  });

  document.querySelector("#beginForm").onsubmit = (e) => {
    e.preventDefault();
    state.name = state.name.trim();
    if (!state.stage || !STAGES[state.stage]) {
      formError.textContent = ui().stageError;
      stageGrid.classList.add("has-error");
      const firstStageBtn = stageGrid.querySelector("[data-stage]");
      if (firstStageBtn) firstStageBtn.focus();
      return;
    }
    formError.textContent = "";
    stageGrid.classList.remove("has-error");
    state.answers = [];
    state.step = 0;
    state.focusStyle = null;
    state.shareName = false;
    state.checkedActions = {};
    state.isSharedView = false;
    state.sharedScores = null;
    saveSession();
    renderQuiz();
    scrollTop();
  };
}

/* =========================================================
   Quiz Page
   ========================================================= */
let autoAdvanceTimer = null;

function renderQuiz({ updateHash = true } = {}) {
  clearTimeout(autoAdvanceTimer);
  state.page = "quiz";
  if (!state.stage || !STAGES[state.stage]) {
    renderHome();
    return;
  }

  const s = ui();
  const { stages, questions } = localizedData();
  const i = state.step;
  if (updateHash) setRouteHash(`#quiz/${i + 1}`);

  const q = questions[i];
  const selected = state.answers[i];
  const stage = stages[state.stage];
  const pct = Math.round(((i + 1) / questions.length) * 100);

  const optionHtml = ORDERS[i]
    .map((origIdx, visualIdx) => {
      const opt = q.options[origIdx];
      const isSelected = selected === opt.key;
      return `
        <button type="button" class="answer ${isSelected ? "selected" : ""}" data-option="${opt.key}" data-visual-idx="${visualIdx}" aria-pressed="${isSelected}">
          <span class="answer-key">${OPTION_LABELS[visualIdx]}</span>
          <span>${opt.text}</span>
          <span class="answer-check" aria-hidden="true">${s.quizSelectedTag}</span>
        </button>`;
    })
    .join("");

  const dotsHtml = questions.map((_, idx) => {
    const isCurrent = idx === i;
    const isDone = Boolean(state.answers[idx]);
    const canJump = isDone || idx === state.answers.filter(Boolean).length;
    return `<button type="button" class="q-dot ${isCurrent ? "current" : isDone ? "done" : ""}" data-jump="${idx}" ${canJump ? "" : "disabled"} aria-label="${esc(s.quizJumpAria(idx + 1))}"></button>`;
  }).join("");

  app.innerHTML = `
    <div class="wrap quiz fade-in">
      <div class="quiz-top">
        <span class="quiz-stage-pill">${STAGE_ICONS[stage.key]} ${s.quizStageSuffix(stage.name)}</span>
        <span class="quiz-counter">${s.quizCounter(i + 1, questions.length, pct)}</span>
      </div>

      <div class="progress" role="progressbar" aria-label="${esc(s.quizProgressAria)}" aria-valuenow="${i + 1}" aria-valuemin="1" aria-valuemax="${questions.length}">
        <i style="width:${pct}%"></i>
      </div>

      <section class="panel question">
        <div class="q-meta">
          <span class="q-scene">${s.quizSceneBadge(String(i + 1).padStart(2, "0"), q.scene)}</span>
          <span class="q-kbd-hint">${s.quizKbdHint}</span>
        </div>
        <h2>${q.title}</h2>
        <p class="qnote">${s.quizNote}</p>

        <div class="answer-grid" role="group" aria-label="${esc(s.quizOptionsAria)}">
          ${optionHtml}
        </div>
      </section>

      <div class="quiz-nav">
        <button type="button" class="quiet" id="backBtn">${i === 0 ? s.quizBackHome : s.quizPrev}</button>
        <div class="quiz-nav-right">
          <label class="auto-next-toggle">
            <input type="checkbox" id="autoNextToggle" ${state.autoAdvance ? "checked" : ""}>
            ${s.quizAutoNext}
          </label>
          <button type="button" class="primary" id="nextBtn" ${!selected ? "disabled" : ""}>
            ${i === questions.length - 1 ? s.quizFinish : s.quizNext}
          </button>
        </div>
      </div>

      <div class="quiz-dots" aria-label="${esc(s.quizDotsAria)}">
        ${dotsHtml}
      </div>
    </div>
  `;

  document.querySelectorAll("[data-option]").forEach((btn) => {
    btn.onclick = () => selectQuizOption(btn.dataset.option);
  });

  document.querySelector("#autoNextToggle").onchange = (e) => {
    state.autoAdvance = e.target.checked;
    saveSession();
  };

  document.querySelector("#backBtn").onclick = () => {
    clearTimeout(autoAdvanceTimer);
    if (i === 0) {
      renderHome();
    } else {
      state.step--;
      saveSession();
      renderQuiz();
    }
    scrollTop();
  };

  document.querySelector("#nextBtn").onclick = () => advanceQuiz();

  document.querySelectorAll("[data-jump]").forEach((dot) => {
    dot.onclick = () => {
      const target = Number(dot.dataset.jump);
      if (!Number.isNaN(target)) {
        state.step = target;
        saveSession();
        renderQuiz();
        scrollTop();
      }
    };
  });
}

function selectQuizOption(optionKey) {
  const i = state.step;
  state.answers[i] = optionKey;
  saveSession();

  document.querySelectorAll("[data-option]").forEach((btn) => {
    const sel = btn.dataset.option === optionKey;
    btn.classList.toggle("selected", sel);
    btn.setAttribute("aria-pressed", String(sel));
  });
  const nextBtn = document.querySelector("#nextBtn");
  if (nextBtn) nextBtn.disabled = false;

  if (state.autoAdvance) {
    clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = setTimeout(() => {
      if (state.page === "quiz" && state.step === i) {
        advanceQuiz();
      }
    }, 240);
  }
}

function advanceQuiz() {
  clearTimeout(autoAdvanceTimer);
  const i = state.step;
  if (!state.answers[i]) return;
  if (i < QUESTIONS.length - 1) {
    state.step++;
    saveSession();
    renderQuiz();
    scrollTop();
  } else {
    state.focusStyle = null;
    state.isSharedView = false;
    state.sharedScores = null;
    saveSession();
    renderReport();
    scrollTop();
  }
}

/* =========================================================
   Result Calculation & Radar Chart
   ========================================================= */
function getResult() {
  const { types, blends } = localizedData();
  const scores = state.isSharedView && state.sharedScores
    ? { ...state.sharedScores }
    : Object.fromEntries(KEYS.map((k) => [k, state.answers.filter((a) => a === k).length]));
  const max = Math.max(...Object.values(scores));
  const top = KEYS.filter((k) => scores[k] === max);
  const focus = top.includes(state.focusStyle) ? state.focusStyle : top[0];
  const others = KEYS.filter((k) => k !== focus).sort((a, b) => scores[b] - scores[a]);
  const second = others[0];

  let blend;
  if (top.length >= 3 || max <= 3) {
    blend = blends.BALANCED;
  } else if (scores[focus] >= 8 || scores[second] === 0) {
    blend = blends.PURE;
  } else {
    blend = blends[focus + second] || blends.BALANCED;
  }

  return {
    scores,
    max,
    top,
    focus,
    type: types[focus],
    second,
    secondType: types[second],
    blend
  };
}

function adviceData(k, stageKey) {
  const { types, scenario } = localizedData();
  return {
    do: [...scenario[stageKey][k][0], ...types[k].do],
    dont: [...scenario[stageKey][k][1], ...types[k].dont]
  };
}

function buildRadarSvg(scores) {
  const s = ui();
  const cx = 74;
  const cy = 74;
  const rMax = 48;
  const scaleMax = Math.max(6, ...Object.values(scores));
  const axes = [
    { key: "D", angle: -Math.PI / 2, labelX: cx, labelY: 14 },
    { key: "I", angle: 0, labelX: 136, labelY: cy + 5 },
    { key: "S", angle: Math.PI / 2, labelX: cx, labelY: 142 },
    { key: "C", angle: Math.PI, labelX: 12, labelY: cy + 5 }
  ];

  const rings = [0.33, 0.66, 1]
    .map((ratio) => {
      const pts = axes
        .map((a) => `${(cx + Math.cos(a.angle) * rMax * ratio).toFixed(1)},${(cy + Math.sin(a.angle) * rMax * ratio).toFixed(1)}`)
        .join(" ");
      return `<polygon points="${pts}" fill="none" stroke="#DFD9CB" stroke-width="1"/>`;
    })
    .join("");

  const spokes = axes
    .map((a) => `<line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a.angle) * rMax).toFixed(1)}" y2="${(cy + Math.sin(a.angle) * rMax).toFixed(1)}" stroke="#E6E1D6" stroke-width="1"/>`)
    .join("");

  const dataPoints = axes.map((a) => {
    const val = Math.max(0.14, scores[a.key] / scaleMax);
    return {
      key: a.key,
      x: cx + Math.cos(a.angle) * rMax * val,
      y: cy + Math.sin(a.angle) * rMax * val
    };
  });

  const polyPts = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const dots = dataPoints
    .map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.2" fill="${TYPES[p.key].bar}" stroke="#FFFFFF" stroke-width="1.6"/>`)
    .join("");
  const labels = axes
    .map((a) => `<text x="${a.labelX}" y="${a.labelY}" text-anchor="middle" font-size="13" font-weight="800" fill="${TYPES[a.key].ink}">${a.key}</text>`)
    .join("");

  return `
    <svg width="148" height="148" viewBox="0 0 148 148" role="img" aria-label="${esc(s.radarAria)}">
      ${rings}
      ${spokes}
      <polygon points="${polyPts}" fill="rgba(21, 85, 70, 0.16)" stroke="#155546" stroke-width="2" stroke-linejoin="round"/>
      ${dots}
      ${labels}
    </svg>
  `;
}

/* =========================================================
   Report Page
   ========================================================= */
function actionKey(focus, stageKey, idx) {
  return `${focus}_${stageKey}_${idx}`;
}

function getCheckedCount(focus, stageKey, total) {
  let count = 0;
  for (let idx = 0; idx < total; idx++) {
    if (state.checkedActions[actionKey(focus, stageKey, idx)]) count++;
  }
  return count;
}

function renderReport(preserveScroll = false, { updateHash = true, replaceHash = false } = {}) {
  clearTimeout(autoAdvanceTimer);
  state.page = "report";
  if (!state.stage || !STAGES[state.stage]) state.stage = "work";

  const s = ui();
  const { meta, types, stages, questions } = localizedData();
  const res = getResult();
  const { scores, top, focus, type, second, secondType, blend } = res;
  const stage = stages[state.stage];
  const ad = adviceData(focus, state.stage);
  const displayName = getDisplayName();
  const safeName = esc(displayName);
  const hasCustomName = Boolean(state.isSharedView ? state.sharedName.trim() : state.name.trim());
  const checkedCount = getCheckedCount(focus, state.stage, ad.do.length);

  if (updateHash) {
    setRouteHash(buildResultHash(scores, state.stage, focus, state.shareName), { replace: replaceHash });
  }

  const sharedBannerHtml = state.isSharedView
    ? `<div class="shared-banner">
        <div>
          <strong>${s.sharedBannerTitle}</strong>
          ${s.sharedBannerDesc}
        </div>
        <div class="draft-actions">
          <button type="button" class="btn-sm solid" id="startMyOwnBtn">${s.sharedBannerBtn}</button>
        </div>
      </div>`
    : "";

  const genderLabel = !state.isSharedView && state.gender !== "undisclosed"
    ? ` · ${esc(s.genderOptions[state.gender] || "")}`
    : "";

  const kickerStyle = top.length > 1
    ? `${s.tiePrefix}${top.join(" / ")} · ${type.name} (${type.colorName})`
    : `${s.primaryPrefix}${focus} ${type.name} (${type.colorName})`;

  app.innerHTML = `
    <div class="wrap report fade-in">
      ${sharedBannerHtml}
      <div class="report-top">
        <div class="report-top-title">
          <span>${meta.fullName}</span>
          <span>·</span>
          <span>${s.reportHeaderTag}</span>
        </div>
        <div class="report-top-actions">
          <button type="button" class="quiet" id="printReportBtn">${s.printBtn}</button>
          <button type="button" class="quiet" id="retakeBtn">${state.isSharedView ? s.retakeSharedBtn : s.retakeBtn}</button>
        </div>
      </div>

      <div class="report-head">
        <section class="person-card" style="--theme-bg:${type.color};--theme-ink:${type.ink}" data-letter="${focus}">
          <div>
            <div class="result-kicker">${safeName}${genderLabel} · ${kickerStyle}</div>
            <h1>${type.title}</h1>
            <span class="flavor-tag">${type.flavor}</span>
            <p class="summary">${type.desc}</p>
          </div>
          <div class="traits">
            ${type.traits.map((tr) => `<span>${tr}</span>`).join("")}
          </div>
        </section>

        <section class="panel score-card">
          <div>
            <div class="score-header">
              <h2>${s.scoreTitle}</h2>
              <span>${s.scoreSub(questions.length)}</span>
            </div>
            <div class="score-visual-wrap">
              <div class="radar-box">${buildRadarSvg(scores)}</div>
              <div class="score-bars">
                ${KEYS.map((k) => {
                  const pct = Math.round((scores[k] / questions.length) * 100);
                  return `
                    <div class="score-row">
                      <span class="letter ${k}">${k}</span>
                      <span>${types[k].name}</span>
                      <span class="bar" aria-label="${esc(s.barAria(types[k].name, scores[k]))}"><i style="--color:${types[k].bar};width:${(scores[k] / questions.length) * 100}%"></i></span>
                      <span class="pct">${pct}%</span>
                    </div>`;
                }).join("")}
              </div>
            </div>
          </div>

          <div>
            <p class="score-note">
              ${top.length > 1 ? s.tieNote : s.secondNote(second, secondType.name, scores[second])}
              ${s.roundingNote}
            </p>
            ${top.length > 1
              ? `<div class="tie-switcher" role="group" aria-label="${esc(s.tieSwitchAria)}">
                  ${top.map((k) => `<button type="button" data-focus="${k}" class="${focus === k ? "main" : ""}" aria-pressed="${focus === k}">${k} ${types[k].name}</button>`).join("")}
                </div>`
              : ""}
          </div>
        </section>
      </div>

      <section class="insight-strip" aria-label="${esc(s.insightAria)}">
        <article class="insight-card">
          <div class="insight-kicker">${s.blendKicker}</div>
          <h3>${blend.name}</h3>
          <p>${blend.summary}</p>
          <div class="signal-grid">
            <div class="signal-box">
              <strong>${s.energyLabel}</strong>
              <span>${type.energyBoost}</span>
            </div>
            <div class="signal-box warn">
              <strong>${s.stressLabel}</strong>
              <span>${type.stressSignal}</span>
            </div>
          </div>
        </article>

        <article class="insight-card">
          <div class="insight-kicker">${s.tipsKicker}</div>
          <h3>${s.tipsTitle}</h3>
          <p>${s.tipsIntro}</p>
          <ul class="with-me-list">
            ${type.withMeTips.map((tip) => `<li>${tip}</li>`).join("")}
          </ul>
        </article>
      </section>

      <section class="report-section">
        <div class="sect-head">
          <div>
            <h2>${s.guideTitle}</h2>
            <p>${s.guideSubtitle}</p>
          </div>
          <span class="practice-counter" id="practiceCounter">${s.practiceCounter(checkedCount, ad.do.length)}</span>
        </div>

        <div class="tabs" role="tablist" aria-label="${esc(s.stageTabsAria)}">
          ${Object.values(stages)
            .map(
              (st) => `
              <button type="button" role="tab" class="tab ${state.stage === st.key ? "selected" : ""}" data-report-stage="${st.key}" aria-selected="${state.stage === st.key}">
                ${STAGE_ICONS[st.key]} ${st.name}
              </button>`
            )
            .join("")}
        </div>

        <div class="advice-intro">
          <strong>${s.adviceIntroTitle(stage.name, type.name, type.colorName)}</strong>
          ${s.adviceIntroDesc(stage.desc)}
        </div>

        <div class="advice-grid">
          <article class="advice">
            <div class="advice-head">
              <h3><span class="advice-badge">✓</span> ${s.doTitle}</h3>
            </div>
            <p class="advice-sub">${s.doSub}</p>
            <ol>
              ${ad.do
                .map((text, idx) => {
                  const key = actionKey(focus, state.stage, idx);
                  const isChecked = Boolean(state.checkedActions[key]);
                  return `
                    <li>
                      <label class="advice-check-item ${isChecked ? "checked" : ""}">
                        <input type="checkbox" data-action-idx="${idx}" ${isChecked ? "checked" : ""}>
                        <span class="step-num">${String(idx + 1).padStart(2, "0")}</span>
                        <span>${text}</span>
                      </label>
                    </li>`;
                })
                .join("")}
            </ol>
          </article>

          <article class="advice avoid">
            <div class="advice-head">
              <h3><span class="advice-badge">!</span> ${s.avoidTitle}</h3>
            </div>
            <p class="advice-sub">${s.avoidSub}</p>
            <ol>
              ${ad.dont
                .map(
                  (text, idx) => `
                  <li>
                    <span class="step-num">${String(idx + 1).padStart(2, "0")}</span>
                    <span>${text}</span>
                  </li>`
                )
                .join("")}
            </ol>
          </article>
        </div>
      </section>

      <section class="panel sharing">
        <div class="share-preview" style="--theme-bg:${type.color};--theme-ink:${type.ink}">
          <div class="share-preview-body">
            <div class="share-preview-head">
              <img class="share-preview-logo" src="${getBrandLogoSrc()}" alt="" aria-hidden="true" width="32" height="32">
              <div class="share-dots" aria-hidden="true">
                <i style="background:var(--D-bar)"></i>
                <i style="background:var(--I-bar)"></i>
                <i style="background:var(--S-bar)"></i>
                <i style="background:var(--C-bar)"></i>
              </div>
            </div>
            <div>
              <small>${meta.fullName}</small>
              <b class="share-letter">${focus}</b>
              <strong class="share-title">${type.title}</strong>
            </div>
            <div>
              <span>${s.sharePreviewStage(stage.name)}</span>
              <small class="share-traits">${type.traits.join(" · ")}</small>
            </div>
          </div>
          <div class="share-url-bar">${getSiteBaseUrl().replace(/^https?:\/\//, "").replace(/\/$/, "")}</div>
        </div>

        <div>
          <h2>${s.shareTitle}</h2>
          <p>${s.shareDesc}</p>
          ${hasCustomName
            ? `<label class="checklabel">
                <input type="checkbox" id="shareNameToggle" ${state.shareName ? "checked" : ""}>
                ${s.shareNameLabel(safeName)}
              </label>`
            : ""}
          <div class="share-primary-grid" role="group" aria-label="${esc(s.shareGroupAria)}">
            <button type="button" class="share-btn share-btn-fb" id="shareFbBtn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.6v3h2.6V21h3.3z"/></svg>
              <span>${s.shareFb}</span>
            </button>
            <button type="button" class="share-btn share-btn-ig" id="shareIgBtn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
              <span>${s.shareIg}</span>
            </button>
            <button type="button" class="share-btn share-btn-sys" id="shareNativeBtn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4"/><path d="M15.4 6.5l-6.8 4"/></svg>
              <span>${s.shareSys}</span>
            </button>
          </div>
          <details class="share-more">
            <summary>${s.shareMoreSummary}</summary>
            <div class="share-actions">
              <button type="button" id="copyLinkBtn">${s.copyLinkBtn}</button>
              <button type="button" id="saveCardBtn">${s.saveCardBtn}</button>
              <button type="button" id="saveFullBtn">${s.saveFullBtn}</button>
              <button type="button" id="copyReportBtn">${s.copyReportBtn}</button>
              <button type="button" id="saveTextBtn">${s.saveTextBtn}</button>
            </div>
          </details>
          <p class="score-note">${s.shareNote}</p>
        </div>
      </section>

      <aside class="report-disclaimer" aria-label="${esc(s.reportDisclaimerAria)}">
        <strong>${s.reportDisclaimerLead}</strong>${s.reportDisclaimerBody}
        <br>
        <strong>${s.reportCopyrightLead}</strong>${meta.copyrightLine}
        <button type="button" class="inline-legal-btn" data-open-legal="copyright">${s.viewFullCopyright}</button> ·
        <button type="button" class="inline-legal-btn" data-open-legal="disclaimer">${s.viewFullDisclaimer}</button> ·
        <a class="inline-legal-btn" href="${privacyHref()}">${s.footerPrivacyLink}</a>
      </aside>

      <div class="report-bottom">
        ${!state.isSharedView ? `<button type="button" class="quiet" id="reviewLastBtn">${s.reviewLastBtn}</button>` : ""}
        <button type="button" class="quiet" id="newPersonBtn">${state.isSharedView ? s.startOwnBtn : s.newPersonBtn}</button>
      </div>
    </div>
  `;

  const startMyOwnBtn = document.querySelector("#startMyOwnBtn");
  if (startMyOwnBtn) {
    startMyOwnBtn.onclick = () => {
      state.isSharedView = false;
      state.sharedScores = null;
      renderHome();
      scrollTop();
    };
  }

  document.querySelectorAll("[data-report-stage]").forEach((btn) => {
    btn.onclick = () => {
      state.stage = btn.dataset.reportStage;
      if (!state.isSharedView) saveSession();
      renderReport(true, { updateHash: true, replaceHash: true });
      const activeTab = document.querySelector(`[data-report-stage="${state.stage}"]`);
      if (activeTab) activeTab.focus({ preventScroll: true });
    };
  });

  document.querySelectorAll("[data-focus]").forEach((btn) => {
    btn.onclick = () => {
      state.focusStyle = btn.dataset.focus;
      if (!state.isSharedView) saveSession();
      renderReport(true, { updateHash: true, replaceHash: true });
      const activeFocus = document.querySelector(`[data-focus="${state.focusStyle}"]`);
      if (activeFocus) activeFocus.focus({ preventScroll: true });
    };
  });

  document.querySelectorAll("[data-action-idx]").forEach((cb) => {
    cb.onchange = () => {
      const idx = Number(cb.dataset.actionIdx);
      const key = actionKey(focus, state.stage, idx);
      if (cb.checked) state.checkedActions[key] = true;
      else delete state.checkedActions[key];
      cb.closest(".advice-check-item").classList.toggle("checked", cb.checked);
      const counter = document.querySelector("#practiceCounter");
      if (counter) {
        counter.textContent = ui().practiceCounter(getCheckedCount(focus, state.stage, ad.do.length), ad.do.length);
      }
      if (!state.isSharedView) saveSession();
    };
  });

  const shareNameToggle = document.querySelector("#shareNameToggle");
  if (shareNameToggle) {
    shareNameToggle.onchange = (e) => {
      state.shareName = e.target.checked;
      if (!state.isSharedView) saveSession();
      setRouteHash(buildResultHash(scores, state.stage, focus, state.shareName), { replace: true });
    };
  }

  document.querySelector("#printReportBtn").onclick = () => window.print();

  let retakeArmed = false;
  let retakeTimer = null;
  const retakeBtn = document.querySelector("#retakeBtn");
  retakeBtn.onclick = () => {
    if (state.isSharedView) {
      state.isSharedView = false;
      state.sharedScores = null;
      renderHome();
      scrollTop();
      return;
    }
    if (!retakeArmed) {
      retakeArmed = true;
      retakeBtn.textContent = ui().retakeArmed;
      toast(ui().toastRetakeArmed);
      clearTimeout(retakeTimer);
      retakeTimer = setTimeout(() => {
        retakeArmed = false;
        retakeBtn.textContent = ui().retakeBtn;
      }, 4000);
      return;
    }
    clearTimeout(retakeTimer);
    state.answers = [];
    state.step = 0;
    state.focusStyle = null;
    state.checkedActions = {};
    saveSession();
    renderHome();
    scrollTop();
  };

  let newPersonArmed = false;
  let newPersonTimer = null;
  const newPersonBtn = document.querySelector("#newPersonBtn");
  newPersonBtn.onclick = () => {
    if (state.isSharedView) {
      state.isSharedView = false;
      state.sharedScores = null;
      renderHome();
      scrollTop();
      return;
    }
    if (!newPersonArmed) {
      newPersonArmed = true;
      newPersonBtn.textContent = ui().newPersonArmed;
      toast(ui().toastNewPersonArmed);
      clearTimeout(newPersonTimer);
      newPersonTimer = setTimeout(() => {
        newPersonArmed = false;
        newPersonBtn.textContent = ui().newPersonBtn;
      }, 4000);
      return;
    }
    clearTimeout(newPersonTimer);
    resetAllLocalState();
    renderHome();
    scrollTop();
  };

  const reviewLastBtn = document.querySelector("#reviewLastBtn");
  if (reviewLastBtn) {
    reviewLastBtn.onclick = () => {
      state.step = questions.length - 1;
      renderQuiz();
      scrollTop();
    };
  }

  document.querySelector("#shareFbBtn").onclick = shareToFacebook;
  document.querySelector("#shareIgBtn").onclick = shareToInstagram;
  document.querySelector("#shareNativeBtn").onclick = shareNative;
  document.querySelector("#copyLinkBtn").onclick = () => copyToClipboard(buildShareResultUrl(), ui().toastLinkCopied);
  document.querySelector("#copyReportBtn").onclick = () => copyToClipboard(buildReportText(), ui().toastReportCopied);
  document.querySelector("#saveTextBtn").onclick = () => {
    downloadBlob(new Blob([buildReportText()], { type: "text/plain;charset=utf-8" }), ui().txtFilename);
    toast(ui().toastTxtDownloaded);
  };
  document.querySelector("#saveCardBtn").onclick = () => saveImage(false);
  document.querySelector("#saveFullBtn").onclick = () => saveImage(true);

  bindLegalTriggers(app);

  if (!preserveScroll) scrollTop();
}

async function copyToClipboard(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    toast(successMsg);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    toast(ok ? successMsg : ui().toastCopyFail);
  }
}

/* =========================================================
   Export Engines (Plain Text & Bilingual High-Res Canvas PNG)
   ========================================================= */
function buildReportText() {
  const s = ui();
  const { meta, stages } = localizedData();
  const { scores, top, focus, type, blend } = getResult();
  const stageKey = state.stage || "work";
  const ad = adviceData(focus, stageKey);
  const stage = stages[stageKey];
  const siteUrl = state.lang === "en" ? `${getSiteBaseUrl()}?lang=en` : getSiteBaseUrl();
  const resultUrl = buildShareResultUrl();
  const rawName = state.isSharedView ? state.sharedName.trim() : state.name.trim();

  const lines = [
    `${meta.fullName}｜${meta.tagline}`,
    "========================================",
    state.shareName && rawName ? s.txtReportOwner(rawName) : s.txtReportDefaultOwner,
    s.txtPrimary(top, focus, type.name, type.colorName, type.title),
    s.txtBlend(blend.name),
    s.txtDist(KEYS.map((k) => `${k} ${Math.round((scores[k] / QUESTIONS.length) * 100)}%`).join(" | ")),
    "",
    type.desc,
    "",
    s.txtTipsHead,
    ...type.withMeTips.map((tip, i) => `${i + 1}. ${tip}`),
    "",
    s.txtDoHead(stage.name),
    ...ad.do.map((x, i) => `${i + 1}. ${state.checkedActions[actionKey(focus, stage.key, i)] ? s.txtCheckedTag : ""}${x}`),
    "",
    s.txtDontHead(stage.name),
    ...ad.dont.map((x, i) => `${i + 1}. ${x}`),
    "",
    "----------------------------------------",
    s.txtResultLink(resultUrl),
    s.txtSiteLink(siteUrl),
    s.txtDisclaimerLine,
    meta.copyrightLine
  ];

  return lines.join("\n");
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function drawRoundedRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
  } else {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
  ctx.fill();
}

// 支援中文字元換行與英文單字邊界換行
function wrapTextLines(ctx, text, maxWidth) {
  const isEnglish = state.lang === "en";
  const lines = [];
  if (isEnglish) {
    const words = text.split(/\s+/);
    let row = "";
    for (const word of words) {
      const candidate = row ? `${row} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && row) {
        lines.push(row);
        row = word;
      } else {
        row = candidate;
      }
    }
    if (row) lines.push(row);
  } else {
    let row = "";
    for (const ch of text) {
      if (ctx.measureText(row + ch).width > maxWidth && row) {
        lines.push(row);
        row = ch;
      } else {
        row += ch;
      }
    }
    if (row) lines.push(row);
  }
  return lines;
}

function measureWrappedHeight(ctx, text, maxWidth, size, lineHeight, weight, font) {
  ctx.font = `${weight} ${size}px ${font}`;
  return wrapTextLines(ctx, text, maxWidth).length * lineHeight;
}

function getBrandLogoSrc() {
  return document.querySelector("#brandLogoImg")?.getAttribute("src") || "assets/logo-192.png";
}

function loadBrandLogo() {
  return new Promise((resolve) => {
    const imgEl = document.querySelector("#brandLogoImg");
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      resolve(imgEl);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = getBrandLogoSrc();
  });
}

async function renderCardBlob(full) {
  const s = ui();
  const { meta, types, stages } = localizedData();
  const { scores, top, focus, type, blend } = getResult();
  const stageKey = state.stage || "work";
  const ad = adviceData(focus, stageKey);
  const stage = stages[stageKey];
  const isEn = state.lang === "en";
  const font = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif';
  const serif = '"Noto Serif TC","Songti TC",Georgia,serif';
  const brandImg = await loadBrandLogo();

  const cv = document.createElement("canvas");
  const W = 1080;
  const measureCtx = cv.getContext("2d");

  let H = 1350;
  if (full) {
    const itemSize = isEn ? 22 : 25;
    const itemLine = isEn ? 30 : 35;
    let doHeight = 0;
    ad.do.forEach((txt) => {
      doHeight += measureWrappedHeight(measureCtx, txt, 415, itemSize, itemLine, "500", font) + 15;
    });
    let dontHeight = 0;
    ad.dont.forEach((txt) => {
      dontHeight += measureWrappedHeight(measureCtx, txt, 415, itemSize, itemLine, "500", font) + 15;
    });
    H = Math.max(2200, 960 + Math.max(doHeight, dontHeight) + 230);
  }

  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d");

  function drawText(txt, x, y, size = 30, weight = "600", color = "#1A2422", family = font) {
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y);
  }

  function drawWrapped(txt, x, y, maxW, size = 28, lineH = 40, weight = "500", color = "#2E3D39") {
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillStyle = color;
    const lines = wrapTextLines(ctx, txt, maxW);
    for (const row of lines) {
      ctx.fillText(row, x, y);
      y += lineH;
    }
    return y;
  }

  ctx.fillStyle = "#F8F6F0";
  ctx.fillRect(0, 0, W, H);

  const heroH = full ? 450 : 464;
  drawRoundedRect(ctx, 48, 44, W - 96, heroH, 34, type.color);

  if (brandImg) {
    ctx.drawImage(brandImg, 82, 70, 62, 62);
    drawText(`${meta.fullName}  /  ${s.canvasHeaderSub}`, 160, 110, isEn ? 21 : 24, "800", type.ink);
  } else {
    KEYS.forEach((k, idx) => {
      drawRoundedRect(ctx, 84 + idx * 30, 80, 22, 22, 6, types[k].bar);
    });
    drawText(`${meta.fullName}  /  ${s.canvasHeaderSub}`, 216, 99, isEn ? 21 : 24, "800", type.ink);
  }

  ctx.save();
  ctx.font = `900 280px ${serif}`;
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillText(focus, 760, full ? 446 : 460);
  ctx.restore();

  const rawName = state.isSharedView ? state.sharedName.trim() : state.name.trim();
  const subtitle = state.shareName && rawName
    ? s.canvasSubtitleNamed(rawName, top)
    : top.length > 1
      ? s.canvasSubtitleTie(top)
      : s.canvasSubtitleDefault;

  drawText(subtitle, 84, 172, 28, "700", type.ink);
  drawText(`${focus}  ${type.name} (${type.colorName})`, 84, 248, isEn ? 48 : (full ? 58 : 64), "900", type.ink, serif);
  drawText(type.title, 84, 326, isEn ? 48 : (full ? 54 : 58), "800", "#1A2422", serif);
  const blendShort = blend.name.includes("|") ? blend.name.split("|")[1].trim() : (blend.name.split("｜")[1] || blend.name);
  drawText(`${type.traits.join(" · ")}  |  ${blendShort}`, 84, 404, isEn ? 22 : 26, "700", type.ink);

  let y = 44 + heroH + 50;
  drawText(s.canvasDistTitle, 64, y, 32, "800", "#1A2422", serif);
  y += 28;

  KEYS.forEach((k, idx) => {
    const colX = 64 + (idx % 2) * 486;
    const rowY = y + Math.floor(idx / 2) * 62;
    drawText(`${k} ${types[k].name}`, colX, rowY + 30, isEn ? 20 : 24, "700", "#1A2422");
    const barX = isEn ? colX + 186 : colX + 148;
    const barW = isEn ? 194 : 224;
    drawRoundedRect(ctx, barX, rowY + 10, barW, 22, 11, "#E5E0D4");
    if (scores[k] > 0) {
      drawRoundedRect(ctx, barX, rowY + 10, Math.max(18, (barW * scores[k]) / QUESTIONS.length), 22, 11, types[k].bar);
    }
    drawText(`${Math.round((scores[k] / QUESTIONS.length) * 100)}%`, colX + 394, rowY + 30, isEn ? 22 : 24, "800", "#2E3D39");
  });

  y += 156;
  drawText(s.canvasGuideTitle(stage.name), 64, y, isEn ? 32 : 36, "800", "#155546", serif);
  y += 42;

  if (full) {
    const itemSize = isEn ? 22 : 25;
    const itemLine = isEn ? 30 : 35;
    const cols = [
      { x: 64, head: s.doTitle, data: ad.do, color: "#155546", pill: "#E3F3EB" },
      { x: 560, head: s.avoidTitle, data: ad.dont, color: "#B54132", pill: "#FBE6E1" }
    ];
    cols.forEach((c) => {
      drawText(c.head, c.x, y, isEn ? 26 : 30, "800", c.color);
      let cy = y + 46;
      c.data.forEach((txt, idx) => {
        drawRoundedRect(ctx, c.x, cy - 22, 36, 28, 8, c.pill);
        drawText(String(idx + 1).padStart(2, "0"), c.x + 6, cy, 19, "800", c.color);
        cy = drawWrapped(txt, c.x + 48, cy, 415, itemSize, itemLine, "500", "#2E3D39") + 15;
      });
    });
  } else {
    y = drawWrapped(type.desc, 64, y, 952, isEn ? 23 : 26, isEn ? 32 : 37, "500", "#2E3D39") + 14;
    drawRoundedRect(ctx, 64, y - 6, 952, 108, 20, "#FFFFFF");
    drawText(s.canvasTryToday, 92, y + 30, 22, "800", "#155546");
    drawWrapped(ad.do[0], 92, y + 66, 896, isEn ? 23 : 25, 32, "600", "#1A2422");
    y += 124;
    drawRoundedRect(ctx, 64, y - 6, 952, 108, 20, "#FFFFFF");
    drawText(s.canvasWatchOut, 92, y + 30, 22, "800", "#B54132");
    drawWrapped(ad.dont[0], 92, y + 66, 896, isEn ? 23 : 25, 32, "600", "#1A2422");
  }

  ctx.strokeStyle = "#DCD6C8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, H - 140);
  ctx.lineTo(W - 64, H - 140);
  ctx.stroke();

  drawText(meta.copyrightLine, 64, H - 104, isEn ? 19 : 21, "700", "#2E3D39");
  drawText(`${s.canvasDisclaimerPrefix}${meta.shortDisclaimer}`, 64, H - 74, isEn ? 18 : 19, "500", "#4F615B");

  const barH = 56;
  ctx.fillStyle = "#155546";
  ctx.fillRect(0, H - barH, W, barH);
  const urlLabel = `${s.canvasUrlPrefix}${getSiteBaseUrl()}`;
  ctx.save();
  ctx.font = `700 ${isEn ? 21 : 23}px ${font}`;
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(urlLabel, W / 2, H - barH / 2);
  ctx.restore();

  return new Promise((resolve, reject) => {
    cv.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Unable to render"))), "image/png");
  });
}

async function saveImage(full) {
  const s = ui();
  try {
    const blob = await renderCardBlob(full);
    downloadBlob(blob, full ? s.fullFilename : s.cardFilename);
    toast(full ? s.toastFullDownloaded : s.toastCardDownloaded);
  } catch {
    toast(s.toastImgFail);
  }
}

async function copyQuietly(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 靜默略過
  }
  return false;
}

function buildShareSummary() {
  const s = ui();
  const { stages } = localizedData();
  const { focus, type, blend } = getResult();
  const stage = stages[state.stage || "work"];
  const rawName = state.isSharedView ? state.sharedName.trim() : state.name.trim();
  const prefix = state.shareName && rawName ? s.shareSummaryPrefixNamed(rawName) : s.shareSummaryPrefixDefault;
  return s.shareSummary(prefix, focus, type.name, type.title, blend.name, stage.name, buildShareResultUrl());
}

async function shareToFacebook() {
  const s = ui();
  const shareUrl = buildShareResultUrl();
  const summary = buildShareSummary();
  const fbUrl =
    "https://www.facebook.com/sharer/sharer.php?u=" +
    encodeURIComponent(shareUrl) +
    "&quote=" +
    encodeURIComponent(summary);
  window.open(fbUrl, "_blank", "noopener,noreferrer");
  const copied = await copyQuietly(summary);
  toast(copied ? s.toastFbCopied : s.toastFbOpened);
}

async function shareToInstagram() {
  const s = ui();
  const { meta } = localizedData();
  try {
    const blob = await renderCardBlob(false);
    const file = new File([blob], s.cardFilename, { type: "image/png" });
    const summary = buildShareSummary();
    const copied = await copyQuietly(summary);

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: `${meta.fullName} | IG Card`,
        text: summary
      });
      return;
    }

    downloadBlob(blob, s.cardFilename);
    toast(copied ? s.toastIgCopied : s.toastIgOnly);
  } catch (e) {
    if (e && e.name !== "AbortError") {
      toast(s.toastIgFail);
    }
  }
}

async function shareNative() {
  const s = ui();
  const { meta } = localizedData();
  try {
    const shareUrl = buildShareResultUrl();
    const summary = buildShareSummary();
    if (navigator.share) {
      const blob = await renderCardBlob(false);
      const file = new File([blob], s.cardFilename, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${meta.fullName} | DISC Card`,
          text: summary
        });
      } else {
        await navigator.share({
          title: meta.fullName,
          text: summary,
          url: shareUrl
        });
      }
      return;
    }
    await copyToClipboard(summary, s.toastSysFallback);
  } catch (e) {
    if (e && e.name !== "AbortError") {
      await copyToClipboard(buildShareSummary(), s.toastSysFail);
    }
  }
}

/* =========================================================
   Tabbed Legal / About / Copyright / Disclaimer Dialog
   ========================================================= */
const infoDialog = document.querySelector("#infoDialog");
const dialogTitle = document.querySelector("#dialogTitle");
const dialogBody = document.querySelector("#dialogBody");

function renderLegalTab(tabKey) {
  const s = ui();
  const { legal } = localizedData();
  const validTab = legal[tabKey] ? tabKey : "about";
  state.currentLegalTab = validTab;
  const sec = legal[validTab];
  dialogTitle.textContent = sec.title;

  document.querySelectorAll("[data-legal-tab]").forEach((btn) => {
    const active = btn.dataset.legalTab === validTab;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  if (validTab === "about") {
    const email = SITE_META.contactEmail;
    dialogBody.innerHTML =
      sec.paragraphs.map((p) => `<p>${p}</p>`).join("") +
      `<div class="dialog-contact-box">
        <div>
          <strong>${s.contactHeading}</strong>
          <span>${s.contactPrompt}</span>
        </div>
        <a class="dialog-mail-link" href="mailto:${email}?subject=${encodeURIComponent(s.contactSubject)}">${email}</a>
      </div>` +
      `<p><a class="dialog-privacy-link" href="${privacyHref()}">${s.readFullPrivacy}</a></p>`;
  } else {
    const ownerHtml = sec.owner ? `<div class="legal-owner-banner">${sec.owner}</div>` : "";
    const itemsHtml = sec.items
      .map(
        (item) => `
        <div class="legal-block">
          <h3>${item.heading}</h3>
          <p>${item.body}</p>
        </div>`
      )
      .join("");
    dialogBody.innerHTML = ownerHtml + itemsHtml;
  }
  dialogBody.scrollTop = 0;
}

function openLegalDialog(tabKey = "about") {
  renderLegalTab(tabKey);
  if (!infoDialog.open) {
    infoDialog.showModal();
  }
}

function bindLegalTriggers(root = document) {
  root.querySelectorAll("[data-open-legal]").forEach((btn) => {
    btn.onclick = () => openLegalDialog(btn.dataset.openLegal);
  });
}

document.querySelectorAll("[data-legal-tab]").forEach((btn) => {
  btn.onclick = () => renderLegalTab(btn.dataset.legalTab);
});

document.querySelector("#closeDialogX").onclick = () => infoDialog.close();
document.querySelector("#closeDialogBtn").onclick = () => infoDialog.close();
infoDialog.addEventListener("click", (e) => {
  if (e.target === infoDialog) infoDialog.close();
});

// 頁首語言切換
document.querySelectorAll("#langSwitch [data-lang]").forEach((btn) => {
  btn.onclick = () => setLang(btn.dataset.lang);
});

// 頁首品牌點擊回首頁
document.querySelector("#brandHome").onclick = (e) => {
  e.preventDefault();
  renderHome();
  scrollTop();
};

// 頁尾常駐「清除本機暫存紀錄」按鈕
let clearLocalArmed = false;
let clearLocalTimer = null;
const clearLocalBtn = document.querySelector("#clearLocalDataBtn");
if (clearLocalBtn) {
  clearLocalBtn.onclick = () => {
    const s = ui();
    if (!hasAnyLocalData()) {
      clearSessionStorage();
      toast(s.toastNoData);
      return;
    }
    if (!clearLocalArmed) {
      clearLocalArmed = true;
      clearLocalBtn.textContent = s.footerClearArmed;
      toast(s.toastClearArmed);
      clearTimeout(clearLocalTimer);
      clearLocalTimer = setTimeout(() => {
        clearLocalArmed = false;
        clearLocalBtn.textContent = ui().footerClear;
      }, 4000);
      return;
    }
    clearTimeout(clearLocalTimer);
    clearLocalArmed = false;
    clearLocalBtn.textContent = s.footerClear;
    resetAllLocalState();
    renderHome({ updateHash: false });
    setRouteHash("#home", { replace: true });
    scrollTop();
    toast(s.toastCleared);
  };
}

// 瀏覽器上一頁／下一頁 Hash 路由監聽
window.addEventListener("hashchange", () => handleRouteFromHash());
window.addEventListener("popstate", () => handleRouteFromHash());

// 鍵盤快捷作答
document.addEventListener("keydown", (e) => {
  if (state.page !== "quiz" || infoDialog.open) return;
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;

  const keyLower = e.key.toLowerCase();
  const idxMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
  if (keyLower in idxMap) {
    const visualIdx = idxMap[keyLower];
    const targetBtn = document.querySelector(`[data-visual-idx="${visualIdx}"]`);
    if (targetBtn) {
      e.preventDefault();
      selectQuizOption(targetBtn.dataset.option);
    }
  } else if (e.key === "Enter" || e.key === "ArrowRight") {
    if (state.answers[state.step]) {
      e.preventDefault();
      advanceQuiz();
    }
  } else if (e.key === "ArrowLeft") {
    if (state.step > 0) {
      e.preventDefault();
      state.step--;
      saveSession();
      renderQuiz();
      scrollTop();
    }
  }
});

// 初始化
state.lang = detectInitialLang();
bindLegalTriggers(document);
loadSession();
syncStaticChrome();
handleRouteFromHash();

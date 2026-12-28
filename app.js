/**
 * 人生四色湯 4color｜互動應用、Hash 路由與報告輸出引擎
 * Copyright © 2026 Tom Chen. All Rights Reserved.
 * 版權所有 開發者 Tom Chen
 */
"use strict";

const app = document.querySelector("#app");
const KEYS = ["D", "I", "S", "C"];
const OPTION_LABELS = ["A", "B", "C", "D"];
const STORAGE_KEY = "fourcolor_soup_session_v2";
const DEFAULT_DISPLAY_NAME = "探索者";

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
  page: "home",
  name: "",
  gender: "不透露",
  stage: null, // 不預設階段，避免未選就直接進測驗
  answers: [],
  step: 0,
  shareName: false,
  focusStyle: null,
  previewType: "D",
  autoAdvance: false,
  checkedActions: {},
  sharedScores: null, // 若從分享連結進入，保存四色分數
  sharedName: "",
  isSharedView: false
};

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
    // 若受限環境無法寫入 sessionStorage，靜默略過
  }
}

function loadSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved && typeof saved === "object") {
      if (typeof saved.name === "string") state.name = saved.name;
      if (typeof saved.gender === "string") state.gender = saved.gender;
      if (saved.stage && STAGES[saved.stage]) state.stage = saved.stage;
      if (Array.isArray(saved.answers)) state.answers = saved.answers.slice(0, QUESTIONS.length);
      if (typeof saved.step === "number") state.step = Math.max(0, Math.min(saved.step, QUESTIONS.length - 1));
      if (typeof saved.shareName === "boolean") state.shareName = saved.shareName;
      if (saved.focusStyle && TYPES[saved.focusStyle]) state.focusStyle = saved.focusStyle;
      if (typeof saved.autoAdvance === "boolean") state.autoAdvance = saved.autoAdvance;
      if (saved.checkedActions && typeof saved.checkedActions === "object") state.checkedActions = saved.checkedActions;
    }
  } catch {
    // 忽略解析異常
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
    state.gender !== "不透露" ||
    state.stage !== null ||
    state.answers.some(Boolean) ||
    Object.keys(state.checkedActions).length > 0
  );
}

function resetAllLocalState() {
  Object.assign(state, {
    name: "",
    gender: "不透露",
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
    return state.sharedName.trim() || DEFAULT_DISPLAY_NAME;
  }
  return state.name.trim() || DEFAULT_DISPLAY_NAME;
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
    // 靜默回退至正式站網址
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
    // 沙盒 iframe（如 about:srcdoc）不允許 pushState 時靜默略過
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
  return { scores, stage, focus, name };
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
        const localScores = hasLocalComplete
          ? Object.fromEntries(KEYS.map((k) => [k, state.answers.filter((a) => a === k).length]))
          : null;
        const matchesLocal =
          localScores && KEYS.every((k) => localScores[k] === parsed.scores[k]);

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
  const t = TYPES[key];
  return `
    <div class="type-preview" id="typePreviewBox" aria-live="polite">
      <div>
        <span class="type-preview-badge" style="background:${t.color};color:${t.ink}">${t.key}・${t.colorName}｜${t.flavor}</span>
        <div class="type-preview-title">${t.name}・${t.title}</div>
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

  const answeredCount = state.answers.filter(Boolean).length;
  const hasCompleted = answeredCount === QUESTIONS.length && Boolean(state.stage);
  const hasDraft = answeredCount > 0 && answeredCount < QUESTIONS.length && Boolean(state.stage);
  const displayName = esc(state.name.trim() || DEFAULT_DISPLAY_NAME);

  const draftBanner = hasCompleted
    ? `<div class="draft-banner">
        <div><strong>偵測到剛完成的探索報告</strong>${displayName}・可直接返回查看結果</div>
        <div class="draft-actions">
          <button type="button" class="btn-sm solid" id="resumeReportBtn">查看報告</button>
          <button type="button" class="btn-sm ghost" id="clearDraftBtn">清除</button>
        </div>
      </div>`
    : hasDraft
      ? `<div class="draft-banner">
          <div><strong>有尚未完成的測驗進度</strong>已完成 ${answeredCount} / ${QUESTIONS.length} 題</div>
          <div class="draft-actions">
            <button type="button" class="btn-sm solid" id="resumeQuizBtn">繼續作答</button>
            <button type="button" class="btn-sm ghost" id="clearDraftBtn">重來</button>
          </div>
        </div>`
      : "";

  const stageButtons = Object.values(STAGES)
    .map(
      (s) => `
      <button type="button" class="stage ${state.stage === s.key ? "selected" : ""}" data-stage="${s.key}" aria-pressed="${state.stage === s.key}">
        <span class="stage-ico">${STAGE_ICONS[s.key]}</span>
        <span class="stage-meta">
          <strong>${s.name}</strong>
          <small>${s.desc.split("、").slice(0, 2).join("・")}</small>
        </span>
      </button>`
    )
    .join("");

  const genderButtons = ["女性", "男性", "其他", "不透露"]
    .map(
      (g) => `
      <button type="button" class="chip ${state.gender === g ? "selected" : ""}" data-gender="${g}" aria-pressed="${state.gender === g}">
        ${g}
      </button>`
    )
    .join("");

  app.innerHTML = `
    <div class="wrap fade-in">
      <div class="hero">
        <section>
          <div class="eyebrow">人生四色湯 4color · DISC 生活行為探索</div>
          <h1 class="hero-title">每一碗人生的湯，<br>都有自己的<span class="accent">四色火候。</span></h1>
          <p class="intro">
            在校園、婚姻、職場與熟齡生活裡，我們各自帶著不同的行動節奏與相處慣性。透過 12 道日常情境，看見你的四色能量比例與雙色風味組合，找到更自在的溝通與行動方式。
          </p>

          <figure class="hero-visual">
            <picture>
              <source srcset="assets/hero-main.webp" type="image/webp">
              <img src="assets/hero-main.jpg" alt="四位分別代表熾紅主導型 D、暖金影響型 I、翠綠穩定型 S、靛藍謹慎型 C 的角色圍坐在一碗熱騰騰的四色湯旁" width="1024" height="682" fetchpriority="high" decoding="async">
            </picture>
          </figure>

          <div class="hero-art" role="group" aria-label="點選角色對應的四色特質">
            ${KEYS.map((k) => {
              const t = TYPES[k];
              const isAct = state.previewType === k;
              return `
                <button type="button" class="type-tile ${k} ${isAct ? "active" : ""}" data-preview-type="${k}" aria-pressed="${isAct}">
                  <div class="type-tile-top">
                    <strong>${k}</strong>
                    <span class="type-dot" aria-hidden="true"></span>
                  </div>
                  <div class="type-tile-meta">
                    <span class="type-tile-name">${t.name}</span>
                    <span class="type-tile-color">${t.colorName}・${t.title.slice(0, 2)}</span>
                  </div>
                </button>`;
            }).join("")}
          </div>

          ${renderTypePreviewHtml(state.previewType)}

          <div class="facts">
            <span>12 道生活情境題</span>
            <span>約 3 分鐘完成</span>
            <span>雙色風味＋四階段指南</span>
            <span>支援圖卡與列印／另存 PDF</span>
          </div>
        </section>

        <form class="panel" id="beginForm" novalidate>
          ${draftBanner}
          <h2>開始你的四色探索</h2>
          <p class="hint">名稱可留空直接開始；選擇目前最貼近你生活重心的人生階段，測驗後仍可自由切換全部四個階段。</p>

          <label class="field" for="nameInput">你的名稱 <span class="label-optional">選填，留空將以「探索者」呈現</span></label>
          <input class="input" id="nameInput" maxlength="24" placeholder="選填，例如：小湯、Alex" value="${esc(state.name)}" autocomplete="off">

          <div class="field">性別 <span class="label-optional">選填，完全不影響計分</span></div>
          <div class="gender-options" role="group" aria-label="性別選項">
            ${genderButtons}
          </div>

          <div class="field" id="stageFieldLabel">想優先探索的人生階段 <span class="label-required">（請擇一）</span></div>
          <div class="stage-grid" id="stageGrid" role="group" aria-labelledby="stageFieldLabel">
            ${stageButtons}
          </div>
          <div class="form-error" id="formError" role="alert" aria-live="assertive"></div>

          <button class="primary wide" type="submit">
            開始 12 題情境測驗
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M13 5l7 7-7 7"/></svg>
          </button>

          <p class="privacy">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span>${SITE_META.privacyLine} <a href="privacy.html">隱私權說明</a></span>
          </p>
        </form>
      </div>

      <section class="how" aria-label="測驗流程介紹">
        <article>
          <span class="how-num">STEP 01</span>
          <h3>直覺選答四色情境</h3>
          <p>沒有標準答案或好壞之分，依照日常最自然的反應作答，呈現真實的四色能量雷達圖。</p>
        </article>
        <article>
          <span class="how-num">STEP 02</span>
          <h3>解讀雙色風味與相處秘訣</h3>
          <p>不只看單一類型，更提供主次組合解讀、充電來源、壓力警訊，以及「與你相處的 3 個秘訣」。</p>
        </article>
        <article>
          <span class="how-num">STEP 03</span>
          <h3>挑出本週微行動並分享</h3>
          <p>在 10 個建議中勾選本週想練習的行動，一鍵複製專屬結果連結或下載 1080×1350 高解析圖卡。</p>
        </article>
      </section>
    </div>
  `;

  // Bind 4-color interactive preview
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

  // Draft banner handlers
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
      state.step = firstEmpty === -1 ? Math.min(state.answers.length, QUESTIONS.length - 1) : firstEmpty;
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
      toast("已清除本機暫存紀錄");
    };
  }

  // Form bindings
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
      formError.textContent = "請先選擇一個想優先探索的人生階段，再開始測驗。";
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

  const i = state.step;
  if (updateHash) setRouteHash(`#quiz/${i + 1}`);

  const q = QUESTIONS[i];
  const selected = state.answers[i];
  const stage = STAGES[state.stage];
  const pct = Math.round(((i + 1) / QUESTIONS.length) * 100);

  const optionHtml = ORDERS[i]
    .map((origIdx, visualIdx) => {
      const opt = q.options[origIdx];
      const isSelected = selected === opt.key;
      return `
        <button type="button" class="answer ${isSelected ? "selected" : ""}" data-option="${opt.key}" data-visual-idx="${visualIdx}" aria-pressed="${isSelected}">
          <span class="answer-key">${OPTION_LABELS[visualIdx]}</span>
          <span>${opt.text}</span>
          <span class="answer-check" aria-hidden="true">已選 ✓</span>
        </button>`;
    })
    .join("");

  const dotsHtml = QUESTIONS.map((_, idx) => {
    const isCurrent = idx === i;
    const isDone = Boolean(state.answers[idx]);
    const canJump = isDone || idx === state.answers.filter(Boolean).length;
    return `<button type="button" class="q-dot ${isCurrent ? "current" : isDone ? "done" : ""}" data-jump="${idx}" ${canJump ? "" : "disabled"} aria-label="前往第 ${idx + 1} 題"></button>`;
  }).join("");

  app.innerHTML = `
    <div class="wrap quiz fade-in">
      <div class="quiz-top">
        <span class="quiz-stage-pill">${STAGE_ICONS[stage.key]} ${stage.name}探索</span>
        <span class="quiz-counter">第 ${i + 1} / ${QUESTIONS.length} 題（${pct}%）</span>
      </div>

      <div class="progress" role="progressbar" aria-label="作答進度" aria-valuenow="${i + 1}" aria-valuemin="1" aria-valuemax="${QUESTIONS.length}">
        <i style="width:${pct}%"></i>
      </div>

      <section class="panel question">
        <div class="q-meta">
          <span class="q-scene">情境 ${String(i + 1).padStart(2, "0")}・${q.scene}</span>
          <span class="q-kbd-hint">鍵盤快捷鍵：1–4 選答，Enter 下一題</span>
        </div>
        <h2>${q.title}</h2>
        <p class="qnote">請憑直覺選出最符合你平常反應的一項，不需要過度思考。</p>

        <div class="answer-grid" role="group" aria-label="情境選項">
          ${optionHtml}
        </div>
      </section>

      <div class="quiz-nav">
        <button type="button" class="quiet" id="backBtn">${i === 0 ? "返回首頁設定" : "← 上一題"}</button>
        <div class="quiz-nav-right">
          <label class="auto-next-toggle">
            <input type="checkbox" id="autoNextToggle" ${state.autoAdvance ? "checked" : ""}>
            選答後自動下一題
          </label>
          <button type="button" class="primary" id="nextBtn" ${!selected ? "disabled" : ""}>
            ${i === QUESTIONS.length - 1 ? "查看四色報告" : "下一題 →"}
          </button>
        </div>
      </div>

      <div class="quiz-dots" aria-label="題目快速導覽">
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
    blend = BLEND_PROFILES.BALANCED;
  } else if (scores[focus] >= 8 || scores[second] === 0) {
    blend = BLEND_PROFILES.PURE;
  } else {
    blend = BLEND_PROFILES[focus + second] || BLEND_PROFILES.BALANCED;
  }

  return {
    scores,
    max,
    top,
    focus,
    type: TYPES[focus],
    second,
    secondType: TYPES[second],
    blend
  };
}

function adviceData(k, stageKey) {
  return {
    do: [...SCENARIO[stageKey][k][0], ...TYPES[k].do],
    dont: [...SCENARIO[stageKey][k][1], ...TYPES[k].dont]
  };
}

function buildRadarSvg(scores) {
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
    <svg width="148" height="148" viewBox="0 0 148 148" role="img" aria-label="DISC 四色能量雷達圖">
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

  const res = getResult();
  const { scores, top, focus, type, second, secondType, blend } = res;
  const stage = STAGES[state.stage];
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
          <strong>你正在查看朋友分享的四色探索結果</strong>
          想認識自己的 DISC 四色風味與專屬生活指南嗎？只要 3 分鐘就能免費測驗。
        </div>
        <div class="draft-actions">
          <button type="button" class="btn-sm solid" id="startMyOwnBtn">立即換我測驗</button>
        </div>
      </div>`
    : "";

  app.innerHTML = `
    <div class="wrap report fade-in">
      ${sharedBannerHtml}
      <div class="report-top">
        <div class="report-top-title">
          <span>${SITE_META.fullName}</span>
          <span>·</span>
          <span>專屬 DISC 生活報告</span>
        </div>
        <div class="report-top-actions">
          <button type="button" class="quiet" id="printReportBtn">列印／另存 PDF</button>
          <button type="button" class="quiet" id="retakeBtn">${state.isSharedView ? "我也要測驗" : "重新測驗"}</button>
        </div>
      </div>

      <div class="report-head">
        <section class="person-card" style="--theme-bg:${type.color};--theme-ink:${type.ink}" data-letter="${focus}">
          <div>
            <div class="result-kicker">
              ${safeName}${!state.isSharedView && state.gender !== "不透露" ? " · " + esc(state.gender) : ""}・${top.length > 1 ? "並列最高：" + top.join(" / ") : "主要傾向 " + focus} ${type.name}（${type.colorName}）
            </div>
            <h1>${type.title}</h1>
            <span class="flavor-tag">${type.flavor}</span>
            <p class="summary">${type.desc}</p>
          </div>
          <div class="traits">
            ${type.traits.map((t) => `<span>${t}</span>`).join("")}
          </div>
        </section>

        <section class="panel score-card">
          <div>
            <div class="score-header">
              <h2>你的四色分布</h2>
              <span>共 ${QUESTIONS.length} 題選答比例</span>
            </div>
            <div class="score-visual-wrap">
              <div class="radar-box">${buildRadarSvg(scores)}</div>
              <div class="score-bars">
                ${KEYS.map((k) => {
                  const pct = Math.round((scores[k] / QUESTIONS.length) * 100);
                  return `
                    <div class="score-row">
                      <span class="letter ${k}">${k}</span>
                      <span>${TYPES[k].name}</span>
                      <span class="bar" aria-label="${TYPES[k].name} ${scores[k]} 題"><i style="--color:${TYPES[k].bar};width:${(scores[k] / QUESTIONS.length) * 100}%"></i></span>
                      <span class="pct">${pct}%</span>
                    </div>`;
                }).join("")}
              </div>
            </div>
          </div>

          <div>
            <p class="score-note">
              ${top.length > 1
                ? "最高分出現並列，點選下方按鈕即可切換不同主要傾向的完整指南。"
                : `次高面向為 <strong>${second} ${secondType.name}</strong>（${scores[second]} 題）。`}
              百分比採四捨五入顯示，總和可能略有 1% 誤差。
            </p>
            ${top.length > 1
              ? `<div class="tie-switcher" role="group" aria-label="切換並列最高傾向">
                  ${top.map((k) => `<button type="button" data-focus="${k}" class="${focus === k ? "main" : ""}" aria-pressed="${focus === k}">${k} ${TYPES[k].name}</button>`).join("")}
                </div>`
              : ""}
          </div>
        </section>
      </div>

      <section class="insight-strip" aria-label="雙色配方與相處深度解析">
        <article class="insight-card">
          <div class="insight-kicker">專屬四色配方</div>
          <h3>${blend.name}</h3>
          <p>${blend.summary}</p>
          <div class="signal-grid">
            <div class="signal-box">
              <strong>能量充電來源</strong>
              <span>${type.energyBoost}</span>
            </div>
            <div class="signal-box warn">
              <strong>壓力警訊提醒</strong>
              <span>${type.stressSignal}</span>
            </div>
          </div>
        </article>

        <article class="insight-card">
          <div class="insight-kicker">給伴侶、家人與夥伴看</div>
          <h3>與你相處的 3 個小秘訣</h3>
          <p>把這三點分享給常合作或共同生活的人，能減少誤會、讓互動更順暢：</p>
          <ul class="with-me-list">
            ${type.withMeTips.map((tip) => `<li>${tip}</li>`).join("")}
          </ul>
        </article>
      </section>

      <section class="report-section">
        <div class="sect-head">
          <div>
            <h2>將你的特質帶進每一天</h2>
            <p>自由切換四種人生情境，並勾選 1–3 項本週最想嘗試的微行動。</p>
          </div>
          <span class="practice-counter" id="practiceCounter">已挑選 ${checkedCount} / ${ad.do.length} 項本週練習</span>
        </div>

        <div class="tabs" role="tablist" aria-label="切換人生情境">
          ${Object.values(STAGES)
            .map(
              (s) => `
              <button type="button" role="tab" class="tab ${state.stage === s.key ? "selected" : ""}" data-report-stage="${s.key}" aria-selected="${state.stage === s.key}">
                ${STAGE_ICONS[s.key]} ${s.name}
              </button>`
            )
            .join("")}
        </div>

        <div class="advice-intro">
          <strong>${stage.name} · ${type.name}（${type.colorName}）的生活指南</strong>
          聚焦面向：${stage.desc}。不需要一次做到十件，先從最能立刻開始的一件微行動練習即可。
        </div>

        <div class="advice-grid">
          <article class="advice">
            <div class="advice-head">
              <h3><span class="advice-badge">✓</span> 10 個值得做的事</h3>
            </div>
            <p class="advice-sub">可點擊勾選作為本週練習清單（匯出文字報告時會一併標記）</p>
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
              <h3><span class="advice-badge">!</span> 10 個建議避免的事</h3>
            </div>
            <p class="advice-sub">在忙碌、焦慮或壓力升高時，容易不自覺踩進的盲點</p>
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
              <small>${SITE_META.fullName}</small>
              <b class="share-letter">${focus}</b>
              <strong class="share-title">${type.title}</strong>
            </div>
            <div>
              <span>${stage.name}｜生活指南</span>
              <small class="share-traits">${type.traits.join(" · ")}</small>
            </div>
          </div>
          <div class="share-url-bar">${getSiteBaseUrl().replace(/^https?:\/\//, "").replace(/\/$/, "")}</div>
        </div>

        <div>
          <h2>分享你的四色報告</h2>
          <p>一鍵分享到 FB、IG，或透過手機系統分享傳給 LINE、Threads 等好友；圖卡與連結皆已附上網站網址。</p>
          ${hasCustomName
            ? `<label class="checklabel">
                <input type="checkbox" id="shareNameToggle" ${state.shareName ? "checked" : ""}>
                分享連結、圖卡與文字時顯示名稱（${safeName}）
              </label>`
            : ""}
          <div class="share-primary-grid" role="group" aria-label="快速分享方式">
            <button type="button" class="share-btn share-btn-fb" id="shareFbBtn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.6v3h2.6V21h3.3z"/></svg>
              <span>FB 分享</span>
            </button>
            <button type="button" class="share-btn share-btn-ig" id="shareIgBtn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
              <span>IG 分享</span>
            </button>
            <button type="button" class="share-btn share-btn-sys" id="shareNativeBtn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4"/><path d="M15.4 6.5l-6.8 4"/></svg>
              <span>其他分享（系統分享）</span>
            </button>
          </div>
          <details class="share-more">
            <summary>更多保存選項（複製連結、下載完整海報或文字檔）</summary>
            <div class="share-actions">
              <button type="button" id="copyLinkBtn">複製結果連結</button>
              <button type="button" id="saveCardBtn">下載結果卡（1080×1350）</button>
              <button type="button" id="saveFullBtn">下載完整海報圖（1080px 寬）</button>
              <button type="button" id="copyReportBtn">複製文字報告</button>
              <button type="button" id="saveTextBtn">下載 .txt 報告</button>
            </div>
          </details>
          <p class="score-note">
            圖卡與文字報告均附有「${SITE_META.fullName}」網址、署名與版權標示，歡迎個人非商業分享。
          </p>
        </div>
      </section>

      <aside class="report-disclaimer" aria-label="報告免責聲明與版權說明">
        <strong>免責聲明與安全提醒：</strong>
        本報告由「${SITE_META.fullName}」依據自編 12 題情境選答自動產生，僅供自我覺察與日常溝通參考，並非標準化 DISC 心理計量測驗、臨床心理評估或醫療診斷，請勿作為招募、升學、婚姻或重大決策之唯一依據。若您正面臨嚴重情緒困擾、家庭暴力或任何安全威脅，請優先尋求可信任人士及專業機構協助（台灣 1925 安心專線／113 保護專線）。
        <br>
        <strong>版權宣告：</strong>${SITE_META.copyrightLine}
        <button type="button" class="inline-legal-btn" data-open-legal="copyright">查看完整版權宣告</button> ·
        <button type="button" class="inline-legal-btn" data-open-legal="disclaimer">查看完整免責聲明</button> ·
        <a class="inline-legal-btn" href="privacy.html">隱私權政策</a>
      </aside>

      <div class="report-bottom">
        ${!state.isSharedView ? `<button type="button" class="quiet" id="reviewLastBtn">← 返回調整作答</button>` : ""}
        <button type="button" class="quiet" id="newPersonBtn">${state.isSharedView ? "開始我的 3 分鐘測驗" : "為另一位朋友測驗"}</button>
      </div>
    </div>
  `;

  // Shared view CTA
  const startMyOwnBtn = document.querySelector("#startMyOwnBtn");
  if (startMyOwnBtn) {
    startMyOwnBtn.onclick = () => {
      state.isSharedView = false;
      state.sharedScores = null;
      renderHome();
      scrollTop();
    };
  }

  // Bind stage tabs (replaceHash so address bar stays in sync without polluting history stack)
  document.querySelectorAll("[data-report-stage]").forEach((btn) => {
    btn.onclick = () => {
      state.stage = btn.dataset.reportStage;
      if (!state.isSharedView) saveSession();
      renderReport(true, { updateHash: true, replaceHash: true });
      const activeTab = document.querySelector(`[data-report-stage="${state.stage}"]`);
      if (activeTab) activeTab.focus({ preventScroll: true });
    };
  });

  // Bind tie-breaker switcher
  document.querySelectorAll("[data-focus]").forEach((btn) => {
    btn.onclick = () => {
      state.focusStyle = btn.dataset.focus;
      if (!state.isSharedView) saveSession();
      renderReport(true, { updateHash: true, replaceHash: true });
      const activeFocus = document.querySelector(`[data-focus="${state.focusStyle}"]`);
      if (activeFocus) activeFocus.focus({ preventScroll: true });
    };
  });

  // Bind interactive weekly practice checklist
  document.querySelectorAll("[data-action-idx]").forEach((cb) => {
    cb.onchange = () => {
      const idx = Number(cb.dataset.actionIdx);
      const key = actionKey(focus, state.stage, idx);
      if (cb.checked) state.checkedActions[key] = true;
      else delete state.checkedActions[key];
      cb.closest(".advice-check-item").classList.toggle("checked", cb.checked);
      const counter = document.querySelector("#practiceCounter");
      if (counter) {
        counter.textContent = `已挑選 ${getCheckedCount(focus, state.stage, ad.do.length)} / ${ad.do.length} 項本週練習`;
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
      retakeBtn.textContent = "再點一次確認重測";
      toast("再點一次「確認重測」將清除本次作答紀錄");
      clearTimeout(retakeTimer);
      retakeTimer = setTimeout(() => {
        retakeArmed = false;
        retakeBtn.textContent = "重新測驗";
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
      newPersonBtn.textContent = "再點一次清除資料並換人";
      toast("再點一次將清除目前姓名與測驗資料");
      clearTimeout(newPersonTimer);
      newPersonTimer = setTimeout(() => {
        newPersonArmed = false;
        newPersonBtn.textContent = "為另一位朋友測驗";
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
      state.step = QUESTIONS.length - 1;
      renderQuiz();
      scrollTop();
    };
  }

  document.querySelector("#shareFbBtn").onclick = shareToFacebook;
  document.querySelector("#shareIgBtn").onclick = shareToInstagram;
  document.querySelector("#shareNativeBtn").onclick = shareNative;

  document.querySelector("#copyLinkBtn").onclick = () => copyToClipboard(buildShareResultUrl(), "已複製專屬結果連結，貼上即可直接查看此報告");
  document.querySelector("#copyReportBtn").onclick = () => copyToClipboard(buildReportText(), "已複製完整文字報告（含網站連結）");

  document.querySelector("#saveTextBtn").onclick = () => {
    downloadBlob(
      new Blob([buildReportText()], { type: "text/plain;charset=utf-8" }),
      "人生四色湯-4color-DISC生活報告.txt"
    );
    toast("已下載文字報告");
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
    toast(ok ? successMsg : "無法自動複製，請改用下載 .txt 報告");
  }
}

/* =========================================================
   Export Engines (Plain Text & High-Res Canvas PNG)
   ========================================================= */
function buildReportText() {
  const { scores, top, focus, type, blend } = getResult();
  const ad = adviceData(focus, state.stage || "work");
  const stage = STAGES[state.stage || "work"];
  const siteUrl = getSiteBaseUrl();
  const resultUrl = buildShareResultUrl();
  const rawName = state.isSharedView ? state.sharedName.trim() : state.name.trim();

  const lines = [
    `${SITE_META.fullName}｜${SITE_META.tagline}`,
    "========================================",
    state.shareName && rawName ? `${rawName} 的專屬探索報告` : "我的四色行為探索報告",
    `主要傾向：${top.length > 1 ? "並列 " + top.join(" / ") + "（目前閱讀）" : ""}${focus} ${type.name}（${type.colorName}）・${type.title}`,
    `專屬配方：${blend.name}`,
    `四色分布：${KEYS.map((k) => `${k} ${Math.round((scores[k] / QUESTIONS.length) * 100)}%`).join("｜")}`,
    "",
    type.desc,
    "",
    "【與我相處的 3 個小秘訣】",
    ...type.withMeTips.map((tip, i) => `${i + 1}. ${tip}`),
    "",
    `【${stage.name}：10 個值得做的事】`,
    ...ad.do.map((x, i) => {
      const checked = state.checkedActions[actionKey(focus, stage.key, i)] ? "[✓ 本週練習] " : "";
      return `${i + 1}. ${checked}${x}`;
    }),
    "",
    `【${stage.name}：10 個建議避免的事】`,
    ...ad.dont.map((x, i) => `${i + 1}. ${x}`),
    "",
    "----------------------------------------",
    `查看此結果報告：${resultUrl}`,
    `換你來測測看（3 分鐘）：${siteUrl}`,
    `免責聲明：${SITE_META.shortDisclaimer}不應作為醫療、招募、升學或婚姻等重大決策之唯一依據。`,
    SITE_META.copyrightLine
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

function measureWrappedHeight(ctx, text, maxWidth, size, lineHeight, weight, font) {
  ctx.font = `${weight} ${size}px ${font}`;
  let row = "";
  let lines = 0;
  for (const ch of text) {
    if (ctx.measureText(row + ch).width > maxWidth && row) {
      lines++;
      row = ch;
    } else {
      row += ch;
    }
  }
  if (row) lines++;
  return lines * lineHeight;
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
  const { scores, top, focus, type, blend } = getResult();
  const stageKey = state.stage || "work";
  const ad = adviceData(focus, stageKey);
  const stage = STAGES[stageKey];
  const font = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  const serif = '"Noto Serif TC","Songti TC",Georgia,serif';
  const brandImg = await loadBrandLogo();

  const cv = document.createElement("canvas");
  const W = 1080;
  const measureCtx = cv.getContext("2d");

  let H = 1350;
  if (full) {
    let doHeight = 0;
    ad.do.forEach((t) => {
      doHeight += measureWrappedHeight(measureCtx, t, 415, 25, 35, "500", font) + 16;
    });
    let dontHeight = 0;
    ad.dont.forEach((t) => {
      dontHeight += measureWrappedHeight(measureCtx, t, 415, 25, 35, "500", font) + 16;
    });
    H = Math.max(2200, 960 + Math.max(doHeight, dontHeight) + 230);
  }

  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d");

  function drawText(t, x, y, size = 30, weight = "600", color = "#1A2422", family = font) {
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.fillText(t, x, y);
  }

  function drawWrapped(t, x, y, maxW, size = 28, lineH = 40, weight = "500", color = "#2E3D39") {
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillStyle = color;
    let row = "";
    for (const ch of t) {
      if (ctx.measureText(row + ch).width > maxW && row) {
        ctx.fillText(row, x, y);
        y += lineH;
        row = ch;
      } else {
        row += ch;
      }
    }
    if (row) {
      ctx.fillText(row, x, y);
      y += lineH;
    }
    return y;
  }

  ctx.fillStyle = "#F8F6F0";
  ctx.fillRect(0, 0, W, H);

  const heroH = full ? 450 : 468;
  drawRoundedRect(ctx, 48, 44, W - 96, heroH, 34, type.color);

  if (brandImg) {
    ctx.drawImage(brandImg, 82, 70, 62, 62);
    drawText(`${SITE_META.fullName}  /  LIFE IN FOUR COLORS`, 160, 110, 24, "800", type.ink);
  } else {
    KEYS.forEach((k, idx) => {
      drawRoundedRect(ctx, 84 + idx * 30, 80, 22, 22, 6, TYPES[k].bar);
    });
    drawText(`${SITE_META.fullName}  /  LIFE IN FOUR COLORS`, 216, 99, 24, "800", type.ink);
  }

  ctx.save();
  ctx.font = `900 280px ${serif}`;
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillText(focus, 760, full ? 446 : 464);
  ctx.restore();

  const rawName = state.isSharedView ? state.sharedName.trim() : state.name.trim();
  const subtitle = state.shareName && rawName
    ? `${rawName}・${top.length > 1 ? "並列 " + top.join(" / ") : "主要傾向"}`
    : top.length > 1
      ? `最高分並列 ${top.join(" / ")}`
      : "我的主要行為傾向";

  drawText(subtitle, 84, 172, 30, "700", type.ink);
  drawText(`${focus}  ${type.name}（${type.colorName}）`, 84, 250, full ? 58 : 64, "900", type.ink, serif);
  drawText(type.title, 84, full ? 322 : 336, full ? 54 : 58, "800", "#1A2422", serif);
  drawText(`${type.traits.join("  ·  ")}  ｜  ${blend.name.split("｜")[1] || blend.name}`, 84, full ? 394 : 414, 26, "700", type.ink);

  let y = 44 + heroH + 52;
  drawText("四色能量分布", 64, y, 32, "800", "#1A2422", serif);
  y += 28;

  KEYS.forEach((k, idx) => {
    const colX = 64 + (idx % 2) * 486;
    const rowY = y + Math.floor(idx / 2) * 62;
    drawText(`${k} ${TYPES[k].name}`, colX, rowY + 30, 24, "700", "#1A2422");
    drawRoundedRect(ctx, colX + 148, rowY + 10, 224, 22, 11, "#E5E0D4");
    if (scores[k] > 0) {
      drawRoundedRect(ctx, colX + 148, rowY + 10, Math.max(18, (224 * scores[k]) / QUESTIONS.length), 22, 11, TYPES[k].bar);
    }
    drawText(`${Math.round((scores[k] / QUESTIONS.length) * 100)}%`, colX + 388, rowY + 30, 24, "800", "#2E3D39");
  });

  y += 158;
  drawText(`${stage.name}｜生活指南`, 64, y, 36, "800", "#155546", serif);
  y += 44;

  if (full) {
    const cols = [
      { x: 64, head: "10 個值得做的事", data: ad.do, color: "#155546", pill: "#E3F3EB" },
      { x: 560, head: "10 個建議避免的事", data: ad.dont, color: "#B54132", pill: "#FBE6E1" }
    ];
    cols.forEach((c) => {
      drawText(c.head, c.x, y, 30, "800", c.color);
      let cy = y + 48;
      c.data.forEach((t, idx) => {
        drawRoundedRect(ctx, c.x, cy - 23, 36, 30, 8, c.pill);
        drawText(String(idx + 1).padStart(2, "0"), c.x + 6, cy, 20, "800", c.color);
        cy = drawWrapped(t, c.x + 48, cy, 415, 25, 35, "500", "#2E3D39") + 16;
      });
    });
  } else {
    y = drawWrapped(type.desc, 64, y, 952, 26, 37, "500", "#2E3D39") + 16;
    drawRoundedRect(ctx, 64, y - 8, 952, 108, 20, "#FFFFFF");
    drawText("今天可以試試看", 92, y + 30, 24, "800", "#155546");
    drawWrapped(ad.do[0], 92, y + 68, 896, 25, 34, "600", "#1A2422");
    y += 124;
    drawRoundedRect(ctx, 64, y - 8, 952, 108, 20, "#FFFFFF");
    drawText("提醒自己避開的盲點", 92, y + 30, 24, "800", "#B54132");
    drawWrapped(ad.dont[0], 92, y + 68, 896, 25, 34, "600", "#1A2422");
  }

  // Footer copyright & disclaimer above the bottom URL strip
  ctx.strokeStyle = "#DCD6C8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, H - 140);
  ctx.lineTo(W - 64, H - 140);
  ctx.stroke();

  drawText(SITE_META.copyrightLine, 64, H - 104, 21, "700", "#2E3D39");
  drawText(`免責聲明：${SITE_META.shortDisclaimer}`, 64, H - 74, 19, "500", "#4F615B");

  // Full-width bottom website URL bar
  const barH = 56;
  ctx.fillStyle = "#155546";
  ctx.fillRect(0, H - barH, W, barH);
  const urlLabel = `線上免費測驗：${getSiteBaseUrl()}`;
  ctx.save();
  ctx.font = `700 23px ${font}`;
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
  try {
    const blob = await renderCardBlob(full);
    downloadBlob(blob, full ? "人生四色湯-4color-完整報告-1080w.png" : "人生四色湯-4color-結果卡-1080x1350.png");
    toast(full ? "已下載完整海報圖（1080px 寬）" : "已下載 IG 結果卡（1080×1350）");
  } catch {
    toast("無法產生圖片，請改用「下載 .txt 報告」或「列印／另存 PDF」");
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
  const { focus, type, blend } = getResult();
  const stage = STAGES[state.stage || "work"];
  const rawName = state.isSharedView ? state.sharedName.trim() : state.name.trim();
  const prefix = state.shareName && rawName ? `${rawName} 的` : "我的";
  return `${prefix}「${SITE_META.fullName}」測驗結果是【${focus} ${type.name}・${type.title}】（${blend.name}｜${stage.name}指南）！3 分鐘測測你的四色火候：${buildShareResultUrl()}`;
}

async function shareToFacebook() {
  const shareUrl = buildShareResultUrl();
  const summary = buildShareSummary();
  const fbUrl =
    "https://www.facebook.com/sharer/sharer.php?u=" +
    encodeURIComponent(shareUrl) +
    "&quote=" +
    encodeURIComponent(summary);
  window.open(fbUrl, "_blank", "noopener,noreferrer");
  const copied = await copyQuietly(summary);
  toast(copied ? "已開啟 FB 分享視窗，並同步複製結果文案可直接貼上" : "已開啟 Facebook 分享視窗");
}

async function shareToInstagram() {
  try {
    const blob = await renderCardBlob(false);
    const file = new File([blob], "人生四色湯-4color-結果卡-1080x1350.png", { type: "image/png" });
    const summary = buildShareSummary();
    const copied = await copyQuietly(summary);

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: `${SITE_META.fullName}｜IG 結果卡`,
        text: summary
      });
      return;
    }

    downloadBlob(blob, "人生四色湯-4color-結果卡-1080x1350.png");
    toast(
      copied
        ? "已下載 IG 結果卡（1080×1350）並複製貼文文案，開啟 IG 即可發佈！"
        : "已下載 IG 結果卡（1080×1350），開啟 Instagram 即可上傳分享！"
    );
  } catch (e) {
    if (e && e.name !== "AbortError") {
      toast("IG 分享未完成，請改從「更多保存選項」下載結果卡");
    }
  }
}

async function shareNative() {
  try {
    const shareUrl = buildShareResultUrl();
    const summary = buildShareSummary();
    if (navigator.share) {
      const blob = await renderCardBlob(false);
      const file = new File([blob], "人生四色湯-4color-結果卡-1080x1350.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${SITE_META.fullName}｜DISC 結果卡`,
          text: summary
        });
      } else {
        await navigator.share({
          title: `${SITE_META.fullName}｜DISC 生活探索`,
          text: summary,
          url: shareUrl
        });
      }
      return;
    }
    await copyToClipboard(summary, "此瀏覽器不支援系統分享，已為您複製專屬結果連結與摘要");
  } catch (e) {
    if (e && e.name !== "AbortError") {
      await copyToClipboard(buildShareSummary(), "系統分享未完成，已改為複製專屬結果連結與摘要");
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
  const validTab = LEGAL_SECTIONS[tabKey] ? tabKey : "about";
  const sec = LEGAL_SECTIONS[validTab];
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
          <strong>聯絡站長（${SITE_META.developer}）</strong>
          <span>有任何建議、合作邀約或問題回報，歡迎來信：</span>
        </div>
        <a class="dialog-mail-link" href="mailto:${email}?subject=${encodeURIComponent("人生四色湯 4color 聯絡與建議")}">${email}</a>
      </div>` +
      `<p><a class="dialog-privacy-link" href="privacy.html">閱讀完整獨立《隱私權與資料處理說明》→</a></p>`;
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

// 頁首品牌點擊回首頁
document.querySelector("#brandHome").onclick = (e) => {
  e.preventDefault();
  renderHome();
  scrollTop();
};

// 頁尾常駐「清除本機暫存紀錄」按鈕（兩段確認，任何頁面皆可用）
let clearLocalArmed = false;
let clearLocalTimer = null;
const clearLocalBtn = document.querySelector("#clearLocalDataBtn");
if (clearLocalBtn) {
  clearLocalBtn.onclick = () => {
    if (!hasAnyLocalData()) {
      clearSessionStorage();
      toast("目前沒有任何本機暫存紀錄");
      return;
    }
    if (!clearLocalArmed) {
      clearLocalArmed = true;
      clearLocalBtn.textContent = "再點一次確認清除";
      toast("再點一次將清除所有本機暫存的姓名、作答與練習清單");
      clearTimeout(clearLocalTimer);
      clearLocalTimer = setTimeout(() => {
        clearLocalArmed = false;
        clearLocalBtn.textContent = "清除本機暫存紀錄";
      }, 4000);
      return;
    }
    clearTimeout(clearLocalTimer);
    clearLocalArmed = false;
    clearLocalBtn.textContent = "清除本機暫存紀錄";
    resetAllLocalState();
    renderHome({ updateHash: false });
    setRouteHash("#home", { replace: true });
    scrollTop();
    toast("已清除所有本機暫存紀錄");
  };
}

// 瀏覽器上一頁／下一頁 Hash 路由監聽
window.addEventListener("hashchange", () => handleRouteFromHash());
window.addEventListener("popstate", () => handleRouteFromHash());

// 鍵盤快捷作答（測驗頁生效）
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
bindLegalTriggers(document);
loadSession();
handleRouteFromHash();

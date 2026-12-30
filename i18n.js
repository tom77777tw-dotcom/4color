/**
 * 人生四色湯 4color｜雙語語系與完整英文內容模組（繁體中文 / English）
 * Copyright © 2026 Tom Chen. All Rights Reserved.
 * 版權所有 開發者 Tom Chen
 */
"use strict";

const GENDER_KEYS = ["female", "male", "other", "undisclosed"];

const UI_STRINGS = {
  zh: {
    htmlLang: "zh-Hant",
    docTitle: "人生四色湯 4color｜DISC 生活行為探索指南",
    brandName: "人生四色湯",
    brandCode: "4color",
    brandSub: "LIFE IN FOUR COLORS · DISC",
    brandHomeAria: "人生四色湯 4color 首頁",
    logoAlt: "人生四色湯 4color 標誌",
    navCopyright: "版權宣告",
    navDisclaimer: "免責聲明",
    navAbout: "關於",
    langGroupAria: "切換語言",
    footerTitle: "人生四色湯 4color｜DISC 生活行為探索指南",
    footerPrivacy: "作答與計分在本機完成；除非你主動分享，否則不會送出。",
    footerAbout: "關於測驗",
    footerPrivacyLink: "隱私權政策",
    footerClear: "清除本機暫存紀錄",
    footerClearArmed: "再點一次確認清除",
    footerDisclaimer: "免責聲明：本網站為自編自我探索工具，非標準化心理測驗或醫療／臨床診斷，不應作為重大決策之唯一依據。",
    dialogTabAbout: "關於測驗",
    dialogTabCopyright: "版權宣告",
    dialogTabDisclaimer: "免責聲明",
    dialogCloseAria: "關閉視窗",
    dialogOk: "了解了",
    dialogFootCopy: "© 2026 人生四色湯 4color · 版權所有 開發者 Tom Chen",
    contactHeading: "聯絡站長（Tom Chen）",
    contactPrompt: "有任何建議、合作邀約或問題回報，歡迎來信：",
    contactSubject: "人生四色湯 4color 聯絡與建議",
    readFullPrivacy: "閱讀完整獨立《隱私權與資料處理說明》→",

    // Home
    defaultDisplayName: "探索者",
    heroEyebrow: "人生四色湯 4color · DISC 生活行為探索",
    heroTitleLine1: "每一碗人生的湯，",
    heroTitleLine2Prefix: "都有自己的",
    heroTitleAccent: "四色火候。",
    heroIntro: "在校園、婚姻、職場與熟齡生活裡，我們各自帶著不同的行動節奏與相處慣性。透過 12 道日常情境，看見你的四色能量比例與雙色風味組合，找到更自在的溝通與行動方式。",
    heroAlt: "四位分別代表熾紅主導型 D、暖金影響型 I、翠綠穩定型 S、靛藍謹慎型 C 的角色圍坐在一碗熱騰騰的四色湯旁",
    heroDeckAria: "點選角色對應的四色特質",
    facts: ["12 道生活情境題", "約 3 分鐘完成", "雙色風味＋四階段指南", "支援圖卡與列印／另存 PDF"],
    draftDoneTitle: "偵測到剛完成的探索報告",
    draftDoneSub: (name) => `${name}・可直接返回查看結果`,
    draftResumeReport: "查看報告",
    draftClear: "清除",
    draftProgressTitle: "有尚未完成的測驗進度",
    draftProgressSub: (n, total) => `已完成 ${n} / ${total} 題`,
    draftResumeQuiz: "繼續作答",
    draftRestart: "重來",
    formTitle: "開始你的四色探索",
    formHint: "名稱可留空直接開始；選擇目前最貼近你生活重心的人生階段，測驗後仍可自由切換全部四個階段。",
    nameLabel: "你的名稱",
    nameOptional: "選填，留空將以「探索者」呈現",
    namePlaceholder: "選填，例如：小湯、Alex",
    genderLabel: "性別",
    genderOptional: "選填，完全不影響計分",
    genderGroupAria: "性別選項",
    genderOptions: { female: "女性", male: "男性", other: "其他", undisclosed: "不透露" },
    stageLabel: "想優先探索的人生階段",
    stageRequired: "（請擇一）",
    stageError: "請先選擇一個想優先探索的人生階段，再開始測驗。",
    startBtn: "開始 12 題情境測驗",
    privacyPolicyLink: "隱私權說明",
    howAria: "測驗流程介紹",
    howSteps: [
      { num: "STEP 01", title: "直覺選答四色情境", desc: "沒有標準答案或好壞之分，依照日常最自然的反應作答，呈現真實的四色能量雷達圖。" },
      { num: "STEP 02", title: "解讀雙色風味與相處秘訣", desc: "不只看單一類型，更提供主次組合解讀、充電來源、壓力警訊，以及「與你相處的 3 個秘訣」。" },
      { num: "STEP 03", title: "挑出本週微行動並分享", desc: "在 10 個建議中勾選本週想練習的行動，一鍵分享到 FB、IG 或透過系統分享給親友。" }
    ],

    // Quiz
    quizStageSuffix: (stageName) => `${stageName}探索`,
    quizCounter: (curr, total, pct) => `第 ${curr} / ${total} 題（${pct}%）`,
    quizProgressAria: "作答進度",
    quizSceneBadge: (num, scene) => `情境 ${num}・${scene}`,
    quizKbdHint: "鍵盤快捷鍵：1–4 選答，Enter 下一題",
    quizNote: "請憑直覺選出最符合你平常反應的一項，不需要過度思考。",
    quizOptionsAria: "情境選項",
    quizSelectedTag: "已選 ✓",
    quizBackHome: "返回首頁設定",
    quizPrev: "← 上一題",
    quizAutoNext: "選答後自動下一題",
    quizNext: "下一題 →",
    quizFinish: "查看四色報告",
    quizDotsAria: "題目快速導覽",
    quizJumpAria: (n) => `前往第 ${n} 題`,

    // Report
    sharedBannerTitle: "你正在查看朋友分享的四色探索結果",
    sharedBannerDesc: "想認識自己的 DISC 四色風味與專屬生活指南嗎？只要 3 分鐘就能免費測驗。",
    sharedBannerBtn: "立即換我測驗",
    reportHeaderTag: "專屬 DISC 生活報告",
    printBtn: "列印／另存 PDF",
    retakeBtn: "重新測驗",
    retakeArmed: "再點一次確認重測",
    retakeSharedBtn: "我也要測驗",
    tiePrefix: "並列最高：",
    primaryPrefix: "主要傾向 ",
    scoreTitle: "你的四色分布",
    scoreSub: (total) => `共 ${total} 題選答比例`,
    radarAria: "DISC 四色能量雷達圖",
    barAria: (name, count) => `${name} ${count} 題`,
    tieNote: "最高分出現並列，點選下方按鈕即可切換不同主要傾向的完整指南。",
    secondNote: (key, name, count) => `次高面向為 <strong>${key} ${name}</strong>（${count} 題）。`,
    roundingNote: "百分比採四捨五入顯示，總和可能略有 1% 誤差。",
    tieSwitchAria: "切換並列最高傾向",
    insightAria: "雙色配方與相處深度解析",
    blendKicker: "專屬四色配方",
    energyLabel: "能量充電來源",
    stressLabel: "壓力警訊提醒",
    tipsKicker: "給伴侶、家人與夥伴看",
    tipsTitle: "與你相處的 3 個小秘訣",
    tipsIntro: "把這三點分享給常合作或共同生活的人，能減少誤會、讓互動更順暢：",
    guideTitle: "將你的特質帶進每一天",
    guideSubtitle: "自由切換四種人生情境，並勾選 1–3 項本週最想嘗試的微行動。",
    practiceCounter: (checked, total) => `已挑選 ${checked} / ${total} 項本週練習`,
    stageTabsAria: "切換人生情境",
    adviceIntroTitle: (stageName, typeName, colorName) => `${stageName} · ${typeName}（${colorName}）的生活指南`,
    adviceIntroDesc: (desc) => `聚焦面向：${desc}。不需要一次做到十件，先從最能立刻開始的一件微行動練習即可。`,
    doTitle: "10 個值得做的事",
    doSub: "可點擊勾選作為本週練習清單（匯出文字報告時會一併標記）",
    avoidTitle: "10 個建議避免的事",
    avoidSub: "在忙碌、焦慮或壓力升高時，容易不自覺踩進的盲點",
    sharePreviewStage: (stageName) => `${stageName}｜生活指南`,
    shareTitle: "分享你的四色報告",
    shareDesc: "一鍵分享到 FB、IG，或透過手機系統分享傳給 LINE、Threads 等好友；圖卡與連結皆已附上網站網址。",
    shareNameLabel: (name) => `分享連結、圖卡與文字時顯示名稱（${name}）`,
    shareGroupAria: "快速分享方式",
    shareFb: "FB 分享",
    shareIg: "IG 分享",
    shareSys: "其他分享（系統分享）",
    shareMoreSummary: "更多保存選項（複製連結、下載完整海報或文字檔）",
    copyLinkBtn: "複製結果連結",
    saveCardBtn: "下載結果卡（1080×1350）",
    saveFullBtn: "下載完整海報圖（1080px 寬）",
    copyReportBtn: "複製文字報告",
    saveTextBtn: "下載 .txt 報告",
    shareNote: "圖卡與文字報告均附有「人生四色湯 4color」網址、署名與版權標示，歡迎個人非商業分享。",
    reportDisclaimerAria: "報告免責聲明與版權說明",
    reportDisclaimerLead: "免責聲明與安全提醒：",
    reportDisclaimerBody: "本報告由「人生四色湯 4color」依據自編 12 題情境選答自動產生，僅供自我覺察與日常溝通參考，並非標準化 DISC 心理計量測驗、臨床心理評估或醫療診斷，請勿作為招募、升學、婚姻或重大決策之唯一依據。若您正面臨嚴重情緒困擾、家庭暴力或任何安全威脅，請優先尋求可信任人士及專業機構協助（台灣 1925 安心專線／113 保護專線）。",
    reportCopyrightLead: "版權宣告：",
    viewFullCopyright: "查看完整版權宣告",
    viewFullDisclaimer: "查看完整免責聲明",
    reviewLastBtn: "← 返回調整作答",
    newPersonBtn: "為另一位朋友測驗",
    newPersonArmed: "再點一次清除資料並換人",
    startOwnBtn: "開始我的 3 分鐘測驗",

    // Canvas & Export
    canvasHeaderSub: "LIFE IN FOUR COLORS",
    canvasSubtitleNamed: (name, top) => `${name}・${top.length > 1 ? "並列 " + top.join(" / ") : "主要傾向"}`,
    canvasSubtitleTie: (top) => `最高分並列 ${top.join(" / ")}`,
    canvasSubtitleDefault: "我的主要行為傾向",
    canvasDistTitle: "四色能量分布",
    canvasGuideTitle: (stageName) => `${stageName}｜生活指南`,
    canvasTryToday: "今天可以試試看",
    canvasWatchOut: "提醒自己避開的盲點",
    canvasDisclaimerPrefix: "免責聲明：",
    canvasUrlPrefix: "線上免費測驗：",
    txtFilename: "人生四色湯-4color-DISC生活報告.txt",
    cardFilename: "人生四色湯-4color-結果卡-1080x1350.png",
    fullFilename: "人生四色湯-4color-完整報告-1080w.png",
    txtReportOwner: (name) => `${name} 的專屬探索報告`,
    txtReportDefaultOwner: "我的四色行為探索報告",
    txtPrimary: (top, focus, name, colorName, title) => `主要傾向：${top.length > 1 ? "並列 " + top.join(" / ") + "（目前閱讀）" : ""}${focus} ${name}（${colorName}）・${title}`,
    txtBlend: (blendName) => `專屬配方：${blendName}`,
    txtDist: (parts) => `四色分布：${parts}`,
    txtTipsHead: "【與我相處的 3 個小秘訣】",
    txtDoHead: (stageName) => `【${stageName}：10 個值得做的事】`,
    txtDontHead: (stageName) => `【${stageName}：10 個建議避免的事】`,
    txtCheckedTag: "[✓ 本週練習] ",
    txtResultLink: (url) => `查看此結果報告：${url}`,
    txtSiteLink: (url) => `換你來測測看（3 分鐘）：${url}`,
    txtDisclaimerLine: "免責聲明：本測驗為自編自我探索工具，非標準化心理測驗或醫療／臨床診斷。不應作為醫療、招募、升學或婚姻等重大決策之唯一依據。",
    shareSummary: (prefix, focus, name, title, blendName, stageName, url) =>
      `${prefix}「人生四色湯 4color」測驗結果是【${focus} ${name}・${title}】（${blendName}｜${stageName}指南）！3 分鐘測測你的四色火候：${url}`,
    shareSummaryPrefixNamed: (name) => `${name} 的`,
    shareSummaryPrefixDefault: "我的",

    // Toasts
    toastCleared: "已清除所有本機暫存紀錄",
    toastNoData: "目前沒有任何本機暫存紀錄",
    toastClearArmed: "再點一次將清除所有本機暫存的姓名、作答與練習清單",
    toastRetakeArmed: "再點一次「確認重測」將清除本次作答紀錄",
    toastNewPersonArmed: "再點一次將清除目前姓名與測驗資料",
    toastLinkCopied: "已複製專屬結果連結，貼上即可直接查看此報告",
    toastReportCopied: "已複製完整文字報告（含網站連結）",
    toastCopyFail: "無法自動複製，請改用下載 .txt 報告",
    toastTxtDownloaded: "已下載文字報告",
    toastFullDownloaded: "已下載完整海報圖（1080px 寬）",
    toastCardDownloaded: "已下載 IG 結果卡（1080×1350）",
    toastImgFail: "無法產生圖片，請改用「下載 .txt 報告」或「列印／另存 PDF」",
    toastFbCopied: "已開啟 FB 分享視窗，並同步複製結果文案可直接貼上",
    toastFbOpened: "已開啟 Facebook 分享視窗",
    toastIgCopied: "已下載 IG 結果卡（1080×1350）並複製貼文文案，開啟 IG 即可發佈！",
    toastIgOnly: "已下載 IG 結果卡（1080×1350），開啟 Instagram 即可上傳分享！",
    toastIgFail: "IG 分享未完成，請改從「更多保存選項」下載結果卡",
    toastSysFallback: "此瀏覽器不支援系統分享，已為您複製專屬結果連結與摘要",
    toastSysFail: "系統分享未完成，已改為複製專屬結果連結與摘要"
  },

  en: {
    htmlLang: "en",
    docTitle: "Life in Four Colors · 4color | DISC Everyday Life Guide",
    brandName: "Life in Four Colors",
    brandCode: "4color",
    brandSub: "DISC EVERYDAY COMPASS",
    brandHomeAria: "Life in Four Colors 4color Home",
    logoAlt: "Life in Four Colors 4color Logo",
    navCopyright: "Copyright",
    navDisclaimer: "Disclaimer",
    navAbout: "About",
    langGroupAria: "Switch language",
    footerTitle: "Life in Four Colors (4color) | DISC Everyday Guide",
    footerPrivacy: "Scoring runs locally in your browser; nothing is sent unless you choose to share.",
    footerAbout: "About",
    footerPrivacyLink: "Privacy Policy",
    footerClear: "Clear Local Data",
    footerClearArmed: "Click Again to Clear",
    footerDisclaimer: "Disclaimer: Self-authored reflection tool, not a standardized psychological assessment or medical/clinical diagnosis.",
    dialogTabAbout: "About",
    dialogTabCopyright: "Copyright",
    dialogTabDisclaimer: "Disclaimer",
    dialogCloseAria: "Close dialog",
    dialogOk: "Got it",
    dialogFootCopy: "© 2026 Life in Four Colors (4color) · All Rights Reserved, Developer Tom Chen",
    contactHeading: "Contact Developer (Tom Chen)",
    contactPrompt: "Questions, feedback, or collaboration ideas? Feel free to email:",
    contactSubject: "Life in Four Colors (4color) Inquiry & Feedback",
    readFullPrivacy: "Read the full Privacy & Data Policy →",

    // Home
    defaultDisplayName: "Explorer",
    heroEyebrow: "LIFE IN FOUR COLORS · 4COLOR DISC GUIDE",
    heroTitleLine1: "Every bowl of life",
    heroTitleLine2Prefix: "simmers with ",
    heroTitleAccent: "four flavors.",
    heroIntro: "Across school, marriage, work, and retirement, we each move at our own rhythm. Answer 12 everyday scenarios to discover your four-color DISC blend and practical habits tailored to your life stage.",
    heroAlt: "Four clay-style characters representing Crimson D, Golden I, Jade S, and Indigo C gathered warmly around a steaming four-color soup bowl",
    heroDeckAria: "Preview each of the four DISC styles",
    facts: ["12 everyday scenarios", "Takes ~3 minutes", "Dual-blend + 4 life stages", "Share cards & Print / Save PDF"],
    draftDoneTitle: "Recent report ready to view",
    draftDoneSub: (name) => `${name} · Return directly to your results`,
    draftResumeReport: "View Report",
    draftClear: "Clear",
    draftProgressTitle: "Unfinished session saved",
    draftProgressSub: (n, total) => `Answered ${n} of ${total} questions`,
    draftResumeQuiz: "Resume Quiz",
    draftRestart: "Start Over",
    formTitle: "Start Your 4-Color Exploration",
    formHint: "Name is optional—leave blank to start right away. Pick the life stage closest to you now; you can freely read all four afterward.",
    nameLabel: "Your Name",
    nameOptional: "Optional — defaults to “Explorer”",
    namePlaceholder: "Optional, e.g. Alex, Sam",
    genderLabel: "Gender",
    genderOptional: "Optional — never affects scoring",
    genderGroupAria: "Gender options",
    genderOptions: { female: "Female", male: "Male", other: "Other", undisclosed: "Prefer not to say" },
    stageLabel: "Life Stage to Explore First",
    stageRequired: "(Choose one)",
    stageError: "Please choose one life stage before starting the quiz.",
    startBtn: "Start 12-Question Quiz",
    privacyPolicyLink: "Privacy Policy",
    howAria: "How it works",
    howSteps: [
      { num: "STEP 01", title: "Follow Your Everyday Instincts", desc: "There are no right or wrong answers. Pick what feels most natural to map your four-color radar." },
      { num: "STEP 02", title: "Uncover Your Dual-Color Blend", desc: "Go beyond a single label with your flavor blend, energy boosters, stress signals, and 3 tips for working with you." },
      { num: "STEP 03", title: "Pick Weekly Micro-Habits & Share", desc: "Check off 1–3 habits to try this week and share to FB, IG, or your favorite app in one tap." }
    ],

    // Quiz
    quizStageSuffix: (stageName) => `${stageName} Focus`,
    quizCounter: (curr, total, pct) => `Question ${curr} / ${total} (${pct}%)`,
    quizProgressAria: "Quiz progress",
    quizSceneBadge: (num, scene) => `Scene ${num} · ${scene}`,
    quizKbdHint: "Shortcuts: 1–4 to pick, Enter for next",
    quizNote: "Pick the option closest to your usual everyday reaction—no need to overthink.",
    quizOptionsAria: "Answer choices",
    quizSelectedTag: "Selected ✓",
    quizBackHome: "Back to Setup",
    quizPrev: "← Previous",
    quizAutoNext: "Auto-advance on select",
    quizNext: "Next →",
    quizFinish: "View My Report",
    quizDotsAria: "Question quick navigation",
    quizJumpAria: (n) => `Go to question ${n}`,

    // Report
    sharedBannerTitle: "You're viewing a shared 4-color report",
    sharedBannerDesc: "Curious about your own four-color DISC blend and life guide? Take the free 3-minute quiz.",
    sharedBannerBtn: "Take My Own Quiz",
    reportHeaderTag: "Personal DISC Life Report",
    printBtn: "Print / Save PDF",
    retakeBtn: "Retake Quiz",
    retakeArmed: "Click Again to Retake",
    retakeSharedBtn: "Take the Quiz",
    tiePrefix: "Tied Top: ",
    primaryPrefix: "Primary Style ",
    scoreTitle: "Your Four-Color Mix",
    scoreSub: (total) => `Share of ${total} answers`,
    radarAria: "DISC Four-Color Radar Chart",
    barAria: (name, count) => `${name}: ${count} answers`,
    tieNote: "Your highest score is tied—switch between your top styles below to read each full guide.",
    secondNote: (key, name, count) => `Secondary tendency: <strong>${key} ${name}</strong> (${count} picks).`,
    roundingNote: "Percentages are rounded to whole numbers and may vary by ±1%.",
    tieSwitchAria: "Switch tied top styles",
    insightAria: "Dual-color blend and relationship insights",
    blendKicker: "Signature Soup Blend",
    energyLabel: "What Recharges You",
    stressLabel: "Early Stress Signals",
    tipsKicker: "Share with Partners, Family & Teammates",
    tipsTitle: "3 Tips for Getting Along With You",
    tipsIntro: "Share these three cues with people you live or collaborate with to make communication smoother:",
    guideTitle: "Bring Your Strengths Into Daily Life",
    guideSubtitle: "Switch between all four life stages and check off 1–3 micro-habits to practice this week.",
    practiceCounter: (checked, total) => `${checked} / ${total} selected for this week`,
    stageTabsAria: "Switch life stage",
    adviceIntroTitle: (stageName, typeName, colorName) => `${stageName} · ${typeName} (${colorName}) Guide`,
    adviceIntroDesc: (desc) => `Focus areas: ${desc}. You don't need to do all ten—start with one small habit that feels doable today.`,
    doTitle: "10 Helpful Habits to Try",
    doSub: "Check off habits for your weekly practice list (included in text exports)",
    avoidTitle: "10 Blind Spots to Watch Out For",
    avoidSub: "Common traps that sneak up when you're rushed, tired, or under pressure",
    sharePreviewStage: (stageName) => `${stageName} | Life Guide`,
    shareTitle: "Share Your 4-Color Report",
    shareDesc: "Share in one tap to FB, IG, or via system share to LINE, Threads, or WhatsApp—every card and link includes the site URL.",
    shareNameLabel: (name) => `Include name (${name}) on shared links, cards & text`,
    shareGroupAria: "Quick share options",
    shareFb: "Share on FB",
    shareIg: "Share on IG",
    shareSys: "More (System Share)",
    shareMoreSummary: "More save options (Copy link, full poster, or .txt)",
    copyLinkBtn: "Copy Result Link",
    saveCardBtn: "Download Card (1080×1350)",
    saveFullBtn: "Download Full Poster (1080w)",
    copyReportBtn: "Copy Full Text",
    saveTextBtn: "Download .txt Report",
    shareNote: "Cards and text reports include the 4color URL and attribution—free for personal, non-commercial sharing.",
    reportDisclaimerAria: "Report disclaimer and copyright notice",
    reportDisclaimerLead: "Disclaimer & Safety Note: ",
    reportDisclaimerBody: "This report is generated from a self-authored 12-question scenario tool for personal reflection and everyday communication. It is not a standardized DISC psychometric test, clinical evaluation, or medical diagnosis, and should not be the sole basis for hiring, academic, relationship, or major life decisions. If you face severe distress, abuse, or safety risks, please reach out to trusted people and local professional/emergency support (Taiwan: 1925 Helpline / 113 Protection Hotline; US/Canada: 988).",
    reportCopyrightLead: "Copyright: ",
    viewFullCopyright: "Full Copyright Notice",
    viewFullDisclaimer: "Full Disclaimer",
    reviewLastBtn: "← Review Last Question",
    newPersonBtn: "Take Quiz for Someone Else",
    newPersonArmed: "Click Again to Clear & Switch",
    startOwnBtn: "Start My 3-Minute Quiz",

    // Canvas & Export
    canvasHeaderSub: "LIFE IN FOUR COLORS",
    canvasSubtitleNamed: (name, top) => `${name} · ${top.length > 1 ? "Tied " + top.join(" / ") : "Primary Style"}`,
    canvasSubtitleTie: (top) => `Tied Highest: ${top.join(" / ")}`,
    canvasSubtitleDefault: "My Primary Everyday Style",
    canvasDistTitle: "Four-Color Distribution",
    canvasGuideTitle: (stageName) => `${stageName} | Everyday Guide`,
    canvasTryToday: "One Thing to Try Today",
    canvasWatchOut: "A Gentle Reminder",
    canvasDisclaimerPrefix: "Disclaimer: ",
    canvasUrlPrefix: "Take the free quiz: ",
    txtFilename: "4color-DISC-Life-Report-EN.txt",
    cardFilename: "4color-Result-Card-1080x1350.png",
    fullFilename: "4color-Full-Poster-1080w.png",
    txtReportOwner: (name) => `${name}'s 4-Color Reflection Report`,
    txtReportDefaultOwner: "My 4-Color Reflection Report",
    txtPrimary: (top, focus, name, colorName, title) => `Primary Style: ${top.length > 1 ? "Tied " + top.join(" / ") + " (Viewing) " : ""}${focus} ${name} (${colorName}) · ${title}`,
    txtBlend: (blendName) => `Signature Blend: ${blendName}`,
    txtDist: (parts) => `4-Color Mix: ${parts}`,
    txtTipsHead: "[3 Tips for Getting Along With Me]",
    txtDoHead: (stageName) => `[${stageName}: 10 Helpful Habits]`,
    txtDontHead: (stageName) => `[${stageName}: 10 Blind Spots to Avoid]`,
    txtCheckedTag: "[✓ Weekly Goal] ",
    txtResultLink: (url) => `View this report: ${url}`,
    txtSiteLink: (url) => `Try the 3-minute quiz yourself: ${url}`,
    txtDisclaimerLine: "Disclaimer: Self-authored reflection tool, not a standardized psychological test or medical/clinical diagnosis.",
    shareSummary: (prefix, focus, name, title, blendName, stageName, url) =>
      `${prefix} Life in Four Colors (4color) result is [${focus} ${name} · ${title}] (${blendName} | ${stageName} Guide)! Discover your 4-color blend in 3 min: ${url}`,
    shareSummaryPrefixNamed: (name) => `${name}'s`,
    shareSummaryPrefixDefault: "My",

    // Toasts
    toastCleared: "All local session data cleared",
    toastNoData: "No local session data to clear",
    toastClearArmed: "Click again to erase saved name, answers, and checklist",
    toastRetakeArmed: "Click again to clear your current answers and retake",
    toastNewPersonArmed: "Click again to clear current profile for a new person",
    toastLinkCopied: "Result link copied—anyone can open it to view this report",
    toastReportCopied: "Full text report copied (with website URL)",
    toastCopyFail: "Couldn't copy automatically—please use Download .txt Report",
    toastTxtDownloaded: "Text report downloaded",
    toastFullDownloaded: "Full poster downloaded (1080px wide)",
    toastCardDownloaded: "Result card downloaded (1080×1350)",
    toastImgFail: "Unable to render image—please use Download .txt or Print / Save PDF",
    toastFbCopied: "Opened Facebook share window & copied caption to clipboard",
    toastFbOpened: "Opened Facebook share window",
    toastIgCopied: "Downloaded IG card (1080×1350) & copied caption—ready to post on Instagram!",
    toastIgOnly: "Downloaded IG card (1080×1350)—ready to upload to Instagram!",
    toastIgFail: "IG share didn't complete—download the card under More save options",
    toastSysFallback: "System share isn't supported here—copied your result link & summary instead",
    toastSysFail: "System share didn't complete—copied your result link & summary instead"
  }
};

const EN_DATA = {
  SITE_META: {
    fullName: "Life in Four Colors · 4color",
    tagline: "DISC Everyday Life Guide",
    copyrightLine: "© 2026 Life in Four Colors (4color) · All Rights Reserved, Developer Tom Chen",
    privacyLine: "Scoring runs locally in your browser; nothing is sent unless you choose to share.",
    shortDisclaimer: "Self-authored reflection tool, not a standardized psychological test or medical diagnosis."
  },
  TYPES: {
    D: {
      key: "D",
      name: "Dominant",
      colorName: "Crimson",
      flavor: "Spiced Sear · High-Heat Drive",
      title: "Bold Trailblazer",
      color: "#FBE6E1",
      bar: "#DC5A47",
      ink: "#5C1E16",
      traits: ["Decisive", "Goal-Driven", "Action-First"],
      shortDesc: "Spots bottlenecks fast and steps up to move things forward.",
      desc: "You naturally take charge, decide quickly, and love seeing concrete results. Like a bold, spiced broth simmered over high heat, you energize stalled situations—and pairing that drive with active listening multiplies your impact.",
      energyBoost: "Clear goals, room to make autonomous calls, and challenges with visible progress.",
      stressSignal: "Slow pace, endless hesitation, or lack of ownership can make you impatient, blunt, or tempted to take over.",
      withMeTips: [
        "Lead with the bottom line and goal first, then share background details.",
        "Give me clear outcomes and autonomy rather than step-by-step micromanagement.",
        "When we disagree, be direct and focus on the issue—I respect candor over hinting."
      ],
      do: [
        "State the shared goal first, then invite others' input.",
        "Break ambitious goals into concrete, bite-sized steps.",
        "When views clash, ask 'What's your main concern?' before pushing.",
        "Check key risks and ripple effects before locking in a move.",
        "Celebrate the people who helped make the win happen."
      ],
      dont: [
        "Avoid using commands when a quick discussion works better.",
        "Don't treat speed as the only measure of success.",
        "Never make irreversible decisions in the heat of anger.",
        "Don't decide for others on matters they haven't agreed to.",
        "Avoid viewing differing opinions as a personal challenge."
      ]
    },
    I: {
      key: "I",
      name: "Influential",
      colorName: "Golden",
      flavor: "Turmeric Honey · Warm & Bright",
      title: "Radiant Connector",
      color: "#FDF2D6",
      bar: "#D99B26",
      ink: "#573A06",
      traits: ["Warm Energy", "Expressive", "People-First"],
      shortDesc: "Warms up any room and helps people see exciting possibilities.",
      desc: "You spark energy through conversation, encourage others, and love exploring new possibilities. Like a bright golden soup that brings everyone to the table, your warmth draws people in—pairing enthusiasm with written follow-through turns ideas into reality.",
      energyBoost: "Lively conversations, brainstorming, meaningful recognition, and collaborative spaces.",
      stressSignal: "Long isolation, repetitive tasks, or feeling unheard can lead to distraction, overcommitting, or people-pleasing.",
      withMeTips: [
        "Leave a few minutes for me to share ideas and excitement before diving into details.",
        "Help me turn verbal excitement into a short written checklist with dates.",
        "Genuine appreciation and feedback fuel my best work."
      ],
      do: [
        "Turn a favorite idea into one small task you can finish today.",
        "Pause in group chats so quieter voices have room to speak.",
        "Back up your pitch with one concrete example or fact.",
        "Write verbal promises onto your calendar or task list right away.",
        "Schedule quiet solo time to check in with your own feelings."
      ],
      dont: [
        "Avoid saying yes to too much just to keep the vibe positive.",
        "Don't tie your self-worth solely to other people's reactions.",
        "Resist rushing to fill every brief silence.",
        "Avoid sharing someone's personal story without checking first.",
        "Don't let shiny new ideas crowd out commitments you already made."
      ]
    },
    S: {
      key: "S",
      name: "Steady",
      colorName: "Jade",
      flavor: "Herb Slow-Simmer · Gentle & Grounded",
      title: "Warm Guardian",
      color: "#E3F3EB",
      bar: "#2E8B6E",
      ink: "#113F31",
      traits: ["Patient", "Empathetic", "Trustworthy"],
      shortDesc: "Creates calm, steady safety and builds lasting trust over time.",
      desc: "You bring calm reliability, deep listening, and steady care to every relationship. Like an herbal broth gently simmered to comfort everyone around the table, people feel safe with you—practicing clear, kind boundaries keeps your relationships healthy too.",
      energyBoost: "Respectful pacing, predictable plans, and genuine mutual support.",
      stressSignal: "Sudden upheaval, tense conflict, or carrying everyone's load can make you bottle up feelings until burnout hits.",
      withMeTips: [
        "When plans change, tell me the reason early and give me a moment to adjust.",
        "A calm tone and step-by-step dialogue help me share what I truly think.",
        "Please don't assume my flexibility means I'm fine—check in on my bandwidth."
      ],
      do: [
        "Take a few minutes daily to notice what you need, not just others.",
        "Practice saying 'I need…' to voice your honest preference.",
        "When facing change, map out one small step you can control.",
        "State your time and responsibility boundaries clearly.",
        "Reach out to someone you trust when you need backup."
      ],
      dont: [
        "Avoid swallowing frustration for months just to keep the peace.",
        "Don't equate saying no with hurting someone.",
        "Avoid staying in an unhealthy pattern purely out of habit.",
        "Don't make everyone else's comfort your sole responsibility.",
        "Avoid postponing an important conversation just to dodge tension."
      ]
    },
    C: {
      key: "C",
      name: "Conscientious",
      colorName: "Indigo",
      flavor: "Sea-Salt Consommé · Clear & Precise",
      title: "Deep Thinker",
      color: "#E6EFFC",
      bar: "#3B6EC2",
      ink: "#152F5E",
      traits: ["Structured", "Quality-Minded", "Analytical"],
      shortDesc: "Looks carefully at facts and systems to build dependable quality.",
      desc: "You prefer understanding the rules, evidence, and logic before making a thoughtful call. Like a crystal-clear artisan consommé balanced to the gram, you care deeply about craft—embracing small experiments and 'good enough to test' helps your expertise shine.",
      energyBoost: "Clear expectations, logical consistency, quiet focus time, and high-craft work.",
      stressSignal: "Vague requirements, shifting standards, or rushed corners can trigger over-analysis, sharp critique, or paralysis.",
      withMeTips: [
        "Share the context, quality bar, deadline, and priorities upfront.",
        "Give me space to organize facts and think—I'll bring back a solid plan.",
        "Grounding discussions in real facts builds deep trust with me."
      ],
      do: [
        "Define what 'good enough to ship' looks like before you begin.",
        "Set a reasonable time cap on researching options.",
        "Explain your reasoning while also asking how the other person feels.",
        "Test ideas with a small prototype instead of waiting for perfection.",
        "Protect dedicated time for deep thinking and organizing."
      ],
      dont: [
        "Avoid treating every minor detail like a critical flaw.",
        "Don't dismiss someone's idea before hearing the full context.",
        "Avoid holding yourself—and everyone else—to perfection.",
        "Don't let critiquing a problem sound like critiquing the person.",
        "Avoid delaying action endlessly in search of 100% certainty."
      ]
    }
  },
  BLEND_PROFILES: {
    DI: { name: "Crimson × Golden | Catalyst Broth", summary: "You blend bold drive with contagious optimism, inspiring teams into action. Pausing briefly to verify key details makes your wins even stronger." },
    DS: { name: "Crimson × Jade | Steady Pioneer Broth", summary: "You pair decisiveness with genuine care for people—carrying goals while staying loyal to the group. Remember to save energy for yourself too." },
    DC: { name: "Crimson × Indigo | Strategist Broth", summary: "You combine sharp logic with rapid execution, thriving on tough problems. Softening your tone and acknowledging others boosts team buy-in." },
    ID: { name: "Golden × Crimson | Spark-to-Action Broth", summary: "You brim with creative ideas and the courage to try them. Picking your top one or two bets to finish makes your impact stand out." },
    IS: { name: "Golden × Jade | Comforting Host Broth", summary: "Warm, approachable, and sincerely supportive, you help everyone feel included. Gently declining overload protects your bright energy." },
    IC: { name: "Golden × Indigo | Storyteller Craft Broth", summary: "You turn complex logic into engaging stories with an eye for detail. Defining 'done' early prevents perfectionist fatigue." },
    SD: { name: "Jade × Crimson | Quietly Resilient Broth", summary: "Gentle on the surface yet remarkably firm when protecting what matters. Voicing boundaries early feels far lighter than waiting until your limit." },
    SI: { name: "Jade × Golden | Spring Breeze Broth", summary: "Kind, sincere, and people-centered, you help those around you feel truly heard. Extend that same kindness to your own needs." },
    SC: { name: "Jade × Indigo | Mindful Artisan Broth", summary: "Thoughtful, dependable, and thorough, you're the rock others rely on. Taking one tiny step into change reveals how adaptable you really are." },
    CD: { name: "Indigo × Crimson | Precision Decider Broth", summary: "You pair high standards and evidence with the drive to improve systems. Checking in on people's feelings for two minutes makes collaboration effortless." },
    CI: { name: "Indigo × Golden | Curated Clarity Broth", summary: "You weave warmth and imagination into structured thinking, making hard ideas inviting. Ease up on self-criticism so creativity flows." },
    CS: { name: "Indigo × Jade | Slow-Crafted Broth", summary: "Calm, methodical, and steady, you quietly build work that stands the test of time. Asking for help early keeps you moving lightly." },
    PURE: { name: "Single-Note Pure | Signature Original Broth", summary: "Your preferences are strongly concentrated, giving you a clear, unmistakable personal style. Borrowing habits from the other three colors adds versatility." },
    BALANCED: { name: "Four-Color Harmony | Versatile House Broth", summary: "Your four colors are remarkably balanced, letting you flex smoothly across situations. Use the buttons above to explore each tied style." }
  },
  STAGES: {
    school: { key: "school", name: "School & Campus", desc: "Study rhythm, friendships, group projects, and self-discovery" },
    marriage: { key: "marriage", name: "Marriage & Partner", desc: "Partner communication, shared chores, conflict repair, and daily life" },
    work: { key: "work", name: "Work & Career", desc: "Teamwork, cross-functional communication, career growth, and stress balance" },
    senior: { key: "senior", name: "Vibrant Later Life", desc: "Retirement rhythm, independence, family connection, and community" }
  },
  QUESTIONS: [
    { scene: "New Group", title: "When collaborating with people you don't know well yet, you usually…", options: [
      { key: "D", text: "Clarify the goal and get everyone moving forward" },
      { key: "I", text: "Break the ice with friendly chat to warm up the room" },
      { key: "S", text: "Observe what people need and pitch in smoothly" },
      { key: "C", text: "Check the roles, ground rules, and needed information" }
    ]},
    { scene: "Sudden Snag", title: "When a tricky problem pops up unexpectedly, what do you do first?", options: [
      { key: "D", text: "Spot the fastest breakthrough and start tackling it" },
      { key: "I", text: "Grab someone to brainstorm fresh possibilities" },
      { key: "S", text: "Check in on everyone and keep the pace steady" },
      { key: "C", text: "Gather the facts and analyze the root cause first" }
    ]},
    { scene: "Daily Rhythm", title: "When planning your day, what matters most to you?", options: [
      { key: "D", text: "Getting meaningful goals done efficiently" },
      { key: "I", text: "Keeping it fun, social, and full of variety" },
      { key: "S", text: "A comfortable, unhurried rhythm" },
      { key: "C", text: "A clear plan with all key details covered" }
    ]},
    { scene: "Disagreement", title: "When someone sees things differently from you, you tend to…", options: [
      { key: "D", text: "State your view directly and work toward a decision" },
      { key: "I", text: "Keep the tone light so everyone stays open to talking" },
      { key: "S", text: "Listen to their side first and look for common ground" },
      { key: "C", text: "Compare reasons and evidence to clarify the gap" }
    ]},
    { scene: "Brand-New Task", title: "Your first reaction to receiving a completely new assignment is…", options: [
      { key: "D", text: "Excited for the challenge—start now and adjust along the way" },
      { key: "I", text: "Imagining all the fun and creative angles to try" },
      { key: "S", text: "Hoping for time to adapt and build momentum step by step" },
      { key: "C", text: "Confirming expectations, standards, and workflow first" }
    ]},
    { scene: "Tight Deadline", title: "Under time pressure, you are most likely to…", options: [
      { key: "D", text: "Make quick trade-offs and finish the highest-impact goal" },
      { key: "I", text: "Rally others to brainstorm and keep spirits high" },
      { key: "S", text: "Stay calm and work steadily through each step" },
      { key: "C", text: "Double-check items carefully to prevent mistakes" }
    ]},
    { scene: "Proud Moment", title: "When do you feel the strongest sense of accomplishment?", options: [
      { key: "D", text: "Overcoming a tough obstacle and hitting a big target" },
      { key: "I", text: "Sharing an idea that genuinely inspires and resonates" },
      { key: "S", text: "Supporting others so everyone feels safe and cared for" },
      { key: "C", text: "Delivering accurate, high-craft, well-structured work" }
    ]},
    { scene: "Plan Change", title: "When a set plan suddenly changes at the last minute, you usually…", options: [
      { key: "D", text: "Decide on a new direction right away" },
      { key: "I", text: "See it as a chance for something unexpectedly fun" },
      { key: "S", text: "Check first whether the change affects other people" },
      { key: "C", text: "Find out why it changed and confirm the revised details" }
    ]},
    { scene: "Helping Out", title: "When a friend or colleague asks for help, you typically…", options: [
      { key: "D", text: "Offer direct, practical steps to solve the issue" },
      { key: "I", text: "Encourage them with upbeat ideas and hope" },
      { key: "S", text: "Listen patiently and help them sort through feelings" },
      { key: "C", text: "Ask clarifying questions and share reliable information" }
    ]},
    { scene: "Learning Style", title: "When learning something brand new, you prefer to…", options: [
      { key: "D", text: "Jump into hands-on challenges and learn by doing" },
      { key: "I", text: "Discuss, share, and learn interactively with others" },
      { key: "S", text: "Practice gradually alongside someone you trust" },
      { key: "C", text: "Read systematically to understand how it works" }
    ]},
    { scene: "Living & Working Together", title: "In shared life or teamwork, what do you appreciate most from others?", options: [
      { key: "D", text: "Respect for my autonomy and decisions" },
      { key: "I", text: "Open expression and lively two-way communication" },
      { key: "S", text: "Reliability, trust, and steady cooperation" },
      { key: "C", text: "Clear agreements and attention to quality" }
    ]},
    { scene: "Missed Expectations", title: "When an outcome falls short of what you hoped, you usually…", options: [
      { key: "D", text: "Adjust the strategy and try again right away" },
      { key: "I", text: "Talk it out with others to spark fresh perspective" },
      { key: "S", text: "Give yourself and others breathing room to reset" },
      { key: "C", text: "Review what happened to pinpoint what to improve" }
    ]}
  ],
  SCENARIO: {
    school: {
      D: [
        ["Align roles and deadlines upfront in group projects.", "Turn exam goals into weekly achievable study targets.", "Take turns leading in clubs or competitions.", "Clearly explain what help you need when talking with teachers.", "Pause during peer conflicts and talk once tempers cool."],
        ["Don't assume a classmate's slower pace means they aren't trying.", "Avoid sacrificing teammates' learning just to win.", "Don't equate one rough exam score with lack of ability.", "Avoid making every group decision before others weigh in.", "Skip comparisons or dares to push friends into agreeing."]
      ],
      I: [
        ["Turn exam review into interactive Q&A with classmates.", "Join clubs you love to build teamwork and speaking skills.", "Use stories, mind maps, or teaching aloud to retain material.", "Set focused study blocks before chatting breaks.", "Check your schedule before saying yes to every hangout."],
        ["Don't compromise your values just to fit in.", "Keep chat and social alerts off during class.", "Don't treat popularity as your only measure of worth.", "Avoid relying purely on improvising presentations without prep.", "Never stay silent about bullying out of fear of awkwardness."]
      ],
      S: [
        ["Pair up with a steady study buddy to keep a calm rhythm.", "Jot down questions and ask teachers proactively.", "Try a new club starting with one small, familiar role.", "Voice which part of a group project you'd like to own.", "Protect your rest instead of carrying every friend's troubles."],
        ["Don't say yes to classmates just to avoid feeling left out.", "Avoid staying quiet when confused because you fear 'bothering' others.", "Don't pick only safe, familiar subjects out of comfort.", "Avoid repeatedly doing classmates' homework for them.", "Never endure bullying or unsafe situations alone."]
      ],
      C: [
        ["Build your own study system with error logs and concept maps.", "Set a submission cutoff—hand it in once it meets the rubric.", "Agree on basic quality standards early in group reports.", "Keep a weekly slot to explore a subject outside your comfort zone.", "Practice writing a tentative answer when a question feels unfamiliar."],
        ["Don't spend an entire exam stuck on one tough question.", "Avoid judging classmates mainly by pointing out mistakes.", "Don't skip class discussions out of fear of getting it wrong.", "Avoid turning every learning moment into a grade comparison.", "Don't wait until everything feels perfect to start a project."]
      ]
    },
    marriage: {
      D: [
        ["Let your partner finish sharing their full view on big family choices.", "Split household chores fairly by time, skill, and preference.", "Agree on a cool-down pause during arguments, then return to talk.", "Schedule weekly unhurried time together with zero efficiency talk.", "Share financial facts openly before setting joint goals."],
        ["Avoid treating your partner like a direct report to manage.", "Never use silence, pressure, or ultimatums to force agreement.", "Don't commit to shared spending without talking first.", "Avoid rushing to 'fix' before acknowledging their feelings.", "Don't turn everyday home matters into winning or losing."]
      ],
      I: [
        ["Share one genuine feeling daily and ask about your partner's day.", "Put dates, chores, and key events on a shared calendar.", "Check your partner's energy before booking social gatherings.", "State specific needs clearly during disagreements.", "Protect quiet, screen-free downtime just for the two of you."],
        ["Don't make jokes in front of friends that make your partner uncomfortable.", "Avoid expecting instant emotional energy from your partner at all times.", "Don't replace a sincere apology with gifts or humor.", "Avoid making spontaneous shared spending or family commitments.", "Never share private marriage details without mutual consent."]
      ],
      S: [
        ["Hold regular family check-ins where you voice your own needs.", "Negotiate chores and caregiving item by item instead of doing it all.", "Express love through specific thanks—and accept care in return.", "Create a shared transition plan whenever big life changes arrive.", "Be specific about how you'd like your partner to support you."],
        ["Don't treat endless self-sacrifice as the only proof of love.", "Avoid dodging talks about money or chores just to prevent friction.", "Don't guess your partner's thoughts and nurse silent resentment.", "Never tolerate control or abuse to 'preserve' a relationship.", "Don't neglect your own rest, hobbies, and friendships."]
      ],
      C: [
        ["Agree on 'good enough' household standards that work for both.", "Plan a shared budget with healthy room for flexibility.", "Empathize with your partner's feelings before offering analysis.", "Turn complaints into concrete, negotiable requests.", "Plan shared activities with no performance goal attached."],
        ["Don't turn daily home life into a scorecard.", "Avoid nitpicking word choice and missing the heart of the talk.", "Don't dismiss your partner's feelings just because you have logic.", "Avoid assigning blame item by item while emotions are still hot.", "Don't restrict your partner's personal choices in the name of efficiency."]
      ]
    },
    work: {
      D: [
        ["Open meetings by stating the purpose, then invite team input.", "Delegate with clear check-ins instead of doing everything yourself.", "Set clear priorities and explicit delivery expectations.", "Give feedback on behaviors and impact, never personality.", "Invite diverse specialists to weigh in on high-risk calls."],
        ["Don't treat overtime or constant pressure as proof of loyalty.", "Avoid skipping essential safety, quality, or compliance steps.", "Never embarrass a teammate in public.", "Don't ignore colleagues' insights in the rush for results.", "Avoid labeling every task as urgent."]
      ],
      I: [
        ["Pair a brief story with crisp data when pitching ideas.", "Close every meeting by confirming owners, dates, and next steps.", "Maintain a steady follow-up rhythm with clients and partners.", "Check feasibility before pouring resources into a shiny idea.", "Block quiet, notification-free hours for deep work."],
        ["Avoid overpromising timelines or capacity.", "Don't focus solely on meeting energy while missing decisions.", "Avoid blurring every work relationship with personal friendship.", "Don't take on unfair tasks just to stay liked.", "Never pass along unverified information as official news."]
      ],
      S: [
        ["Build predictable workflows and clear handoff checklists.", "Communicate your workload and resource needs to your manager.", "Use warmth and patience to bridge cross-team collaboration.", "Carve out regular time to learn a new tool or skill.", "Use concrete examples to voice boundaries during work conflicts."],
        ["Don't absorb unsustainable workloads just to avoid trouble.", "Avoid holding back process improvements or red flags.", "Don't view every role shift solely as losing security.", "Avoid giving up all your rest time to rescue coworkers.", "Never ignore ongoing workplace mistreatment."]
      ],
      C: [
        ["Align on delivery standards and deadlines with your lead early.", "Use checklists to safeguard quality and smooth handoffs.", "Be transparent about data limits and uncertainties in proposals.", "Run a small pilot on ambiguous problems, then iterate.", "Translate your expertise into plain language for collaborators."],
        ["Don't stall every decision waiting for 100% complete data.", "Avoid over-reviewing low-risk minor tasks.", "Don't read differing opinions as lack of professionalism.", "Avoid taking over teammates' tasks just to prevent errors.", "Don't confuse polishing details with achieving core outcomes."]
      ]
    },
    senior: {
      D: [
        ["Set personal retirement goals matched to your energy and curiosity.", "Respect adult children's independent life choices in family talks.", "Share your experience in community groups while letting others lead too.", "When learning digital tools, ask family to demo once, then try yourself.", "Discuss living and care preferences openly to keep your autonomy."],
        ["Avoid using past job titles to expect family compliance.", "Don't view asking for help as a sign of failure.", "Never arrange someone else's life without their consent.", "Avoid pushing past safe physical limits just to prove yourself.", "Never rush major financial choices without clear terms."]
      ],
      I: [
        ["Keep regular friend meetups or community hobby groups on the calendar.", "Share stories, photos, or crafts across generations.", "Double-check online news sources before forwarding to loved ones.", "Balance lively social outings with unhurried rest.", "Agree on mutually comfortable call or visit times with family."],
        ["Don't skip rest just to attend every social event.", "Avoid trusting strangers' sales pitches simply because they seem warm.", "Never post family photos publicly without asking first.", "Don't misread busy schedules from children as not caring.", "Avoid placing all your happiness on others' constant company."]
      ],
      S: [
        ["Create a flexible daily routine with activities you genuinely enjoy.", "Talk openly with family about both support needs and personal space.", "Maintain steady ties with friends, neighbors, or local groups.", "Learn new phone or digital features one small step at a time.", "Schedule leisure purely for yourself, not just caring for others."],
        ["Don't hide real health or daily challenges to avoid 'bothering' family.", "Avoid turning down every new activity purely out of habit.", "Don't take on responsibilities that belong to adult children.", "Avoid yielding repeatedly to unfair requests just to avoid friction.", "Don't let quiet alone time drift into long-term isolation."]
      ],
      C: [
        ["Keep daily schedules and key documents neatly organized.", "Continue learning through reading, classes, or technical hobbies.", "Write down phone or app steps and practice them calmly.", "Discuss lifestyle and care wishes clearly with loved ones.", "Leave gentle flexibility for unexpected changes in plans."],
        ["Avoid rejecting all new technology simply because it's unfamiliar.", "Don't repeatedly correct younger family members over different lifestyles.", "Avoid skipping precious time together to keep a rigid schedule.", "Don't draw conclusions from unverified online health or investment tips.", "Never view needing a hand as losing capability."]
      ]
    }
  },
  LEGAL_SECTIONS: {
    about: {
      title: "About Life in Four Colors (4color)",
      paragraphs: [
        "“Life in Four Colors (4color)” draws inspiration from the DISC behavioral model, translating everyday preferences around action, connection, steadiness, and structure into four signature soup flavors: Crimson D (Dominant), Golden I (Influential), Jade S (Steady), and Indigo C (Conscientious).",
        "Everyone carries all four colors in varying proportions that naturally shift with life stages and roles. Through 12 self-authored everyday scenarios, this tool highlights your current four-color balance and offers tailored guides for school, marriage, work, and vibrant later life.",
        "Privacy by design: Name and gender are completely optional, and gender never affects scoring. Quiz scoring runs locally in your browser (with optional current-tab sessionStorage to prevent accidental refresh loss); nothing is sent unless you actively choose to share. You can erase local data anytime from the footer."
      ]
    },
    copyright: {
      title: "Copyright Notice",
      owner: "Copyright © 2026 Life in Four Colors (4color) · All Rights Reserved, Developer Tom Chen",
      items: [
        { heading: "1. Intellectual Property Ownership", body: "All code, visual identity, interface design, scenario questions, four-color and dual-blend copy, life-stage guides, and share card layouts on “Life in Four Colors (4color)” are created and maintained by Developer Tom Chen and protected under applicable copyright laws." },
        { heading: "2. Personal Sharing Permission", body: "You are welcome to take the quiz free of charge for personal, non-commercial reflection and share your generated result cards, links, or text reports on social media (Instagram, Facebook, LINE, etc.) while keeping the 4color site name and developer attribution intact." },
        { heading: "3. Prohibited Unauthorized Use", body: "Without prior written consent from Developer Tom Chen, reproducing, modifying, redistributing, reselling, scraping, or repurposing the questionnaire or guides for paid courses, corporate training materials, consulting decks, or commercial services is prohibited." },
        { heading: "4. Conceptual & Trademark Notice", body: "“DISC” is a widely discussed behavioral framework in public psychology literature. “Life in Four Colors (4color)” is an independent original work by Tom Chen and is not affiliated with, endorsed by, or licensed by any third-party psychometric publisher or trademark holder." }
      ]
    },
    disclaimer: {
      title: "Disclaimer",
      items: [
        { heading: "1. Not Medical or Clinical Advice", body: "All questions, distributions, and life tips on this site are self-authored for general self-reflection and entertainment. This is not a norm-validated psychometric assessment, medical diagnosis, or psychological therapy, and never replaces licensed healthcare or mental health professionals." },
        { heading: "2. Not for Sole High-Stakes Decisions", body: "Scores reflect only your picks across 12 everyday scenarios and do not define your full personality or capability. Do not use results as the sole basis for hiring, promotions, academic placement, marriage commitments, or major financial decisions." },
        { heading: "3. Emotional Crisis & Personal Safety", body: "This site cannot provide crisis intervention. If you or someone you know faces severe emotional distress, bullying, domestic violence, or safety threats, please contact trusted people and professional emergency support immediately (Taiwan: 1925 Helpline / 113 Protection Hotline / 110 or 119; US/Canada: 988)." },
        { heading: "4. Availability & Third-Party Platforms", body: "This site is provided free of charge “as is.” Developer Tom Chen is not liable for display differences, data loss, or sharing limitations caused by browser settings, network conditions, or changes on third-party platforms (such as Facebook, Instagram, or LINE)." }
      ]
    }
  }
};

(() => {
  const STORAGE_KEY = "supplement_guide_state_v3";
  const LEGACY_STORAGE_KEY = "supplement_guide_state_v2";

  const state = {
    selectedSymptoms: new Set(),
    selectedTime: null,
    selectedStomach: "any",
    activePreset: null,
    gutMode: "calm_ibs", // "calm_ibs" | "flare_ibs" | "standard"
    baseGutMode: "calm_ibs",
    statinMode: false,
    activeTab: "advisor",
    takenLog: {},
    expandedCards: new Set(),
    expandAll: false,
    resetConfirmPending: false,
    deferredInstallPrompt: null,
    toastTimer: null,
    lastUndoAction: null
  };

  function getDateKey(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getTodayKey() {
    return getDateKey(new Date());
  }

  function getCurrentTimeSlot(hour = new Date().getHours()) {
    if (hour >= 5 && hour <= 8) return "after_wake";
    if (hour >= 9 && hour <= 11) return "after_breakfast";
    if (hour >= 12 && hour <= 13) return "before_lunch";
    if (hour >= 14 && hour <= 16) return "after_lunch";
    if (hour >= 17 && hour <= 18) return "before_dinner";
    if (hour >= 19 && hour <= 21) return "after_dinner";
    return "before_sleep";
  }

  function getTimeSlotLabel(slotId) {
    return TIME_OPTIONS.find((x) => x.id === slotId)?.label || "";
  }

  function getStomachLabel(stomachId) {
    return STOMACH_OPTIONS.find((x) => x.id === stomachId)?.label || "";
  }

  function getEffectiveGutMode() {
    if (state.gutMode === "flare_ibs" || state.selectedSymptoms.has("ibs_flare")) {
      return "flare_ibs";
    }
    return state.gutMode;
  }

  function isFlareActive() {
    return getEffectiveGutMode() === "flare_ibs";
  }

  function loadState() {
    try {
      const rawV3 = localStorage.getItem(STORAGE_KEY);
      if (rawV3) {
        const parsed = JSON.parse(rawV3);
        state.takenLog = parsed.takenLog && typeof parsed.takenLog === "object" ? parsed.takenLog : {};
        if (["calm_ibs", "flare_ibs", "standard"].includes(parsed.gutMode)) {
          state.gutMode = parsed.gutMode;
        }
        if (["calm_ibs", "standard"].includes(parsed.baseGutMode)) {
          state.baseGutMode = parsed.baseGutMode;
        }
        if (typeof parsed.statinMode === "boolean") {
          state.statinMode = parsed.statinMode;
        }
        return;
      }

      // Seamless migration from v2
      const rawV2 = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        state.takenLog = parsed.takenLog && typeof parsed.takenLog === "object" ? parsed.takenLog : {};
        if (typeof parsed.ibsMode === "boolean") {
          state.gutMode = parsed.ibsMode ? "calm_ibs" : "standard";
          state.baseGutMode = state.gutMode;
        }
        saveState();
      }
    } catch {
      state.takenLog = {};
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          takenLog: state.takenLog,
          gutMode: state.gutMode,
          baseGutMode: state.baseGutMode,
          statinMode: state.statinMode
        })
      );
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }

  function getTakenTodaySet() {
    const key = getTodayKey();
    const arr = Array.isArray(state.takenLog[key]) ? state.takenLog[key] : [];
    return new Set(arr);
  }

  function getWeeklyCount(suppId) {
    let count = 0;
    const today = new Date();
    for (let i = 0; i < 7; i += 1) {
      const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const key = getDateKey(dt);
      const list = state.takenLog[key];
      if (Array.isArray(list) && list.includes(suppId)) {
        count += 1;
      }
    }
    return count;
  }

  function findSupplement(id) {
    return SUPPLEMENTS.find((s) => s.id === id) || null;
  }

  function vibrateLight() {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(10);
    }
  }

  function showToast(message, undoFn = null) {
    const toastEl = document.getElementById("app-toast");
    const msgEl = document.getElementById("toast-message");
    const undoBtn = document.getElementById("toast-undo-btn");
    if (!toastEl || !msgEl || !undoBtn) return;

    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
      state.toastTimer = null;
    }

    msgEl.textContent = message;
    state.lastUndoAction = undoFn;

    if (undoFn) {
      undoBtn.classList.remove("hidden");
    } else {
      undoBtn.classList.add("hidden");
    }

    toastEl.classList.remove("hidden");
    state.toastTimer = setTimeout(() => {
      toastEl.classList.add("hidden");
      state.lastUndoAction = null;
    }, 4200);
  }

  function toggleTakenToday(suppId, options = {}) {
    const supp = findSupplement(suppId);
    if (!supp) return;

    const key = getTodayKey();
    const prevArr = Array.isArray(state.takenLog[key]) ? [...state.takenLog[key]] : [];
    const current = new Set(prevArr);
    const wasTaken = current.has(suppId);

    if (wasTaken) {
      current.delete(suppId);
    } else {
      current.add(suppId);
    }

    state.takenLog[key] = Array.from(current);
    saveState();
    vibrateLight();
    renderHeaderKPIs();
    renderResults();
    renderSchedule();
    renderRotation();
    if (isTodaySheetOpen()) {
      renderTodaySheet();
    }

    if (!options.silent) {
      let msg;
      if (!wasTaken && suppId === "zinc_picolinate" && !isFlareActive()) {
        msg = "נלקח היום: אבץ פיקולינט · מגנזיום Life הוסתר להיום (מניעת כפילות אבץ)";
      } else if (!wasTaken && suppId === "magnesium_life") {
        msg = "נלקח היום: מגנזיום+אבץ Life · אבץ Swanson הוסתר להיום (מניעת כפילות אבץ)";
      } else {
        msg = wasTaken ? `הוסר מהיום: ${supp.name}` : `נלקח היום: ${supp.name}`;
      }
      showToast(msg, () => {
        state.takenLog[key] = prevArr;
        saveState();
        renderHeaderKPIs();
        renderResults();
        renderSchedule();
        renderRotation();
        if (isTodaySheetOpen()) {
          renderTodaySheet();
        }
      });
    }
  }

  function getExclusiveBlocker(supp, takenSet) {
    if (!supp.exclusiveWith || supp.exclusiveWith.length === 0) return null;
    for (const partnerId of supp.exclusiveWith) {
      if (takenSet.has(partnerId) && !takenSet.has(supp.id)) {
        return {
          partnerId,
          partner: findSupplement(partnerId),
          reason: supp.exclusiveReason || `כבר נלקח היום תוסף מקביל (${partnerId})`
        };
      }
    }
    return null;
  }

  function isTimingCompatible(supp, timeId, stomachId) {
    if (stomachId === "empty" && supp.stomach === "full") {
      return { ok: false, reason: "דורש קיבה מלאה" };
    }
    if (stomachId === "full" && supp.stomach === "empty") {
      return { ok: false, reason: "עדיף על קיבה ריקה" };
    }
    if (timeId) {
      if (supp.avoidTimes && supp.avoidTimes.includes(timeId)) {
        return { ok: false, reason: "עדיף בשעות היום" };
      }
      if (!supp.bestTimes.includes(timeId)) {
        return { ok: false, reason: "מתאים יותר לשעה אחרת" };
      }
    }
    return { ok: true, reason: "" };
  }

  /**
   * Pure filtering & hard exclusion engine.
   * Guarantees:
   * - Active IBS flare hides all avoid_flare items from nowList & laterList
   * - Taking Zinc Swanson hides Magnesium Life (and vice versa)
   */
  function evaluateSupplements(params = {}) {
    const selectedSymptoms = params.selectedSymptoms || state.selectedSymptoms;
    const selectedTime = params.selectedTime !== undefined ? params.selectedTime : state.selectedTime;
    const selectedStomach = params.selectedStomach || state.selectedStomach;
    const gutMode = params.gutMode || getEffectiveGutMode();
    const statinMode = params.statinMode !== undefined ? params.statinMode : state.statinMode;
    const takenSet = params.takenSet || getTakenTodaySet();

    const hasSymptoms = selectedSymptoms.size > 0;
    const hasTiming = Boolean(selectedTime) || selectedStomach !== "any";
    const flareActive = gutMode === "flare_ibs" || selectedSymptoms.has("ibs_flare");
    const cholesterolActive = selectedSymptoms.has("high_cholesterol");

    const nowList = [];
    const laterList = [];
    const excludedList = [];

    SUPPLEMENTS.forEach((supp) => {
      const matchedSymptomIds = hasSymptoms
        ? supp.symptoms.filter((sid) => selectedSymptoms.has(sid))
        : [];
      const matchesSymptom = !hasSymptoms || matchedSymptomIds.length > 0;
      const shouldShowExcluded =
        matchesSymptom &&
        (hasSymptoms || !hasTiming || isTimingCompatible(supp, selectedTime, selectedStomach).ok);

      // Hard rule 1: Active IBS flare hides avoid_flare supplements
      if (flareActive && supp.ibsStatus === "avoid_flare") {
        if (shouldShowExcluded) {
          excludedList.push({
            supp,
            reason: supp.ibsFlareReason || "מומלץ להמתין עד להרגעת המעי בהתלקחות IBS.",
            category: "ibs"
          });
        }
        return;
      }

      // Hard rule 2: Statin mode hides CYP3A4/P-gp inhibitors (curcumin with bioperine, quercetin)
      if (statinMode && supp.cholesterolProfile && supp.cholesterolProfile.statinCaution) {
        if (shouldShowExcluded) {
          excludedList.push({
            supp,
            reason:
              supp.cholesterolProfile.statinReason ||
              "מעכב CYP3A4 / P-gp ועלול לשנות רמות סטטינים בדם — דורש אישור רופא.",
            category: "statin"
          });
        }
        return;
      }

      // Hard rule 3: Daily mutual exclusion (Zinc Swanson <-> Magnesium Life)
      const blocker = getExclusiveBlocker(supp, takenSet);
      if (blocker) {
        if (shouldShowExcluded) {
          excludedList.push({
            supp,
            reason: blocker.reason,
            category: "conflict"
          });
        }
        return;
      }

      if (!matchesSymptom) return;

      const timing = isTimingCompatible(supp, selectedTime, selectedStomach);
      const entry = { supp, matchedSymptomIds, timing };
      if (timing.ok) {
        nowList.push(entry);
      } else if (hasSymptoms) {
        laterList.push(entry);
      }
    });

    // Stable sorting: in cholesterol mode prioritize cholesterol tier (1 -> 2 -> 3),
    // then helpful IBS items in IBS modes, then match count, then original order.
    // Never re-sort by isTaken so tapping "לקחתי היום" does not teleport cards under the thumb.
    const ibsRank = { helpful: 3, neutral: 2, caution: 1, avoid_flare: 0 };
    const prioritizeIbs = flareActive || gutMode === "calm_ibs";
    const originalIndex = new Map(SUPPLEMENTS.map((s, idx) => [s.id, idx]));

    const sortEntries = (a, b) => {
      if (cholesterolActive) {
        const tierA = a.supp.cholesterolProfile ? a.supp.cholesterolProfile.tier : 99;
        const tierB = b.supp.cholesterolProfile ? b.supp.cholesterolProfile.tier : 99;
        if (tierA !== tierB) {
          return tierA - tierB;
        }
      }
      if (prioritizeIbs && ibsRank[b.supp.ibsStatus] !== ibsRank[a.supp.ibsStatus]) {
        return ibsRank[b.supp.ibsStatus] - ibsRank[a.supp.ibsStatus];
      }
      if (b.matchedSymptomIds.length !== a.matchedSymptomIds.length) {
        return b.matchedSymptomIds.length - a.matchedSymptomIds.length;
      }
      return (originalIndex.get(a.supp.id) || 0) - (originalIndex.get(b.supp.id) || 0);
    };

    nowList.sort(sortEntries);
    laterList.sort(sortEntries);

    return { nowList, laterList, excludedList, flareActive, cholesterolActive, hasSymptoms };
  }

  function getStomachBadge(stomach) {
    if (stomach === "empty") return { text: "קיבה ריקה", cls: "tag-amber" };
    if (stomach === "full") return { text: "עם אוכל", cls: "tag-accent" };
    return { text: "גמיש", cls: "" };
  }

  function renderHeaderKPIs() {
    const takenCountEl = document.getElementById("kpi-taken-today");
    if (takenCountEl) {
      takenCountEl.textContent = String(getTakenTodaySet().size);
    }
  }

  function applyPreset(presetId) {
    const collapseDrawerOnMobile = () => {
      const drawer = document.getElementById("filters-drawer");
      if (drawer && window.innerWidth <= 768) {
        drawer.open = false;
      }
    };

    if (presetId === "right_now") {
      if (state.activePreset === "right_now") {
        state.activePreset = null;
        state.selectedSymptoms.clear();
        state.selectedTime = null;
        state.selectedStomach = "any";
      } else {
        const slotId = getCurrentTimeSlot();
        const opt = TIME_OPTIONS.find((t) => t.id === slotId);
        state.activePreset = "right_now";
        state.selectedSymptoms.clear();
        state.selectedTime = slotId;
        state.selectedStomach = opt ? opt.autoStomach : "any";
        collapseDrawerOnMobile();
      }
      renderControls();
      renderResults();
      return;
    }

    const preset = QUICK_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;

    if (state.activePreset === preset.id) {
      state.activePreset = null;
      state.selectedSymptoms.clear();
      state.selectedTime = null;
      state.selectedStomach = "any";
      if (preset.id === "ibs_day") {
        state.gutMode = state.baseGutMode;
      }
    } else {
      state.activePreset = preset.id;
      state.selectedSymptoms = new Set(preset.symptoms);
      state.selectedTime = preset.time;
      state.selectedStomach = preset.stomach;
      if (state.selectedSymptoms.has("ibs_flare")) {
        if (state.gutMode !== "flare_ibs") {
          state.baseGutMode = state.gutMode;
        }
        state.gutMode = "flare_ibs";
      }
      collapseDrawerOnMobile();
    }
    renderControls();
    renderResults();
    renderSchedule();
  }

  function renderGutSegmented() {
    const effective = getEffectiveGutMode();
    document.querySelectorAll(".gut-btn").forEach((btn) => {
      const mode = btn.dataset.gut;
      const isSelected = mode === effective;
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-checked", isSelected ? "true" : "false");
    });
  }

  function renderActiveFiltersBar() {
    const bar = document.getElementById("active-filters-bar");
    if (!bar) return;

    const chips = [];
    state.selectedSymptoms.forEach((sid) => {
      const sym = SYMPTOMS.find((s) => s.id === sid);
      if (sym) {
        chips.push({
          label: sym.label,
          onRemove: () => {
            state.activePreset = null;
            state.selectedSymptoms.delete(sid);
            if (sid === "ibs_flare" && state.gutMode === "flare_ibs") {
              state.gutMode = state.baseGutMode;
            }
            renderControls();
            renderResults();
            renderSchedule();
          }
        });
      }
    });

    if (state.selectedTime) {
      const lbl = getTimeSlotLabel(state.selectedTime);
      if (lbl) {
        chips.push({
          label: `זמן: ${lbl}`,
          onRemove: () => {
            state.activePreset = null;
            state.selectedTime = null;
            renderControls();
            renderResults();
          }
        });
      }
    }

    if (state.selectedStomach !== "any") {
      const lbl = getStomachLabel(state.selectedStomach);
      if (lbl) {
        chips.push({
          label: `קיבה: ${lbl}`,
          onRemove: () => {
            state.activePreset = null;
            state.selectedStomach = "any";
            renderControls();
            renderResults();
          }
        });
      }
    }

    bar.innerHTML = "";
    if (chips.length === 0) {
      bar.classList.add("hidden");
      return;
    }

    bar.classList.remove("hidden");
    chips.forEach((chip) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "active-chip";
      el.setAttribute("aria-label", `הסר סינון ${chip.label}`);
      el.innerHTML = `<span>${chip.label}</span><span class="chip-x" aria-hidden="true">×</span>`;
      el.addEventListener("click", chip.onRemove);
      bar.appendChild(el);
    });

    const clearAllBtn = document.createElement("button");
    clearAllBtn.type = "button";
    clearAllBtn.className = "link-btn active-clear-all";
    clearAllBtn.textContent = "נקה הכל";
    clearAllBtn.addEventListener("click", () => {
      state.activePreset = null;
      state.selectedSymptoms.clear();
      state.selectedTime = null;
      state.selectedStomach = "any";
      if (state.gutMode === "flare_ibs") {
        state.gutMode = state.baseGutMode;
      }
      renderControls();
      renderResults();
      renderSchedule();
    });
    bar.appendChild(clearAllBtn);
  }

  function renderControls() {
    renderGutSegmented();

    const presetsGrid = document.getElementById("presets-grid");
    presetsGrid.innerHTML = "";

    // Dynamic "Right now" preset first
    const nowSlotId = getCurrentTimeSlot();
    const nowLabel = getTimeSlotLabel(nowSlotId);
    const nowBtn = document.createElement("button");
    nowBtn.type = "button";
    const isNowSelected = state.activePreset === "right_now";
    nowBtn.className = "choice-btn preset-btn preset-now-btn" + (isNowSelected ? " is-selected" : "");
    nowBtn.textContent = `לפי השעה עכשיו (${nowLabel})`;
    nowBtn.setAttribute("aria-pressed", isNowSelected ? "true" : "false");
    nowBtn.addEventListener("click", () => applyPreset("right_now"));
    presetsGrid.appendChild(nowBtn);

    QUICK_PRESETS.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isSelected = state.activePreset === p.id;
      btn.className = "choice-btn preset-btn" + (isSelected ? " is-selected" : "");
      btn.textContent = p.label;
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      btn.addEventListener("click", () => applyPreset(p.id));
      presetsGrid.appendChild(btn);
    });

    const symptomsGrid = document.getElementById("symptoms-grid");
    symptomsGrid.innerHTML = "";
    SYMPTOMS.forEach((sym) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isSelected = state.selectedSymptoms.has(sym.id);
      btn.className = "choice-btn" + (isSelected ? " is-selected" : "");
      btn.textContent = sym.label;
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      btn.addEventListener("click", () => {
        state.activePreset = null;
        if (isSelected) {
          state.selectedSymptoms.delete(sym.id);
          if (sym.id === "ibs_flare" && state.gutMode === "flare_ibs") {
            state.gutMode = state.baseGutMode;
          }
        } else {
          state.selectedSymptoms.add(sym.id);
          if (sym.id === "ibs_flare") {
            if (state.gutMode !== "flare_ibs") {
              state.baseGutMode = state.gutMode;
            }
            state.gutMode = "flare_ibs";
          }
        }
        renderControls();
        renderResults();
        renderSchedule();
      });
      symptomsGrid.appendChild(btn);
    });

    const timeGrid = document.getElementById("time-grid");
    timeGrid.innerHTML = "";
    TIME_OPTIONS.forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isSelected = state.selectedTime === t.id;
      btn.className = "choice-btn" + (isSelected ? " is-selected" : "");
      btn.textContent = t.label;
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      btn.addEventListener("click", () => {
        state.activePreset = null;
        if (isSelected) {
          state.selectedTime = null;
          state.selectedStomach = "any";
        } else {
          state.selectedTime = t.id;
          state.selectedStomach = t.autoStomach;
        }
        renderControls();
        renderResults();
      });
      timeGrid.appendChild(btn);
    });

    const stomachGrid = document.getElementById("stomach-grid");
    stomachGrid.innerHTML = "";
    STOMACH_OPTIONS.forEach((st) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isSelected = state.selectedStomach === st.id;
      btn.className = "choice-btn" + (isSelected ? " is-selected" : "");
      btn.textContent = st.label;
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      btn.addEventListener("click", () => {
        state.activePreset = null;
        state.selectedStomach = st.id;
        renderControls();
        renderResults();
      });
      stomachGrid.appendChild(btn);
    });

    const filterBadge = document.getElementById("filters-summary-badge");
    const activeParts = [];
    if (state.selectedSymptoms.size > 0) activeParts.push(`${state.selectedSymptoms.size} תסמינים`);
    if (state.selectedTime) {
      const lbl = getTimeSlotLabel(state.selectedTime);
      if (lbl) activeParts.push(lbl);
    }
    if (state.selectedStomach !== "any") {
      const lbl = getStomachLabel(state.selectedStomach);
      if (lbl) activeParts.push(lbl);
    }
    filterBadge.textContent = activeParts.length > 0 ? activeParts.join(" · ") : "ללא סינון";

    renderActiveFiltersBar();
  }

  function addAlert(container, cls, strongText, bodyText) {
    const box = document.createElement("div");
    box.className = `alert-box ${cls}`;
    const strong = document.createElement("strong");
    strong.textContent = strongText;
    box.appendChild(strong);
    box.appendChild(document.createTextNode(" " + bodyText));
    container.appendChild(box);
  }

  function renderAlerts(nowList, laterList, flareActive) {
    const container = document.getElementById("alerts-container");
    container.innerHTML = "";
    const taken = getTakenTodaySet();
    const visibleIds = new Set([...nowList, ...laterList].map((x) => x.supp.id));
    const nowIds = nowList.map((x) => x.supp.id);

    // 1. Active IBS flare banner
    if (flareActive) {
      addAlert(
        container,
        "alert-info",
        "מצב התלקחות IBS פעיל:",
        "כורכומין עם ביופרין, ויטמין C גבוה, קריאטין ומגנזיום+אבץ הוסתרו אוטומטית מהמלצות היום. פירוט למטה ב\"הוסתרו אוטומטית\"."
      );
    }

    // 1b. High cholesterol & statins clinical guidance
    const cholesterolActive = state.selectedSymptoms.has("high_cholesterol");
    if (cholesterolActive) {
      if (state.statinMode) {
        addAlert(
          container,
          "alert-info",
          "מצב סטטינים פעיל:",
          "כורכומין עם ביופרין וקוורצטין הוסתרו אוטומטית (עיכוב CYP3A4/P-gp). פרוביוטיקה, אומגה 3, ויטמין C (במעי רגוע), מגנזיום ו-D3 זמינים בהתאם למצב המעי."
        );
      } else {
        addAlert(
          container,
          "alert-warning",
          "בנטילת סטטינים (כגון אטורבסטטין / סימבסטטין):",
          "כורכומין עם ביופרין וקוורצטין מעכבים CYP3A4 ועלולים להעלות את רמת הסטטין בדם ולהגביר סיכון לכאבי שרירים — אם אתה נוטל סטטינים, הפעל את המתג למעלה."
        );
      }

      addAlert(
        container,
        "alert-neutral",
        "למה בטא-גלוקן הקיים לא מופיע כאן?",
        "התוסף שלך הוא בטא-גלוקן 1-3, 1-6 משמרים (200 מ\"ג) למערכת החיסון — להבדיל מבטא-גלוקן משיבולת שועל (3 גרם סיב מסיס), השפעתו על LDL זניחה."
      );

      addAlert(
        container,
        "alert-info",
        "שגרה מומלצת מהמלאי הקיים:",
        "בסיס יומי: פרוביוטיקה + אומגה 3 (+ D3). חיזוק ל-LDL ו-oxLDL במעי רגוע (וללא סטטינים): כורכומין 2–3× בשבוע, קוורצטין 3–5× וויטמין C 3–4×. התוספים תומכים בהפחתה מתונה ואינם מחליפים סיבים מסיסים בתזונה, פעילות גופנית ומעקב בדיקות דם."
      );
    } else if (state.statinMode) {
      addAlert(
        container,
        "alert-info",
        "מצב סטטינים פעיל:",
        "כורכומין עם ביופרין וקוורצטין מוסתרים אוטומטית למניעת התנגשות CYP3A4 עם תרופות לכולסטרול."
      );
    }

    // 2. Persistent cough medical check alert
    if (state.selectedSymptoms.has("cough_post_viral")) {
      addAlert(
        container,
        "alert-warning",
        "שיעול מתמשך מעל 2–3 שבועות אחרי וירוסים:",
        "התוספים תומכים בהתאוששות בלבד ואינם מחליפים בדיקת רופא ובדיקות דם (ספירת דם, ויטמין D, פריטין ו-B12)."
      );
    }

    // 3. Mutually exclusive Zinc choice alert ONLY when neither is taken yet and both are visible
    const neitherZincTaken = !taken.has("zinc_picolinate") && !taken.has("magnesium_life");
    if (neitherZincTaken && visibleIds.has("zinc_picolinate") && visibleIds.has("magnesium_life")) {
      addAlert(
        container,
        "alert-warning",
        "בחר אחד בלבד להיום:",
        "אבץ פיקולינט (Swanson) או מגנזיום+אבץ (Life) — סימון אחד מהם יסתיר אוטומטית את השני."
      );
    }

    // 4. CYP3A4 / additive mild blood thinning notice
    const hasCurcumin = visibleIds.has("curcumin") || taken.has("curcumin");
    const hasQuercetin = visibleIds.has("quercetin") || taken.has("quercetin");
    const hasOmega = visibleIds.has("omega_3") || taken.has("omega_3");
    if (!flareActive && hasCurcumin && hasQuercetin) {
      const bloodNote = hasOmega
        ? " לשילוב עם אומגה 3 יש גם אפקט מדלל דם קל מצטבר — להפסיק 1–2 שבועות לפני ניתוח."
        : "";
      addAlert(
        container,
        "alert-caution",
        "מודעות לאנזימי כבד ותרופות:",
        `כורכומין עם ביופרין וקוורצטין מעכבים שניהם CYP3A4 ו-P-gp (הפרדת שעות אינה מונעת זאת באופן אמין) — לבדוק עם רופא או רוקח בנטילת תרופות מרשם.${bloodNote}`
      );
    }

    // 5. Collagen + Vitamin C overlap note on calm days
    if (!flareActive && (visibleIds.has("collagen") || taken.has("collagen")) && (visibleIds.has("vitamin_c") || taken.has("vitamin_c"))) {
      addAlert(
        container,
        "alert-neutral",
        "לתשומת לב (ויטמין C):",
        "קולגן כבר מכיל ויטמין C עדין — לקחת בחשבון כשמשלבים גם יחידת ויטמין C של 1,000 מ\"ג."
      );
    }

    // 6. Dynamic per-item IBS caution guidance for visible nowList items only (NEVER hardcoded skip copy)
    const effectiveGut = getEffectiveGutMode();
    if (effectiveGut !== "standard") {
      const cautionTips = [];
      if (nowIds.includes("omega_3")) {
        cautionTips.push("אומגה 3: באמצע ארוחה מוצקה");
      }
      if (nowIds.includes("zinc_picolinate")) {
        cautionTips.push("אבץ פיקולינט: אחרי ארוחה מלאה בלבד");
      }
      if (cautionTips.length > 0) {
        addAlert(container, "alert-caution", "דגש IBS לתוספים המוצגים:", cautionTips.join(" · ") + ".");
      }
    }
  }

  function fixRtlRanges(text) {
    if (!text) return "";
    return String(text).replace(
      /\d[\d,.]*\s*[–-]\s*\d[\d,.]*×?/g,
      (m) => `<span class="ltr-num">${m}</span>`
    );
  }

  function buildSupplementCard(supp, options = {}) {
    const takenSet = getTakenTodaySet();
    const isTaken = takenSet.has(supp.id);
    const stomachBadge = getStomachBadge(supp.stomach);
    const effectiveGut = getEffectiveGutMode();
    const showIbs = effectiveGut !== "standard";
    const isExpanded = state.expandAll || state.expandedCards.has(supp.id);

    const card = document.createElement("article");
    card.className = "supp-card" + (isTaken ? " is-taken" : "") + (options.isLater ? " is-later" : "");

    const matchedLabels = (options.matchedSymptomIds || [])
      .map((sid) => SYMPTOMS.find((s) => s.id === sid)?.label)
      .filter(Boolean);

    const ibsTagCls =
      supp.ibsStatus === "helpful"
        ? "tag-accent"
        : supp.ibsStatus === "caution"
        ? "tag-amber"
        : "";

    const showIbsTag = showIbs && supp.ibsStatus !== "neutral" && supp.ibsTag;
    const chol = options.showCholesterol ? supp.cholesterolProfile : null;
    const cholTierCls = chol
      ? chol.tier === 1
        ? "tag-tier-1"
        : chol.tier === 2
        ? "tag-tier-2"
        : "tag-tier-3"
      : "";
    const cholTargetsHtml = chol
      ? chol.targets.map((t) => `<span class="chol-metric-pill">${t}</span>`).join("")
      : "";

    const synergiesHtml = (supp.synergies || []).map((x) => `<li>${x}</li>`).join("");
    const conflictsHtml = (supp.conflicts || []).map((x) => `<li>${x}</li>`).join("");

    card.innerHTML = `
      <div>
        <div class="card-top">
          <div class="card-title-wrap">
            <h4 class="card-title">${supp.name}</h4>
            <div class="card-serving">${fixRtlRanges(supp.servingRule)} · ${fixRtlRanges(supp.dosePerUnit)}</div>
          </div>
          <div class="tags-col">
            ${chol ? `<span class="tag ${cholTierCls}">${chol.tierLabel}</span>` : ""}
            <span class="tag ${stomachBadge.cls}">${stomachBadge.text}</span>
            ${showIbsTag ? `<span class="tag ${ibsTagCls}">${supp.ibsTag}</span>` : ""}
          </div>
        </div>

        ${
          chol
            ? `<div class="chol-box">
                <div class="chol-metrics-row">${cholTargetsHtml}${chol.statinCaution ? `<span class="chol-metric-pill is-statin-warn">זהירות בסטטינים</span>` : ""}</div>
                <p class="chol-summary">${fixRtlRanges(chol.summary)}</p>
              </div>`
            : `<p class="card-short-summary">${fixRtlRanges(supp.shortSummary)}</p>`
        }
        ${
          matchedLabels.length > 0
            ? `<div class="card-match-line"><strong>מתאים ל:</strong> ${matchedLabels.join(" · ")}</div>`
            : ""
        }
        ${
          options.laterReason
            ? `<div class="mt-sm"><span class="tag tag-danger">${options.laterReason}</span></div>`
            : options.clockHint
            ? `<div class="mt-sm"><span class="tag tag-amber">לא לשעה זו: ${options.clockHint}</span></div>`
            : ""
        }

        <details class="science-details" ${isExpanded ? "open" : ""}>
          <summary>הרחב מידע מדעי, IBS והתנגשויות</summary>
          <div class="science-body">
            <div><strong>מותג והנחיה:</strong> ${supp.brand} — ${fixRtlRanges(supp.howToTake)}</div>
            <div class="ibs-note-box ibs-note-${supp.ibsStatus === "avoid_flare" ? "caution" : supp.ibsStatus}"><strong>התאמה ל-IBS:</strong> ${fixRtlRanges(supp.ibsNote)}</div>
            <div><strong>מדע וביולוגיה:</strong> ${fixRtlRanges(supp.scienceMechanism)}</div>
            <div><strong>נטורופתיה:</strong> ${fixRtlRanges(supp.naturopathicView)}</div>
            ${synergiesHtml ? `<div><strong>שילובים מועילים:</strong><ul>${fixRtlRanges(synergiesHtml)}</ul></div>` : ""}
            ${conflictsHtml ? `<div><strong>התנגשויות והפרדות:</strong><ul>${fixRtlRanges(conflictsHtml)}</ul></div>` : ""}
            <div class="muted">${fixRtlRanges(supp.notes)}</div>
          </div>
        </details>
      </div>

      <div class="card-footer">
        <div class="freq-meta">${fixRtlRanges(supp.shortFreq)}</div>
        <button type="button" class="btn ${isTaken ? "btn-taken" : "btn-primary"} take-btn" aria-pressed="${isTaken ? "true" : "false"}">
          ${isTaken ? "נלקח היום ✓" : "לקחתי היום"}
        </button>
      </div>
    `;

    const detailsEl = card.querySelector(".science-details");
    detailsEl.addEventListener("toggle", () => {
      if (detailsEl.open) {
        state.expandedCards.add(supp.id);
      } else {
        state.expandedCards.delete(supp.id);
      }
    });

    card.querySelector(".take-btn").addEventListener("click", () => {
      toggleTakenToday(supp.id);
    });

    return card;
  }

  function renderResults() {
    const hasSymptoms = state.selectedSymptoms.size > 0;
    const hasTiming = Boolean(state.selectedTime) || state.selectedStomach !== "any";

    const resultsTitle = document.getElementById("results-title");
    const resultsMeta = document.getElementById("results-meta");
    const nowContainer = document.getElementById("results-now");
    const laterWrap = document.getElementById("results-later-wrap");
    const laterContainer = document.getElementById("results-later");
    const excludedWrap = document.getElementById("excluded-wrap");
    const excludedCount = document.getElementById("excluded-count");
    const excludedListEl = document.getElementById("excluded-list");

    const { nowList, laterList, excludedList, flareActive, cholesterolActive } = evaluateSupplements();

    const cholBar = document.getElementById("cholesterol-context-bar");
    const statinBtn = document.getElementById("statin-mode-toggle");
    if (cholBar) {
      cholBar.classList.toggle("hidden", !cholesterolActive && !state.statinMode);
    }
    if (statinBtn) {
      statinBtn.classList.toggle("is-active", state.statinMode);
      statinBtn.setAttribute("aria-checked", state.statinMode ? "true" : "false");
    }

    nowContainer.innerHTML = "";
    laterContainer.innerHTML = "";

    if (!hasSymptoms && !hasTiming) {
      resultsTitle.textContent = flareActive ? "מתאימים להיום (התלקחות IBS)" : "תוספים זמינים להיום";
      resultsMeta.textContent = `${nowList.length} תוספים מוצגים`;
    } else if (cholesterolActive && !hasTiming) {
      resultsTitle.textContent = "תוספים מתאימים לכולסטרול גבוה (מדורגים לפי עדיפות)";
      resultsMeta.textContent = `${nowList.length} מתוך 13 תוספים קיימים · ממוין מעדיפות 1 ל-3`;
    } else if (hasSymptoms && !hasTiming) {
      resultsTitle.textContent = "מתאים לתסמין (לפי שעות היום)";
      resultsMeta.textContent = `${nowList.length} תוספים מתאימים · לא מסונן לפי שעה`;
    } else {
      resultsTitle.textContent = "מומלץ עכשיו";
      resultsMeta.textContent = `${nowList.length} תוספים מתאימים`;
    }

    const realClockSlot = getCurrentTimeSlot();

    if (nowList.length === 0) {
      nowContainer.innerHTML = `<div class="empty-state">אין תוסף שתואם בדיוק גם לתסמין, למצב המעי וגם לתזמון שנבחר. בדוק למטה או אפס סינונים.</div>`;
    } else {
      nowList.forEach((item) => {
        let clockHint = "";
        if (!hasTiming) {
          const clockCompat = isTimingCompatible(item.supp, realClockSlot, "any");
          if (!clockCompat.ok) {
            clockHint = clockCompat.reason;
          }
        }
        nowContainer.appendChild(
          buildSupplementCard(item.supp, {
            matchedSymptomIds: item.matchedSymptomIds,
            isLater: false,
            clockHint,
            showCholesterol: cholesterolActive
          })
        );
      });
    }

    if (laterList.length > 0 && hasTiming) {
      laterWrap.classList.remove("hidden");
      laterList.forEach((item) => {
        laterContainer.appendChild(
          buildSupplementCard(item.supp, {
            matchedSymptomIds: item.matchedSymptomIds,
            isLater: true,
            laterReason: item.timing.reason,
            showCholesterol: cholesterolActive
          })
        );
      });
    } else {
      laterWrap.classList.add("hidden");
    }

    // Automatically hidden items disclosure (NEVER recommendation cards, NO take buttons)
    excludedListEl.innerHTML = "";
    if (excludedList.length > 0) {
      excludedWrap.classList.remove("hidden");
      excludedCount.textContent = String(excludedList.length);
      excludedList.forEach(({ supp, reason, category }) => {
        const li = document.createElement("li");
        li.className = `excluded-item is-${category}`;
        const label =
          category === "conflict"
            ? "כפילות"
            : category === "statin"
            ? "סטטינים (CYP3A4)"
            : "התלקחות IBS";
        const tagCls = category === "ibs" ? "tag-amber" : "tag-danger";
        li.innerHTML = `
          <div class="excluded-item-head">
            <strong>${supp.name}</strong>
            <span class="tag ${tagCls}">${label}</span>
          </div>
          <p class="excluded-item-reason">${reason}</p>
        `;
        excludedListEl.appendChild(li);
      });
    } else {
      excludedWrap.classList.add("hidden");
      excludedCount.textContent = "0";
    }

    renderAlerts(nowList, laterList, flareActive);
  }

  function isCurrentScheduleBlock(block, hour = new Date().getHours()) {
    if (!Array.isArray(block.hours)) return false;
    const [start, end] = block.hours;
    if (block.id === "evening_bedtime" && (hour >= 17 || hour < 5)) {
      return true;
    }
    return hour >= start && hour < end;
  }

  function renderSchedule() {
    const container = document.getElementById("schedule-list");
    const noteEl = document.getElementById("schedule-ibs-note");
    if (!container) return;

    const taken = getTakenTodaySet();
    const flareActive = isFlareActive();

    if (noteEl) {
      const notes = [];
      if (flareActive) {
        notes.push(
          "<strong>התאמה להתלקחות IBS:</strong> תוספים שמעמיסים על המעי (כורכומין, ויטמין C, קריאטין, מגנזיום+אבץ) הוסתרו מהלו\"ז הפעיל להיום."
        );
      }
      if (state.statinMode) {
        notes.push(
          "<strong>מצב סטטינים פעיל:</strong> כורכומין עם ביופרין וקוורצטין הוסתרו מהלו\"ז (עיכוב CYP3A4)."
        );
      }
      if (notes.length > 0) {
        noteEl.classList.remove("hidden");
        noteEl.innerHTML = notes.join("<br />");
      } else {
        noteEl.classList.add("hidden");
      }
    }

    container.innerHTML = "";
    const nowHour = new Date().getHours();

    DAILY_SCHEDULE.forEach((block) => {
      const slotEl = document.createElement("section");
      const isNow = isCurrentScheduleBlock(block, nowHour);
      slotEl.className = "schedule-slot" + (isNow ? " is-now" : "");

      const visibleEntries = block.items.filter((entry) => {
        const supp = findSupplement(entry.id);
        if (!supp) return false;
        if (flareActive && supp.ibsStatus === "avoid_flare") return false;
        if (state.statinMode && supp.cholesterolProfile && supp.cholesterolProfile.statinCaution) {
          return false;
        }
        return true;
      });

      const itemsContainer = document.createElement("div");
      itemsContainer.className = "slot-items";

      if (visibleEntries.length === 0) {
        itemsContainer.innerHTML = `<div class="muted slot-empty">אין תוספים מומלצים בחלון זמן זה במצב התלקחות IBS.</div>`;
      } else {
        visibleEntries.forEach((entry) => {
          const supp = findSupplement(entry.id);
          const isTaken = taken.has(supp.id);
          const blocker = getExclusiveBlocker(supp, taken);

          const itemEl = document.createElement("div");
          itemEl.className =
            "slot-item" + (isTaken ? " is-taken" : "") + (blocker ? " is-blocked" : "");

          const infoDiv = document.createElement("div");
          infoDiv.className = "slot-item-info";
          infoDiv.innerHTML = `
            <div class="slot-item-name">${supp.name}</div>
            <div class="slot-item-sub">${blocker ? blocker.reason : entry.note}</div>
          `;
          itemEl.appendChild(infoDiv);

          const btn = document.createElement("button");
          btn.type = "button";
          if (blocker) {
            btn.className = "btn btn-sm btn-blocked";
            btn.disabled = true;
            btn.textContent = "מוסתר";
          } else {
            btn.className = `btn btn-sm ${isTaken ? "btn-taken" : "btn-primary"} slot-take-btn`;
            btn.textContent = isTaken ? "נלקח ✓" : "לקחתי";
            btn.setAttribute("aria-pressed", isTaken ? "true" : "false");
            btn.addEventListener("click", () => toggleTakenToday(supp.id));
          }
          itemEl.appendChild(btn);

          itemsContainer.appendChild(itemEl);
        });
      }

      slotEl.innerHTML = `
        <div class="slot-header">
          <div class="slot-title-row">
            <h3>${block.slot}</h3>
            ${isNow ? `<span class="tag tag-accent">עכשיו</span>` : ""}
          </div>
          <span class="muted">${block.hint}</span>
        </div>
      `;
      slotEl.appendChild(itemsContainer);
      container.appendChild(slotEl);
    });

    const intGrid = document.getElementById("interactions-grid");
    if (intGrid) {
      const labelMap = {
        conflict: "התנגשות / התוויה",
        caution: "זהירות / הפרדה",
        synergy: "שילוב מועיל"
      };
      intGrid.innerHTML = INTERACTIONS_GUIDE.map(
        (item) => `
          <article class="interaction-card is-${item.type}">
            <div class="interaction-type">${labelMap[item.type]}</div>
            <div class="interaction-title">${item.title}</div>
            <div class="interaction-detail">${item.detail}</div>
          </article>
        `
      ).join("");
    }
  }

  function renderRotation() {
    const bucketsEl = document.getElementById("rotation-buckets");
    if (!bucketsEl) return;
    bucketsEl.innerHTML = "";

    WEEKLY_ROTATION.forEach((group) => {
      const sec = document.createElement("section");
      sec.className = "schedule-slot";

      const itemsHtml = group.items
        .map((entry) => {
          const supp = findSupplement(entry.id);
          if (!supp) return "";
          const count = getWeeklyCount(supp.id);
          const minTarget = Number((entry.weeklyTarget || "0").split("–")[0]) || 0;
          const isMet = count >= minTarget && count > 0;
          return `
            <div class="slot-item rotation-item">
              <div class="slot-item-info">
                <div class="slot-item-name">${supp.name}</div>
                <div class="slot-item-sub">${fixRtlRanges(entry.plan)}</div>
              </div>
              <span class="tag weekly-badge ${isMet ? "tag-accent" : ""}">
                השבוע: <span class="ltr-num">${count}× / ${entry.weeklyTarget}</span>
              </span>
            </div>
          `;
        })
        .join("");

      sec.innerHTML = `
        <div class="slot-header">
          <h3>${group.title}</h3>
          <span class="muted">${group.subtitle}</span>
        </div>
        <div class="slot-items">${itemsHtml}</div>
      `;
      bucketsEl.appendChild(sec);
    });

    const refTable = document.getElementById("reference-table");
    const rows = SUPPLEMENTS.map(
      (s) => `
        <tr>
          <td>
            <strong>${s.name}</strong>
            <div class="muted">${s.brand}</div>
          </td>
          <td>
            <div><strong>${fixRtlRanges(s.servingRule)}</strong> (${fixRtlRanges(s.dosePerUnit)})</div>
          </td>
          <td><strong>${fixRtlRanges(s.shortFreq)}</strong></td>
          <td class="muted">${fixRtlRanges(s.shortSummary)}</td>
        </tr>
      `
    ).join("");

    refTable.innerHTML = `
      <table class="inv-table">
        <thead>
          <tr>
            <th>תוסף ומותג</th>
            <th>מינון לנטילה</th>
            <th>תדירות שבועית</th>
            <th>תפקיד עיקרי</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function switchTab(target) {
    if (!["advisor", "schedule", "rotation"].includes(target)) return;
    state.activeTab = target;

    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tab === target);
    });

    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("is-active", p.id === `tab-${target}`);
    });

    window.scrollTo(0, 0);
  }

  function isTodaySheetOpen() {
    const sheet = document.getElementById("today-sheet");
    return Boolean(sheet && !sheet.classList.contains("hidden"));
  }

  function renderTodaySheet() {
    const body = document.getElementById("today-sheet-body");
    const sub = document.getElementById("today-sheet-subtitle");
    const resetBtn = document.getElementById("reset-today-btn");
    if (!body || !sub || !resetBtn) return;

    const taken = Array.from(getTakenTodaySet());
    sub.textContent =
      taken.length === 0
        ? "לא סומנו תוספים היום"
        : `${taken.length} תוספים סומנו להיום (${getTodayKey()})`;

    state.resetConfirmPending = false;
    resetBtn.textContent = "אפס יום";
    resetBtn.classList.remove("btn-danger-outline");
    resetBtn.disabled = taken.length === 0;

    if (taken.length === 0) {
      body.innerHTML = `<div class="empty-state">עדיין לא סימנת תוספים שנלקחו היום.</div>`;
      return;
    }

    body.innerHTML = "";
    taken.forEach((id) => {
      const supp = findSupplement(id);
      if (!supp) return;
      const row = document.createElement("div");
      row.className = "today-item-row";
      row.innerHTML = `
        <div>
          <strong>${supp.name}</strong>
          <div class="muted">${supp.servingRule} · ${supp.dosePerUnit}</div>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" aria-label="הסר ${supp.name}">הסר</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        toggleTakenToday(supp.id);
      });
      body.appendChild(row);
    });
  }

  function openSheet(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("hidden");
    document.body.classList.add("sheet-open");
  }

  function closeSheet(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("hidden");
    if (
      document.getElementById("today-sheet")?.classList.contains("hidden") &&
      document.getElementById("ios-install-modal")?.classList.contains("hidden")
    ) {
      document.body.classList.remove("sheet-open");
    }
  }

  function isStandaloneMode() {
    return (
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
    );
  }

  function isIosSafari() {
    const ua = window.navigator.userAgent || "";
    const isIOS = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    return isIOS && isSafari;
  }

  function setupPwa() {
    // Service Worker registration
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("./sw.js")
          .then((reg) => reg.update())
          .catch(() => {
            // Non-fatal in restricted contexts
          });
      });
    }

    // Online / Offline indicator
    const offlineBanner = document.getElementById("offline-banner");
    const syncOnlineStatus = () => {
      if (!offlineBanner) return;
      offlineBanner.classList.toggle("hidden", navigator.onLine);
    };
    window.addEventListener("online", syncOnlineStatus);
    window.addEventListener("offline", syncOnlineStatus);
    syncOnlineStatus();

    // Install prompt handling (Android Chrome / Desktop + iOS Safari guide)
    const installBtn = document.getElementById("install-app-btn");
    if (!installBtn) return;

    if (!isStandaloneMode() && isIosSafari()) {
      installBtn.classList.remove("hidden");
    }

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      state.deferredInstallPrompt = event;
      if (!isStandaloneMode()) {
        installBtn.classList.remove("hidden");
      }
    });

    window.addEventListener("appinstalled", () => {
      state.deferredInstallPrompt = null;
      installBtn.classList.add("hidden");
      showToast("האפליקציה הותקנה למסך הבית");
    });

    installBtn.addEventListener("click", async () => {
      if (state.deferredInstallPrompt) {
        state.deferredInstallPrompt.prompt();
        try {
          await state.deferredInstallPrompt.userChoice;
        } finally {
          state.deferredInstallPrompt = null;
          installBtn.classList.add("hidden");
        }
      } else if (isIosSafari()) {
        openSheet("ios-install-modal");
      }
    });
  }

  function bindTabs() {
    document.querySelectorAll("[data-tab]").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        switchTab(tabBtn.dataset.tab);
      });
    });
  }

  function bindActions() {
    // Gut Mode Segmented Control
    document.querySelectorAll(".gut-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.gut;
        state.activePreset = null;
        if (mode === "calm_ibs" || mode === "standard") {
          state.gutMode = mode;
          state.baseGutMode = mode;
          state.selectedSymptoms.delete("ibs_flare");
        } else if (mode === "flare_ibs") {
          if (state.gutMode !== "flare_ibs") {
            state.baseGutMode = state.gutMode;
          }
          state.gutMode = "flare_ibs";
        }
        saveState();
        vibrateLight();
        renderControls();
        renderResults();
        renderSchedule();
      });
    });

    document.getElementById("statin-mode-toggle")?.addEventListener("click", () => {
      state.statinMode = !state.statinMode;
      saveState();
      vibrateLight();
      renderResults();
      renderSchedule();
      showToast(
        state.statinMode
          ? "מצב סטטינים הופעל — כורכומין וקוורצטין הוסתרו"
          : "מצב סטטינים כובה"
      );
    });

    document.getElementById("clear-symptoms-btn").addEventListener("click", () => {
      state.activePreset = null;
      state.selectedSymptoms.clear();
      if (state.gutMode === "flare_ibs") {
        state.gutMode = state.baseGutMode;
      }
      renderControls();
      renderResults();
      renderSchedule();
    });

    document.getElementById("clear-timing-btn").addEventListener("click", () => {
      state.activePreset = null;
      state.selectedTime = null;
      state.selectedStomach = "any";
      renderControls();
      renderResults();
    });

    const toggleAllBtn = document.getElementById("toggle-all-details-btn");
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", () => {
        state.expandAll = !state.expandAll;
        if (!state.expandAll) {
          state.expandedCards.clear();
        }
        toggleAllBtn.textContent = state.expandAll ? "צמצם הכל -" : "הרחב הכל +";
        renderResults();
      });
    }

    // Today sheet bindings
    document.getElementById("open-today-btn")?.addEventListener("click", () => {
      renderTodaySheet();
      openSheet("today-sheet");
    });
    document.getElementById("close-today-sheet-btn")?.addEventListener("click", () => closeSheet("today-sheet"));
    document.getElementById("done-today-sheet-btn")?.addEventListener("click", () => closeSheet("today-sheet"));
    document.getElementById("today-sheet")?.addEventListener("click", (e) => {
      if (e.target.id === "today-sheet") closeSheet("today-sheet");
    });

    document.getElementById("reset-today-btn")?.addEventListener("click", () => {
      const btn = document.getElementById("reset-today-btn");
      if (!state.resetConfirmPending) {
        state.resetConfirmPending = true;
        btn.textContent = "לחץ שוב לאיפוס";
        btn.classList.add("btn-danger-outline");
        return;
      }
      const key = getTodayKey();
      const prevArr = Array.isArray(state.takenLog[key]) ? [...state.takenLog[key]] : [];
      state.takenLog[key] = [];
      state.resetConfirmPending = false;
      saveState();
      renderHeaderKPIs();
      renderResults();
      renderSchedule();
      renderRotation();
      renderTodaySheet();
      showToast("איפוס היום בוצע", () => {
        state.takenLog[key] = prevArr;
        saveState();
        renderHeaderKPIs();
        renderResults();
        renderSchedule();
        renderRotation();
        if (isTodaySheetOpen()) renderTodaySheet();
      });
    });

    // iOS Install modal bindings
    document.getElementById("close-ios-modal-btn")?.addEventListener("click", () => closeSheet("ios-install-modal"));
    document.getElementById("ok-ios-modal-btn")?.addEventListener("click", () => closeSheet("ios-install-modal"));
    document.getElementById("ios-install-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "ios-install-modal") closeSheet("ios-install-modal");
    });

    // Escape closes active sheet
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeSheet("today-sheet");
        closeSheet("ios-install-modal");
      }
    });

    // Toast Undo button
    document.getElementById("toast-undo-btn")?.addEventListener("click", () => {
      if (typeof state.lastUndoAction === "function") {
        const fn = state.lastUndoAction;
        state.lastUndoAction = null;
        fn();
      }
      document.getElementById("app-toast")?.classList.add("hidden");
      if (state.toastTimer) {
        clearTimeout(state.toastTimer);
        state.toastTimer = null;
      }
    });
  }

  function initResponsiveDrawer() {
    const drawer = document.getElementById("filters-drawer");
    if (drawer && window.innerWidth <= 768) {
      drawer.open = false;
    }
  }

  function applyUrlShortcuts() {
    const params = new URLSearchParams(window.location.search);
    const preset = params.get("preset");
    const tab = params.get("tab");
    if (preset && (preset === "right_now" || QUICK_PRESETS.some((p) => p.id === preset))) {
      applyPreset(preset);
    }
    if (tab && ["advisor", "schedule", "rotation"].includes(tab)) {
      switchTab(tab);
    }
  }

  function renderAll() {
    renderHeaderKPIs();
    renderControls();
    renderResults();
    renderSchedule();
    renderRotation();
  }

  // Expose read-only engine helper for automated verification
  window.__SUPPLEMENT_ENGINE__ = {
    evaluateSupplements,
    getCurrentTimeSlot,
    getEffectiveGutMode,
    getStateSnapshot: () => ({
      gutMode: state.gutMode,
      effectiveGutMode: getEffectiveGutMode(),
      statinMode: state.statinMode,
      selectedSymptoms: Array.from(state.selectedSymptoms),
      selectedTime: state.selectedTime,
      selectedStomach: state.selectedStomach,
      takenToday: Array.from(getTakenTodaySet())
    })
  };

  loadState();
  initResponsiveDrawer();
  bindTabs();
  bindActions();
  renderAll();
  applyUrlShortcuts();
  setupPwa();
})();

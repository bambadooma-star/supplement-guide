(() => {
  const STORAGE_KEY = "supplement_guide_state_v2";

  const state = {
    selectedSymptoms: new Set(),
    selectedTime: null,
    selectedStomach: "any",
    activePreset: null,
    ibsMode: true,
    activeTab: "advisor",
    takenLog: {},
    expandedCards: new Set(),
    expandAll: false
  };

  function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      state.takenLog = parsed.takenLog || {};
      if (typeof parsed.ibsMode === "boolean") {
        state.ibsMode = parsed.ibsMode;
      }
    } catch {
      state.takenLog = {};
    }
  }

  function saveState() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        takenLog: state.takenLog,
        ibsMode: state.ibsMode
      })
    );
  }

  function getTakenTodaySet() {
    const key = getTodayKey();
    const arr = state.takenLog[key] || [];
    return new Set(arr);
  }

  function toggleTakenToday(suppId) {
    const key = getTodayKey();
    const current = new Set(state.takenLog[key] || []);

    if (current.has(suppId)) {
      current.delete(suppId);
    } else {
      current.add(suppId);
    }

    state.takenLog[key] = Array.from(current);
    saveState();
    renderHeaderKPIs();
    renderResults();
  }

  function renderHeaderKPIs() {
    document.getElementById("kpi-total-types").textContent = SUPPLEMENTS.length;
    document.getElementById("kpi-taken-today").textContent = getTakenTodaySet().size;
  }

  function applyPreset(preset) {
    if (state.activePreset === preset.id) {
      state.activePreset = null;
      state.selectedSymptoms.clear();
      state.selectedTime = null;
      state.selectedStomach = "any";
    } else {
      state.activePreset = preset.id;
      state.selectedSymptoms = new Set(preset.symptoms);
      state.selectedTime = preset.time;
      state.selectedStomach = preset.stomach;
    }
    renderControls();
    renderResults();
  }

  function renderControls() {
    const ibsCheckbox = document.getElementById("ibs-mode-toggle");
    if (ibsCheckbox) {
      ibsCheckbox.checked = state.ibsMode;
    }

    const presetsGrid = document.getElementById("presets-grid");
    presetsGrid.innerHTML = "";
    QUICK_PRESETS.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isSelected = state.activePreset === p.id;
      btn.className = "choice-btn preset-btn" + (isSelected ? " is-selected" : "");
      btn.textContent = p.label;
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      btn.addEventListener("click", () => applyPreset(p));
      presetsGrid.appendChild(btn);
    });

    const symptomsGrid = document.getElementById("symptoms-grid");
    symptomsGrid.innerHTML = "";
    SYMPTOMS.forEach((sym) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn" + (state.selectedSymptoms.has(sym.id) ? " is-selected" : "");
      btn.textContent = sym.label;
      btn.setAttribute("aria-pressed", state.selectedSymptoms.has(sym.id) ? "true" : "false");
      btn.addEventListener("click", () => {
        state.activePreset = null;
        if (state.selectedSymptoms.has(sym.id)) {
          state.selectedSymptoms.delete(sym.id);
        } else {
          state.selectedSymptoms.add(sym.id);
        }
        renderControls();
        renderResults();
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
        state.selectedTime = isSelected ? null : t.id;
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
      const lbl = TIME_OPTIONS.find((x) => x.id === state.selectedTime)?.label;
      if (lbl) activeParts.push(lbl);
    }
    if (state.selectedStomach !== "any") {
      const lbl = STOMACH_OPTIONS.find((x) => x.id === state.selectedStomach)?.label;
      if (lbl) activeParts.push(lbl);
    }
    filterBadge.textContent = activeParts.length > 0 ? activeParts.join(" · ") : "ללא סינון";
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

  function getStomachBadge(stomach) {
    if (stomach === "empty") return { text: "קיבה ריקה", cls: "tag-amber" };
    if (stomach === "full") return { text: "עם אוכל", cls: "tag-accent" };
    return { text: "גמיש", cls: "" };
  }

  function renderAlerts(recommendedIds) {
    const container = document.getElementById("alerts-container");
    container.innerHTML = "";
    const taken = getTakenTodaySet();

    if (state.selectedSymptoms.has("cough_post_viral")) {
      const box = document.createElement("div");
      box.className = "alert-box alert-warning";
      box.innerHTML =
        "<strong>המלצה רפואית (שיעול 2+ שבועות אחרי וירוסים):</strong> התוספים תומכים בהתאוששות, אך חשוב להשלים בדיקת רופא (ריאות) ובדיקות דם (ויטמין D, פריטין, B12 ואבץ).";
      container.appendChild(box);
    }

    const hasZincSwanson = recommendedIds.includes("zinc_picolinate") || taken.has("zinc_picolinate");
    const hasMagLife = recommendedIds.includes("magnesium_life") || taken.has("magnesium_life");

    if (
      (recommendedIds.includes("zinc_picolinate") && hasMagLife) ||
      (recommendedIds.includes("magnesium_life") && hasZincSwanson)
    ) {
      const box = document.createElement("div");
      box.className = "alert-box alert-warning";
      box.innerHTML =
        "<strong>כפילות אבץ:</strong> אבץ Swanson (22 מ\"ג) ומגנזיום+אבץ של Life מכילים שניהם אבץ — אין ליטול באותו יום.";
      container.appendChild(box);
    }

    if (state.ibsMode && (state.selectedSymptoms.size > 0 || state.selectedTime || state.selectedStomach !== "any")) {
      const cautionItems = recommendedIds
        .map((id) => SUPPLEMENTS.find((s) => s.id === id))
        .filter((s) => s && s.ibsStatus === "caution");
      if (cautionItems.length > 0) {
        const names = cautionItems.map((s) => s.name).join(" · ");
        const box = document.createElement("div");
        box.className = "alert-box alert-caution";
        box.innerHTML = `<strong>דגש IBS:</strong> ${names} — רק עם ארוחה מוצקה (לדלג על כורכומין/ויטמין C בודד בימי שלשול פעיל).`;
        container.appendChild(box);
      }
    }
  }

  function buildSupplementCard(supp, options = {}) {
    const takenSet = getTakenTodaySet();
    const isTaken = takenSet.has(supp.id);
    const stomachBadge = getStomachBadge(supp.stomach);
    const showIbs = state.ibsMode || state.selectedSymptoms.has("ibs_flare");
    const isExpanded = state.expandAll || state.expandedCards.has(supp.id);

    const card = document.createElement("article");
    card.className = "supp-card" + (isTaken ? " is-taken" : "") + (options.isLater ? " is-later" : "");

    const matchedLabels = (options.matchedSymptomIds || [])
      .map((sid) => SYMPTOMS.find((s) => s.id === sid)?.label)
      .filter(Boolean);

    const ibsTagCls =
      supp.ibsStatus === "helpful" ? "tag-accent" : supp.ibsStatus === "caution" ? "tag-amber" : "";

    const synergiesHtml = (supp.synergies || []).map((x) => `<li>${x}</li>`).join("");
    const conflictsHtml = (supp.conflicts || []).map((x) => `<li>${x}</li>`).join("");

    card.innerHTML = `
      <div>
        <div class="card-top">
          <div>
            <h4 class="card-title">${supp.name}</h4>
            <div class="card-serving">${supp.servingRule} · ${supp.dosePerUnit}</div>
          </div>
          <div class="tags-col">
            <span class="tag ${stomachBadge.cls}">${stomachBadge.text}</span>
            ${showIbs && supp.ibsStatus !== "neutral" ? `<span class="tag ${ibsTagCls}">${supp.ibsTag}</span>` : ""}
          </div>
        </div>

        <p class="card-short-summary">${supp.shortSummary}</p>
        ${
          matchedLabels.length > 0
            ? `<div class="card-match-line"><strong>מתאים ל:</strong> ${matchedLabels.join(" · ")}</div>`
            : ""
        }
        ${
          options.laterReason
            ? `<div class="mt-sm"><span class="tag tag-danger">${options.laterReason}</span></div>`
            : ""
        }

        <details class="science-details" ${isExpanded ? "open" : ""}>
          <summary>הרחב מידע מדעי, IBS והתנגשויות</summary>
          <div class="science-body">
            <div><strong>מותג והנחיה:</strong> ${supp.brand} — ${supp.howToTake}</div>
            <div class="ibs-note-box ibs-note-${supp.ibsStatus}"><strong>התאמה ל-IBS:</strong> ${supp.ibsNote}</div>
            <div><strong>מדע וביולוגיה:</strong> ${supp.scienceMechanism}</div>
            <div><strong>נטורופתיה:</strong> ${supp.naturopathicView}</div>
            ${synergiesHtml ? `<div><strong>שילובים מועילים:</strong><ul>${synergiesHtml}</ul></div>` : ""}
            ${conflictsHtml ? `<div><strong>התנגשויות והפרדות:</strong><ul>${conflictsHtml}</ul></div>` : ""}
            <div class="muted">${supp.notes}</div>
          </div>
        </details>
      </div>

      <div class="card-footer">
        <div class="freq-meta">${supp.shortFreq}</div>
        <button type="button" class="btn ${isTaken ? "btn-taken" : "btn-primary"} take-btn">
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

    nowContainer.innerHTML = "";
    laterContainer.innerHTML = "";

    let candidateSupps = SUPPLEMENTS.map((supp) => {
      const matchedSymptomIds = hasSymptoms
        ? supp.symptoms.filter((sid) => state.selectedSymptoms.has(sid))
        : [];
      const timing = isTimingCompatible(supp, state.selectedTime, state.selectedStomach);
      return { supp, matchedSymptomIds, timing };
    });

    if (hasSymptoms) {
      candidateSupps = candidateSupps.filter((item) => item.matchedSymptomIds.length > 0);
    }

    const nowList = [];
    const laterList = [];

    candidateSupps.forEach((item) => {
      if (item.timing.ok) {
        nowList.push(item);
      } else if (hasSymptoms) {
        laterList.push(item);
      }
    });

    const ibsRank = { helpful: 2, neutral: 1, caution: 0 };
    const prioritizeIbs = state.selectedSymptoms.has("ibs_flare");

    nowList.sort((a, b) => {
      if (prioritizeIbs && ibsRank[b.supp.ibsStatus] !== ibsRank[a.supp.ibsStatus]) {
        return ibsRank[b.supp.ibsStatus] - ibsRank[a.supp.ibsStatus];
      }
      return b.matchedSymptomIds.length - a.matchedSymptomIds.length;
    });

    if (!hasSymptoms && !hasTiming) {
      resultsTitle.textContent = "כל 13 התוספים";
      resultsMeta.textContent = "בחר תרחיש מהיר או תסמין לסינון";
    } else {
      resultsTitle.textContent = "מומלץ עכשיו";
      resultsMeta.textContent = `${nowList.length} תוספים מתאימים`;
    }

    if (nowList.length === 0) {
      nowContainer.innerHTML = `<div class="empty-state">אין תוסף שתואם בדיוק גם לתסמין וגם לתזמון שנבחר. בדוק למטה או לחץ "אפס".</div>`;
    } else {
      nowList.forEach((item) => {
        nowContainer.appendChild(
          buildSupplementCard(item.supp, {
            matchedSymptomIds: item.matchedSymptomIds,
            isLater: false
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
            laterReason: item.timing.reason
          })
        );
      });
    } else {
      laterWrap.classList.add("hidden");
    }

    renderAlerts(nowList.map((x) => x.supp.id));
  }

  function renderSchedule() {
    const container = document.getElementById("schedule-list");
    container.innerHTML = "";

    DAILY_SCHEDULE.forEach((block) => {
      const slotEl = document.createElement("section");
      slotEl.className = "schedule-slot";

      const itemsHtml = block.items
        .map((entry) => {
          const supp = SUPPLEMENTS.find((s) => s.id === entry.id);
          if (!supp) return "";
          return `
            <div class="slot-item">
              <div class="slot-item-name">${supp.name}</div>
              <div class="slot-item-sub">${entry.note}</div>
            </div>
          `;
        })
        .join("");

      slotEl.innerHTML = `
        <div class="slot-header">
          <h3>${block.slot}</h3>
          <span class="muted">${block.hint}</span>
        </div>
        <div class="slot-items">${itemsHtml}</div>
      `;
      container.appendChild(slotEl);
    });

    const intGrid = document.getElementById("interactions-grid");
    if (intGrid) {
      const labelMap = {
        conflict: "התנגשות — לא יחד",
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
    bucketsEl.innerHTML = "";

    WEEKLY_ROTATION.forEach((group) => {
      const sec = document.createElement("section");
      sec.className = "schedule-slot";

      const itemsHtml = group.items
        .map((entry) => {
          const supp = SUPPLEMENTS.find((s) => s.id === entry.id);
          if (!supp) return "";
          return `
            <div class="slot-item">
              <div class="slot-item-name">${supp.name}</div>
              <div class="slot-item-sub">${entry.plan}</div>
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
            <div><strong>${s.servingRule}</strong> (${s.dosePerUnit})</div>
          </td>
          <td><strong>${s.weeklyFrequency}</strong></td>
          <td class="muted">${s.shortSummary}</td>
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

  function bindTabs() {
    document.querySelectorAll(".nav-tab").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const target = tabBtn.dataset.tab;
        state.activeTab = target;

        document.querySelectorAll(".nav-tab").forEach((b) => b.classList.remove("is-active"));
        tabBtn.classList.add("is-active");

        document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("is-active"));
        document.getElementById(`tab-${target}`).classList.add("is-active");
      });
    });
  }

  function bindActions() {
    const ibsToggle = document.getElementById("ibs-mode-toggle");
    if (ibsToggle) {
      ibsToggle.addEventListener("change", () => {
        state.ibsMode = ibsToggle.checked;
        saveState();
        renderResults();
      });
    }

    document.getElementById("clear-symptoms-btn").addEventListener("click", () => {
      state.activePreset = null;
      state.selectedSymptoms.clear();
      renderControls();
      renderResults();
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
  }

  function renderAll() {
    renderHeaderKPIs();
    renderControls();
    renderResults();
    renderSchedule();
    renderRotation();
  }

  loadState();
  bindTabs();
  bindActions();
  renderAll();
})();

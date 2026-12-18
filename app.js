(() => {
  const STORAGE_KEY = "supplement_guide_state_v1";

  const state = {
    selectedSymptoms: new Set(),
    selectedTime: null,
    selectedStomach: "any",
    ibsMode: true,
    activeTab: "advisor",
    inventory: {},
    takenLog: {}
  };

  function getTodayKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getDaysLeftToEnd2027() {
    const now = new Date();
    const end = new Date(GOAL_END_DATE);
    const diff = end.getTime() - now.getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }

  function buildDefaultInventory() {
    const inv = {};
    SUPPLEMENTS.forEach((s) => {
      inv[s.id] = s.initialUnits;
    });
    return inv;
  }

  function loadState() {
    const defaults = buildDefaultInventory();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        state.inventory = defaults;
        state.takenLog = {};
        return;
      }
      const parsed = JSON.parse(raw);
      state.inventory = { ...defaults, ...(parsed.inventory || {}) };
      state.takenLog = parsed.takenLog || {};
      if (typeof parsed.ibsMode === "boolean") {
        state.ibsMode = parsed.ibsMode;
      }
    } catch {
      state.inventory = defaults;
      state.takenLog = {};
    }
  }

  function saveState() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        inventory: state.inventory,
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
    const currentQty = Number(state.inventory[suppId] ?? 0);

    if (current.has(suppId)) {
      current.delete(suppId);
      state.inventory[suppId] = currentQty + 1;
    } else {
      current.add(suppId);
      state.inventory[suppId] = Math.max(0, currentQty - 1);
    }

    state.takenLog[key] = Array.from(current);
    saveState();
    renderAll();
  }

  function updateInventoryQty(suppId, newQty) {
    const safeVal = Math.max(0, Math.floor(Number(newQty) || 0));
    state.inventory[suppId] = safeVal;
    saveState();
    renderHeaderKPIs();
    renderInventory();
    if (state.activeTab === "advisor") {
      renderResults();
    }
  }

  function renderHeaderKPIs() {
    document.getElementById("kpi-days-left").textContent = getDaysLeftToEnd2027().toLocaleString("he-IL");
    document.getElementById("kpi-total-types").textContent = SUPPLEMENTS.length;
    document.getElementById("kpi-taken-today").textContent = getTakenTodaySet().size;
  }

  function renderControls() {
    const ibsCheckbox = document.getElementById("ibs-mode-toggle");
    if (ibsCheckbox) {
      ibsCheckbox.checked = state.ibsMode;
    }

    const symptomsGrid = document.getElementById("symptoms-grid");
    symptomsGrid.innerHTML = "";
    SYMPTOMS.forEach((sym) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn" + (state.selectedSymptoms.has(sym.id) ? " is-selected" : "");
      btn.textContent = sym.label;
      btn.setAttribute("aria-pressed", state.selectedSymptoms.has(sym.id) ? "true" : "false");
      btn.addEventListener("click", () => {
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
        state.selectedStomach = st.id;
        renderControls();
        renderResults();
      });
      stomachGrid.appendChild(btn);
    });
  }

  function isTimingCompatible(supp, timeId, stomachId) {
    if (stomachId === "empty" && supp.stomach === "full") {
      return { ok: false, reason: "דורש קיבה מלאה / ארוחה" };
    }
    if (stomachId === "full" && supp.stomach === "empty") {
      return { ok: false, reason: "מומלץ על קיבה ריקה" };
    }
    if (timeId) {
      if (supp.avoidTimes && supp.avoidTimes.includes(timeId)) {
        return { ok: false, reason: "פחות מתאים לשעה זו (עדיף בשעות היום)" };
      }
      if (!supp.bestTimes.includes(timeId)) {
        return { ok: false, reason: "מתאים יותר לשעה אחרת ביום" };
      }
    }
    return { ok: true, reason: "" };
  }

  function formatPaceText(remaining) {
    if (remaining <= 0) return "הסתיים (0 במלאי)";
    const daysLeft = getDaysLeftToEnd2027();
    const weeksLeft = daysLeft / 7;
    const perWeek = remaining / weeksLeft;
    if (perWeek >= 6.2) {
      return `נדרש יומי (~${perWeek.toFixed(1)} בשבוע) לסיום ב-2027`;
    }
    return `קצב יעד: ${perWeek.toFixed(1)} בשבוע לסיום ב-2027`;
  }

  function getStomachBadge(stomach) {
    if (stomach === "empty") return { text: "קיבה ריקה", cls: "tag-amber" };
    if (stomach === "full") return { text: "עם ארוחה", cls: "tag-accent" };
    return { text: "גמיש (ריקה/מלאה)", cls: "" };
  }

  function renderAlerts(recommendedIds) {
    const container = document.getElementById("alerts-container");
    container.innerHTML = "";
    const taken = getTakenTodaySet();

    if (state.selectedSymptoms.has("cough_post_viral")) {
      const box = document.createElement("div");
      box.className = "alert-box alert-warning";
      box.innerHTML =
        "<strong>המלצה רפואית חשובה (שיעול מתמשך + 4 וירוסים בחודשיים):</strong> התוספים תומכים בהתאוששות, אך שיעול שנמשך שבועיים אחרי רצף מחלות ויראליות מצריך בדיקת רופא משפחה (האזנה לריאות, שלילת ברונכיטיס/דלקת ריאות או אסתמה פוסט-ויראלית) ובדיקות דם לוויטמין D, פריטין/ברזל, B12 ואבץ.";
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
        "<strong>התראת כפילות אבץ:</strong> אבץ פיקולינט (Swanson, 22 מ\"ג) ומגנזיום ביסגליצינאט + אבץ של Life מכילים שניהם אבץ. אין ליטול את שניהם באותו יום כדי למנוע עודף אבץ, גירוי מעי וירידה בספיגת נחושת.";
      container.appendChild(box);
    }

    if (state.ibsMode || state.selectedSymptoms.has("ibs_flare")) {
      const cautionItems = recommendedIds
        .map((id) => SUPPLEMENTS.find((s) => s.id === id))
        .filter((s) => s && s.ibsStatus === "caution");
      if (cautionItems.length > 0) {
        const names = cautionItems.map((s) => s.name).join(" · ");
        const box = document.createElement("div");
        box.className = "alert-box alert-caution";
        box.innerHTML = `<strong>התאמת IBS (יציאות מרובות):</strong> בתוצאות מופיעים תוספים הדורשים זהירות במעי רגיש (${names}). יש ליטול אותם רק עם ארוחה מוצקה, להמיס אבקות היטב, ובימי שלשול פעיל לשקול דילוג על כורכומין+ביופרין או פיצול מינון.`;
        container.appendChild(box);
      }
    }

    if (recommendedIds.includes("curcumin")) {
      const box = document.createElement("div");
      box.className = "alert-box alert-caution";
      box.innerHTML =
        "<strong>שימת לב לביופרין (BioPerine):</strong> כורכומין עם ביופרין מומלץ עם ארוחה שומנית, אך ביופרין עשוי להשפיע על אנזימי כבד המפרקים תרופות מרשם. בנוסף, שילוב עם אומגה 3 וקוורצטין יוצר אפקט מדלל דם קל.";
      container.appendChild(box);
    }

    if (recommendedIds.includes("probiotics") || recommendedIds.includes("l_glutamine")) {
      const box = document.createElement("div");
      box.className = "alert-box alert-caution";
      box.innerHTML =
        "<strong>הנחיית טמפרטורה:</strong> פרוביוטיקה ו-L-גלוטמין לוקחים עם מים קרים או בטמפרטורת החדר — לא עם משקה חם.";
      container.appendChild(box);
    }
  }

  function buildSupplementCard(supp, options = {}) {
    const takenSet = getTakenTodaySet();
    const isTaken = takenSet.has(supp.id);
    const remaining = Number(state.inventory[supp.id] ?? supp.initialUnits);
    const stomachBadge = getStomachBadge(supp.stomach);
    const showIbs = state.ibsMode || state.selectedSymptoms.has("ibs_flare");

    const card = document.createElement("article");
    card.className = "supp-card" + (isTaken ? " is-taken" : "") + (options.isLater ? " is-later" : "");

    const matchedLabels = (options.matchedSymptomIds || [])
      .map((sid) => SYMPTOMS.find((s) => s.id === sid)?.label)
      .filter(Boolean);

    const ibsLabelMap = {
      helpful: "תומך במעי (IBS)",
      caution: "זהירות ב-IBS",
      neutral: "עדין לרוב ב-IBS"
    };

    const synergiesHtml = (supp.synergies || []).map((x) => `<li>${x}</li>`).join("");
    const conflictsHtml = (supp.conflicts || []).map((x) => `<li>${x}</li>`).join("");

    card.innerHTML = `
      <div>
        <div class="card-top">
          <div>
            <h4 class="card-title">${supp.name}</h4>
            <div class="card-brand">${supp.brand} | ${supp.dosePerUnit}</div>
          </div>
          <span class="tag ${stomachBadge.cls}">${stomachBadge.text}</span>
        </div>

        <div class="card-details mt-md">
          ${
            matchedLabels.length > 0
              ? `<div class="detail-line"><strong>מתאים לתסמין:</strong> ${matchedLabels.join(" · ")}</div>`
              : ""
          }
          ${
            options.laterReason
              ? `<div class="detail-line"><span class="tag tag-danger">${options.laterReason}</span></div>`
              : ""
          }
          <div class="detail-line"><strong>אופן נטילה:</strong> ${supp.howToTake}</div>
          ${
            showIbs
              ? `<div class="ibs-note-box ibs-note-${supp.ibsStatus}"><strong>${ibsLabelMap[supp.ibsStatus]}:</strong> ${supp.ibsNote}</div>`
              : ""
          }
          <div class="detail-line muted">${supp.notes}</div>

          <details class="science-details">
            <summary>מנגנון מדעי, ביולוגי, נטורופתי ושילובים</summary>
            <div class="science-body">
              <div><strong>ביולוגיה ומדע:</strong> ${supp.scienceMechanism}</div>
              <div><strong>גישה נטורופתית:</strong> ${supp.naturopathicView}</div>
              ${synergiesHtml ? `<div><strong>שילובים מועילים:</strong><ul>${synergiesHtml}</ul></div>` : ""}
              ${conflictsHtml ? `<div><strong>התנגשויות והפרדות:</strong><ul>${conflictsHtml}</ul></div>` : ""}
            </div>
          </details>
        </div>
      </div>

      <div class="card-footer">
        <div class="stock-meta">
          <div>נותרו: <strong>${remaining}</strong> ${supp.unitLabel}</div>
          <div>${formatPaceText(remaining)}</div>
        </div>
        <button type="button" class="btn ${isTaken ? "btn-taken" : "btn-primary"} take-btn">
          ${isTaken ? "נלקח היום ✓" : "לקחתי היום"}
        </button>
      </div>
    `;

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

    const daysLeft = getDaysLeftToEnd2027();
    const ibsRank = { helpful: 2, neutral: 1, caution: 0 };
    const prioritizeIbs = state.selectedSymptoms.has("ibs_flare");

    nowList.sort((a, b) => {
      if (prioritizeIbs && ibsRank[b.supp.ibsStatus] !== ibsRank[a.supp.ibsStatus]) {
        return ibsRank[b.supp.ibsStatus] - ibsRank[a.supp.ibsStatus];
      }
      if (b.matchedSymptomIds.length !== a.matchedSymptomIds.length) {
        return b.matchedSymptomIds.length - a.matchedSymptomIds.length;
      }
      const remA = Number(state.inventory[a.supp.id] ?? 0) / daysLeft;
      const remB = Number(state.inventory[b.supp.id] ?? 0) / daysLeft;
      return remB - remA;
    });

    if (!hasSymptoms && !hasTiming) {
      resultsTitle.textContent = "כל 13 התוספים שבמלאי";
      resultsMeta.textContent = "בחר תסמינים או שעה ביום כדי לסנן המלצה ממוקדת";
    } else {
      resultsTitle.textContent = "מומלץ לקחת עכשיו";
      resultsMeta.textContent = `${nowList.length} תוספים מתאימים לבחירה הנוכחית`;
    }

    if (nowList.length === 0) {
      nowContainer.innerHTML = `<div class="empty-state">לא נמצאו תוספים המתאימים בדיוק גם לתסמינים וגם לשעה/מצב הקיבה שנבחרו. בדוק את ההצעות לזמן אחר למטה או אפס את התזמון.</div>`;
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
              <div class="slot-item-sub">${supp.brand} · ${supp.dosePerUnit}</div>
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
        conflict: "התנגשות — לא לקחת יחד",
        caution: "זהירות / הפרדת זמנים",
        synergy: "שילוב מועיל (סינרגיה)"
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

  function renderInventoryTable(targetId, items) {
    const container = document.getElementById(targetId);
    const daysLeft = getDaysLeftToEnd2027();
    const weeksLeft = daysLeft / 7;

    const rows = items
      .map((supp) => {
        const remaining = Number(state.inventory[supp.id] ?? supp.initialUnits);
        const perWeek = remaining / weeksLeft;
        const everyXDays = remaining > 0 ? Math.max(1, Math.round(daysLeft / remaining)) : 0;
        const paceLabel =
          remaining <= 0
            ? "הושלם"
            : `${perWeek.toFixed(1)} לשבוע (כל ${everyXDays} ימים)`;

        return `
          <tr>
            <td>
              <strong>${supp.name}</strong>
              <div class="muted">${supp.brand}</div>
              ${
                supp.isEstimatedCount
                  ? `<div class="tag tag-amber">כמות התחלתית משוערת — ניתן לעדכן</div>`
                  : ""
              }
            </td>
            <td>
              <div>${supp.dosePerUnit}</div>
              <div class="muted">${supp.packageInfo}</div>
            </td>
            <td>
              <div class="qty-control">
                <button type="button" class="qty-btn" data-action="dec" data-id="${supp.id}" aria-label="הפחת יחידה">-</button>
                <input type="number" min="0" class="qty-input" data-id="${supp.id}" value="${remaining}" aria-label="כמות נותרת עבור ${supp.name}" />
                <button type="button" class="qty-btn" data-action="inc" data-id="${supp.id}" aria-label="הוסף יחידה">+</button>
              </div>
              <div class="muted">${supp.unitLabel}</div>
            </td>
            <td>
              <strong>${paceLabel}</strong>
            </td>
            <td class="muted">${supp.notes}</td>
          </tr>
        `;
      })
      .join("");

    container.innerHTML = `
      <table class="inv-table">
        <thead>
          <tr>
            <th>תוסף ומותג</th>
            <th>מינון ואריזה</th>
            <th>כמות נותרת במלאי</th>
            <th>קצב נדרש עד סוף 2027</th>
            <th>הערות / מה חסר</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;

    container.querySelectorAll(".qty-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        const cur = Number(state.inventory[id] ?? 0);
        const next = btn.dataset.action === "inc" ? cur + 1 : Math.max(0, cur - 1);
        updateInventoryQty(id, next);
      });
    });

    container.querySelectorAll(".qty-input").forEach((input) => {
      input.addEventListener("change", () => {
        updateInventoryQty(input.dataset.id, input.value);
      });
    });
  }

  function renderInventory() {
    const daysLeft = getDaysLeftToEnd2027();
    const totalUnitsLeft = SUPPLEMENTS.reduce(
      (sum, s) => sum + Number(state.inventory[s.id] ?? 0),
      0
    );
    const activeItems = SUPPLEMENTS.filter(
      (s) => Number(state.inventory[s.id] ?? 0) > 0
    ).length;

    const summaryBar = document.getElementById("inventory-summary-bar");
    summaryBar.innerHTML = `
      <div class="summary-box">
        <div class="label">ימים שנותרו עד 31.12.2027</div>
        <div class="val">${daysLeft.toLocaleString("he-IL")} ימים</div>
      </div>
      <div class="summary-box">
        <div class="label">סה"כ יחידות/מנות נותרות</div>
        <div class="val">${totalUnitsLeft.toLocaleString("he-IL")}</div>
      </div>
      <div class="summary-box">
        <div class="label">תוספים פעילים במלאי</div>
        <div class="val">${activeItems} מתוך ${SUPPLEMENTS.length}</div>
      </div>
    `;

    renderInventoryTable(
      "inventory-delivery",
      SUPPLEMENTS.filter((s) => s.group === "delivery")
    );
    renderInventoryTable(
      "inventory-home",
      SUPPLEMENTS.filter((s) => s.group === "home")
    );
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
      state.selectedSymptoms.clear();
      renderControls();
      renderResults();
    });

    document.getElementById("clear-timing-btn").addEventListener("click", () => {
      state.selectedTime = null;
      state.selectedStomach = "any";
      renderControls();
      renderResults();
    });

    document.getElementById("export-btn").addEventListener("click", () => {
      const payload = {
        exportedAt: new Date().toISOString(),
        inventory: state.inventory,
        takenLog: state.takenLog,
        ibsMode: state.ibsMode
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `supplements-backup-${getTodayKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("import-input").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed.inventory) {
            state.inventory = { ...buildDefaultInventory(), ...parsed.inventory };
          }
          if (parsed.takenLog) {
            state.takenLog = parsed.takenLog;
          }
          if (typeof parsed.ibsMode === "boolean") {
            state.ibsMode = parsed.ibsMode;
          }
          saveState();
          renderAll();
        } catch {
          alert("קובץ הגיבוי אינו תקין.");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    });

    document.getElementById("reset-btn").addEventListener("click", () => {
      if (!confirm("לאפס את כל כמויות המלאי וסימוני היום לברירת המחדל?")) return;
      state.inventory = buildDefaultInventory();
      state.takenLog = {};
      saveState();
      renderAll();
    });
  }

  function renderAll() {
    renderHeaderKPIs();
    renderControls();
    renderResults();
    renderSchedule();
    renderInventory();
  }

  loadState();
  bindTabs();
  bindActions();
  renderAll();
})();

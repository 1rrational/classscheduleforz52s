(() => {
  "use strict";

  const data = window.SCHEDULE_DATA;
  if (!data) {
    throw new Error("课程数据未能载入。");
  }

  const circledNumbers = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩", "⑪", "⑫"];
  const state = {
    selectedWeek: 1,
    detailsExpanded: false,
    view: "grid",
    activeFullscreenPanel: null,
    fullscreenTrigger: null,
    fullscreenIsNative: false,
    lastWheelSwitch: 0,
    isTurning: false,
  };
  let touchGesture = null;

  const weekStartDate = parseWeekOneDate(data.dateConfig);
  const periodByNumber = new Map(data.periods.map((period) => [period.number, period]));
  const searchIndex = new Map(
    data.courses.map((course) => [course.id, createCourseSearchIndex(course)]),
  );
  const selectedSearchIndex = new Map(
    data.courses
      .filter((course) => getSelectedOfferings(course).length)
      .map((course) => [
        course.id,
        createCourseSearchIndex(course, getSelectedOfferings(course)),
      ]),
  );

  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) {
      element.className = className;
    }
    if (text !== undefined) {
      element.textContent = text;
    }
    return element;
  }

  function padTwo(value) {
    return String(value).padStart(2, "0");
  }

  function parseWeekOneDate(config) {
    if (!config.weekOneDate || !/^\d{1,2}-\d{1,2}$/.test(config.weekOneDate)) {
      return null;
    }

    const [month, day] = config.weekOneDate.split("-").map(Number);
    const date = new Date(config.semesterYear, month - 1, day);
    date.setHours(0, 0, 0, 0);
    if (date.getMonth() !== month - 1 || date.getDate() !== day) {
      return null;
    }
    return date;
  }

  function calendarDayNumber(date) {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  }

  function getCurrentWeek() {
    if (!weekStartDate) {
      return 1;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const elapsedDays = calendarDayNumber(today) - calendarDayNumber(weekStartDate);
    if (elapsedDays < 0) {
      return 1;
    }

    const week = Math.floor(elapsedDays / 7) + 1;
    return week >= 1 && week <= data.dateConfig.weekCount ? week : 1;
  }

  function getDateForWeekDay(week, dayIndex) {
    if (!weekStartDate) {
      return "";
    }

    const date = new Date(
      weekStartDate.getFullYear(),
      weekStartDate.getMonth(),
      weekStartDate.getDate() + (week - 1) * 7 + dayIndex - 1,
    );
    return `${padTwo(date.getMonth() + 1)}-${padTwo(date.getDate())}`;
  }

  function formatRule(rule) {
    return rule.label ? `${rule.label}：${rule.text}` : rule.text;
  }

  function formatSlot(slot) {
    const day = data.days[slot.day - 1].full;
    const periods = slot.start === slot.end ? `${slot.start}节` : `${slot.start}-${slot.end}节`;
    return `${day} ${periods}${slot.session ? `（${slot.session}）` : ""}`;
  }

  function formatTimeRange(startPeriod, endPeriod) {
    const start = periodByNumber.get(startPeriod)?.start || "";
    const end = periodByNumber.get(endPeriod)?.end || "";
    return start && end ? `${start}-${end}` : "";
  }

  function uniqueRules(rules) {
    const seen = new Set();
    return rules.filter((rule) => {
      const key = `${rule.label}|${rule.text}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  function teacherRuleMatchesWeek(label, week) {
    const compact = label.replace(/\s+/g, "");
    const ranges = [];
    for (const match of compact.matchAll(/(\d+)[-–—](\d+)/g)) {
      ranges.push([Number(match[1]), Number(match[2])]);
    }
    const withoutRanges = compact.replace(/\d+[-–—]\d+/g, "");
    for (const match of withoutRanges.matchAll(/\d+/g)) {
      const number = Number(match[0]);
      ranges.push([number, number]);
    }
    return ranges.some(([start, end]) => week >= start && week <= end);
  }

  function selectTeachersForWeek(rules, week) {
    const general = [];
    const specific = [];
    const fallback = [];
    rules.forEach((rule) => {
      const label = (rule.label || "").trim();
      if (!label) {
        general.push(rule);
      } else if (/其余|其他/.test(label)) {
        fallback.push(rule);
      } else if (teacherRuleMatchesWeek(label, week)) {
        specific.push(rule);
      }
    });
    return [...general, ...(specific.length ? specific : fallback)];
  }

  function getSelectedOfferings(course) {
    return course.offerings.filter((offering) => offering.selected !== false);
  }

  function createCourseSearchIndex(course, offerings = course.offerings) {
    const pieces = [
      course.name,
      course.category,
      course.subcategory,
      course.attribute,
      course.status,
      `第${course.offerings.length > 1 ? "多" : "一"}种安排`,
    ];

    offerings.forEach((offering) => {
      pieces.push(offering.weekText, offering.candidateLabel, offering.timeNote || "");
      offering.locations.forEach((rule) => pieces.push(formatRule(rule)));
      offering.teachers.forEach((rule) => pieces.push(formatRule(rule)));
      offering.slots.forEach((slot) => {
        pieces.push(formatSlot(slot));
        pieces.push(formatTimeRange(slot.start, slot.end));
        for (let number = slot.start; number <= slot.end; number += 1) {
          const period = periodByNumber.get(number);
          if (period) {
            pieces.push(period.start, period.end);
          }
        }
      });
    });

    return pieces.join(" ").toLowerCase();
  }

  function isOfferingActive(offering, week) {
    if (!offering.weekRanges.length) {
      return true;
    }

    return offering.weekRanges.some(([start, end]) => week >= start && week <= end);
  }

  function renderWeekPickers() {
    document.querySelectorAll("[data-week-picker]").forEach((picker) => {
      picker.replaceChildren();
      for (let week = 1; week <= data.dateConfig.weekCount; week += 1) {
        const button = createElement("button", "week-button", String(week));
        button.type = "button";
        button.dataset.week = String(week);
        button.setAttribute("aria-label", `第 ${week} 周`);
        picker.append(button);
      }
    });
  }

  function updateWeekControls() {
    document.querySelectorAll("[data-week-picker] button").forEach((button) => {
      const isSelected = Number(button.dataset.week) === state.selectedWeek;
      button.classList.toggle("is-active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    document.querySelectorAll("[data-week-label]").forEach((label) => {
      label.textContent = `第 ${state.selectedWeek} 周`;
    });

    document.querySelectorAll("[data-current-week]").forEach((button) => {
      button.hidden = !weekStartDate;
    });
  }

  function setWeek(week) {
    state.selectedWeek = Math.min(Math.max(Number(week) || 1, 1), data.dateConfig.weekCount);
    updateWeekControls();
    renderFormalSchedule();
    renderPlannedSchedule();
    fitActiveFullscreen(true);
  }

  function changeWeek(requestedWeek) {
    const targetWeek = Math.min(
      Math.max(Number(requestedWeek) || 1, 1),
      data.dateConfig.weekCount,
    );
    if (targetWeek !== state.selectedWeek) {
      setWeek(targetWeek);
    }
  }

  async function legacyAnimatedWeekChange(requestedWeek, source = "picker") {
    const targetWeek = Math.min(
      Math.max(Number(requestedWeek) || 1, 1),
      data.dateConfig.weekCount,
    );
    const panel = state.activeFullscreenPanel;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (
      !panel ||
      state.isTurning ||
      targetWeek === state.selectedWeek ||
      reducedMotion ||
      !panel.querySelector(".schedule-grid")
    ) {
      if (!state.isTurning && targetWeek !== state.selectedWeek) {
        setWeek(targetWeek);
      }
      return;
    }

    const fromWeek = state.selectedWeek;
    const distance = Math.abs(targetWeek - fromWeek);
    const direction = targetWeek > fromWeek ? 1 : -1;
    const duration = source === "gesture" || distance === 1 ? 400 : 700;
    const outgoing = panel.querySelector(".schedule-grid");
    const scroller = panel.querySelector(".schedule-scroller");
    const outgoingZoom = outgoing.style.zoom || "";

    state.isTurning = true;
    state.detailsExpanded = false;
    panel.dataset.turnDuration = String(duration);
    panel.dataset.turnDirection = direction > 0 ? "next" : "previous";
    panel.querySelectorAll("details").forEach((details) => {
      details.open = false;
    });
    scroller.scrollTop = 0;

    try {
      setWeek(targetWeek);
      const overlay = createElement(
        "div",
        `page-curl-overlay page-curl-overlay-${direction > 0 ? "next" : "previous"}`,
      );
      const overlayClone = outgoing.cloneNode(true);
      overlayClone.classList.add("page-curl-clone");
      overlayClone.style.zoom = outgoingZoom;
      overlay.append(overlayClone);
      scroller.append(overlay);

      const piece = createElement(
        "div",
        `page-curl-piece page-curl-piece-${direction > 0 ? "next" : "previous"}`,
      );
      const front = createElement("div", "page-curl-face page-curl-front");
      const frontClone = outgoing.cloneNode(true);
      frontClone.classList.add("page-curl-clone");
      frontClone.style.zoom = outgoingZoom;
      front.append(frontClone);
      const back = createElement("div", "page-curl-face page-curl-back");
      piece.append(front, back);
      scroller.append(piece);

      const overlayFrames =
        direction > 0
          ? [
              { offset: 0, clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
              {
                offset: 0.32,
                clipPath: "polygon(0% 0%, 100% 0%, 100% 76%, 61% 100%, 0% 100%)",
              },
              {
                offset: 0.64,
                clipPath: "polygon(0% 0%, 83% 0%, 35% 100%, 0% 100%)",
              },
              { offset: 0.94, clipPath: "polygon(0% 0%, 18% 0%, 0% 72%, 0% 100%)" },
              { offset: 1, clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)" },
            ]
          : [
              { offset: 0, clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" },
              {
                offset: 0.32,
                clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 39% 100%, 0% 76%)",
              },
              {
                offset: 0.64,
                clipPath: "polygon(17% 0%, 100% 0%, 100% 100%, 65% 100%)",
              },
              { offset: 0.94, clipPath: "polygon(82% 0%, 100% 0%, 100% 100%, 100% 72%)" },
              { offset: 1, clipPath: "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)" },
            ];
      const overlayAnimation = overlay.animate(overlayFrames, {
        duration,
        easing: "cubic-bezier(0.3, 0.05, 0.72, 0.38)",
        fill: "forwards",
      });

      const pieceFrames =
        direction > 0
          ? [
              {
                offset: 0,
                transform:
                  "perspective(1500px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(0.34)",
                opacity: 1,
              },
              {
                offset: 0.3,
                transform:
                  "perspective(1500px) translate3d(-3%, -3%, 28px) rotateX(-8deg) rotateY(-24deg) rotateZ(-4deg) scale(0.72)",
                opacity: 1,
              },
              {
                offset: 0.62,
                transform:
                  "perspective(1500px) translate3d(-20%, -13%, 72px) rotateX(-18deg) rotateY(-86deg) rotateZ(-11deg) scale(1.02)",
                opacity: 1,
              },
              {
                offset: 0.86,
                transform:
                  "perspective(1500px) translate3d(-52%, -24%, 42px) rotateX(-26deg) rotateY(-142deg) rotateZ(-19deg) scale(1.13)",
                opacity: 1,
              },
              {
                offset: 1,
                transform:
                  "perspective(1500px) translate3d(-82%, -30%, 0) rotateX(-30deg) rotateY(-178deg) rotateZ(-25deg) scale(1.18)",
                opacity: 0,
              },
            ]
          : [
              {
                offset: 0,
                transform:
                  "perspective(1500px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(0.34)",
                opacity: 1,
              },
              {
                offset: 0.3,
                transform:
                  "perspective(1500px) translate3d(3%, -3%, 28px) rotateX(8deg) rotateY(24deg) rotateZ(4deg) scale(0.72)",
                opacity: 1,
              },
              {
                offset: 0.62,
                transform:
                  "perspective(1500px) translate3d(20%, -13%, 72px) rotateX(18deg) rotateY(86deg) rotateZ(11deg) scale(1.02)",
                opacity: 1,
              },
              {
                offset: 0.86,
                transform:
                  "perspective(1500px) translate3d(52%, -24%, 42px) rotateX(26deg) rotateY(142deg) rotateZ(19deg) scale(1.13)",
                opacity: 1,
              },
              {
                offset: 1,
                transform:
                  "perspective(1500px) translate3d(82%, -30%, 0) rotateX(30deg) rotateY(178deg) rotateZ(25deg) scale(1.18)",
                opacity: 0,
              },
            ];
      const pieceAnimation = piece.animate(pieceFrames, {
        duration,
        easing: "cubic-bezier(0.22, 0.58, 0.32, 1)",
        fill: "both",
      });

      await Promise.all([
        overlayAnimation.finished.catch(() => {}),
        pieceAnimation.finished.catch(() => {}),
      ]);
      overlayAnimation.cancel();
      pieceAnimation.cancel();
    } finally {
      scroller.querySelectorAll(".page-curl-overlay, .page-curl-piece, .page-flip-overlay").forEach((element) => {
        element.remove();
      });
      state.isTurning = false;
      delete panel.dataset.turnDuration;
      delete panel.dataset.turnDirection;
      fitActiveFullscreen(false);
    }
  }

  function isMobileLayout() {
    return window.matchMedia("(max-width: 680px)").matches;
  }

  function fitFullscreenTable(panel, force = false) {
    if (!panel?.classList.contains("is-fullscreen")) {
      return;
    }
    const scroller = panel.querySelector(".schedule-scroller");
    const table = scroller?.querySelector(".schedule-grid");
    if (!scroller || !table) {
      return;
    }
    if (!force && panel.dataset.fullscreenFitReady === "true") {
      table.style.zoom = panel.dataset.fullscreenScale || "";
      window.requestAnimationFrame(() => stretchCourseCards(panel));
      return;
    }

    table.style.zoom = "";
    if (isMobileLayout()) {
      scroller.scrollTop = 0;
      panel.dataset.fullscreenFitReady = "true";
      panel.dataset.fullscreenScale = "1";
      return;
    }

    const availableWidth = Math.max(1, scroller.clientWidth - 2);
    const availableHeight = Math.max(1, scroller.clientHeight - 6);
    const tableRect = table.getBoundingClientRect();
    const naturalWidth = Math.max(1, table.scrollWidth, tableRect.width);
    const naturalHeight = Math.max(1, table.scrollHeight, tableRect.height);
    const scaleX = availableWidth / naturalWidth;
    const scaleY = availableHeight / naturalHeight;
    const scale = Math.min(1, scaleX, scaleY);
    table.style.zoom = String(Math.max(0.3, scale));
    panel.dataset.fullscreenScale = table.style.zoom;
    panel.dataset.fullscreenFitReady = "true";
    window.requestAnimationFrame(() => stretchCourseCards(panel));
  }

  function fitActiveFullscreen(force = false) {
    const panel = state.activeFullscreenPanel;
    if (!panel) {
      return;
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => fitFullscreenTable(panel, force));
    });
  }

  function updateFullscreenButtons() {
    document.querySelectorAll("[data-fullscreen-toggle]").forEach((button) => {
      const panel = button.closest(".module-panel");
      const isActive = panel === state.activeFullscreenPanel;
      button.textContent = isActive ? "退出全屏" : "全屏模式";
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function cleanupFullscreenState() {
    const panel = state.activeFullscreenPanel;
    if (panel) {
      panel.classList.remove("is-fullscreen");
      delete panel.dataset.fullscreenFitReady;
      delete panel.dataset.fullscreenScale;
      const table = panel.querySelector(".schedule-grid");
      if (table) {
        table.style.zoom = "";
      }
    }
    document.body.classList.remove("has-fullscreen");
    state.activeFullscreenPanel = null;
    state.fullscreenIsNative = false;
    updateFullscreenButtons();
    state.fullscreenTrigger?.focus();
    state.fullscreenTrigger = null;
  }

  async function exitScheduleFullscreen() {
    const wasNative = state.fullscreenIsNative;
    cleanupFullscreenState();
    if (wasNative && document.fullscreenElement && document.exitFullscreen) {
      try {
        await document.exitFullscreen();
      } catch {
        // 浏览器可能已自行退出全屏。
      }
    }
  }

  async function enterScheduleFullscreen(panel, trigger) {
    if (state.activeFullscreenPanel) {
      await exitScheduleFullscreen();
    }

    state.activeFullscreenPanel = panel;
    state.fullscreenTrigger = trigger;
    state.fullscreenIsNative = false;
    state.detailsExpanded = false;
    panel.querySelectorAll("details").forEach((details) => {
      details.open = false;
    });
    panel.classList.add("is-fullscreen");
    document.body.classList.add("has-fullscreen");
    updateFullscreenButtons();
    fitActiveFullscreen(true);

    if (panel.requestFullscreen) {
      try {
        await panel.requestFullscreen({ navigationUI: "hide" });
        state.fullscreenIsNative = true;
        fitActiveFullscreen(true);
      } catch {
        // iOS Safari 等环境使用页面内全屏样式作为后备。
      }
    }
  }

  function handleFullscreenChange() {
    if (!document.fullscreenElement && state.activeFullscreenPanel && state.fullscreenIsNative) {
      cleanupFullscreenState();
    }
  }

  function handleFullscreenWheel(event) {
    const panel = event.currentTarget;
    if (state.activeFullscreenPanel !== panel || isMobileLayout()) {
      return;
    }

    event.preventDefault();
    const now = Date.now();
    if (now - state.lastWheelSwitch < 230) {
      return;
    }

    const delta =
      Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
    if (Math.abs(delta) < 2) {
      return;
    }

    state.lastWheelSwitch = now;
    void changeWeek(state.selectedWeek + (delta > 0 ? 1 : -1), "gesture");
  }

  function handleFullscreenTouchStart(event) {
    const panel = event.currentTarget;
    if (state.activeFullscreenPanel !== panel || event.touches.length !== 1) {
      touchGesture = null;
      return;
    }

    const touch = event.touches[0];
    touchGesture = {
      startX: touch.clientX,
      startY: touch.clientY,
      deltaX: 0,
      axis: null,
    };
  }

  function handleFullscreenTouchMove(event) {
    const panel = event.currentTarget;
    if (state.activeFullscreenPanel !== panel || !touchGesture || event.touches.length !== 1) {
      return;
    }

    const touch = event.touches[0];
    const deltaX = touch.clientX - touchGesture.startX;
    const deltaY = touch.clientY - touchGesture.startY;
    touchGesture.deltaX = deltaX;

    if (!touchGesture.axis && Math.max(Math.abs(deltaX), Math.abs(deltaY)) > 9) {
      touchGesture.axis = Math.abs(deltaX) > Math.abs(deltaY) * 1.15 ? "horizontal" : "vertical";
    }

    if (touchGesture.axis === "horizontal") {
      event.preventDefault();
    }
  }

  function handleFullscreenTouchEnd(event) {
    const panel = event.currentTarget;
    if (state.activeFullscreenPanel !== panel || !touchGesture) {
      return;
    }

    if (touchGesture.axis === "horizontal" && Math.abs(touchGesture.deltaX) >= 45) {
      void changeWeek(state.selectedWeek + (touchGesture.deltaX < 0 ? 1 : -1), "gesture");
    }
    touchGesture = null;
  }

  function createScheduleTable() {
    const table = createElement("table", "schedule-grid");
    const caption = createElement("caption", "visually-hidden", "每周课程表");
    table.append(caption);

    const head = document.createElement("thead");
    const dayRow = document.createElement("tr");
    const corner = createElement("th", "corner-heading", "节次");
    corner.rowSpan = 2;
    corner.scope = "col";
    dayRow.append(corner);

    data.days.forEach((day) => {
      const heading = createElement("th", "day-heading", day.short);
      heading.scope = "col";
      dayRow.append(heading);
    });

    const dateRow = document.createElement("tr");
    data.days.forEach((day) => {
      const dateHeading = createElement(
        "th",
        "date-heading",
        getDateForWeekDay(state.selectedWeek, day.index),
      );
      dateHeading.scope = "col";
      dateRow.append(dateHeading);
    });

    head.append(dayRow, dateRow);
    table.append(head);
    return table;
  }

  function createPeriodHeading(period) {
    const heading = createElement("th", "period-heading");
    heading.scope = "row";
    heading.append(
      createElement("span", "period-number", circledNumbers[period.number - 1]),
      createElement("span", "period-time", `${period.start}-${period.end}`),
    );
    return heading;
  }

  function renderFormalSchedule() {
    renderCourseSchedule("formal-table", true);
    renderUnplacedCourses("formal-unplaced-courses", true);
  }

  function collectScheduleGroups(week, selectedOnly = false) {
    const groups = new Map();

    data.courses.forEach((course) => {
      course.offerings.forEach((offering) => {
        if (!isOfferingActive(offering, week)) {
          return;
        }
        if (selectedOnly && offering.selected === false) {
          return;
        }

        offering.slots.forEach((slot) => {
          const key = `${slot.day}-${slot.start}-${slot.end}`;
          if (!groups.has(key)) {
            groups.set(key, { slot, entries: [] });
          }
          groups.get(key).entries.push({ course, offering, slot });
        });
      });
    });

    return groups;
  }

  function createRuleLines(rules, className) {
    const container = createElement("div", className);
    rules.forEach((rule) => {
      container.append(createElement("p", "", formatRule(rule)));
    });
    return container;
  }

  function createCourseCard(course, offering, options = {}) {
    const card = createElement("article", `course-card color-${course.color}`);
    card.dataset.courseId = course.id;

    const topLine = createElement("div", "course-card-topline");
    if (offering.candidateLabel) {
      topLine.append(createElement("span", "candidate-badge", offering.candidateLabel));
    }
    if (offering.slot?.session) {
      topLine.append(createElement("span", "session-badge", offering.slot.session));
    }
    if (topLine.childElementCount) {
      card.append(topLine);
    }

    card.append(createElement("h3", "course-card-title", course.name));
    card.append(createRuleLines(offering.locations, "course-location-list"));

    const details = document.createElement("details");
    details.className = "course-details";
    details.open = state.detailsExpanded;
    const summary = createElement("summary", "", "查看周次与教师");
    details.append(summary);

    const detailBody = createElement("div", "course-detail-body");
    const weekRow = createElement("p", "course-detail-row");
    weekRow.append(
      createElement("span", "detail-label", "周次"),
      createElement("span", "detail-value", offering.weekText),
    );
    detailBody.append(weekRow);

    selectTeachersForWeek(offering.teachers, state.selectedWeek).forEach((teacher) => {
      const teacherRow = createElement("p", "course-detail-row");
      teacherRow.append(
        createElement("span", "detail-label", "教师"),
        createElement("span", "detail-value", teacher.text),
      );
      detailBody.append(teacherRow);
    });

    if (offering.timeNote) {
      const timeRow = createElement("p", "course-detail-row");
      timeRow.append(
        createElement("span", "detail-label", "时间"),
        createElement("span", "detail-value", offering.timeNote),
      );
      detailBody.append(timeRow);
    }

    details.append(detailBody);
    card.append(details);

    if (options.unplaced) {
      card.classList.add("course-card-unplaced");
    }
    return card;
  }

  function syncCourseCardSizers(container = document) {
    container.querySelectorAll(".course-schedule-cell").forEach((cell) => {
      const live = cell.querySelector(".course-card-stack-live");
      const sizer = cell.querySelector(".course-card-sizer");
      if (!live || !sizer) {
        return;
      }
      const liveDetails = [...live.querySelectorAll("details")];
      const sizerDetails = [...sizer.querySelectorAll("details")];
      liveDetails.forEach((details, index) => {
        if (sizerDetails[index]) {
          sizerDetails[index].open = details.open;
        }
      });
    });
  }

  function stretchCourseCards(container = document) {
    syncCourseCardSizers(container);
  }

  function renderCourseSchedule(containerId, selectedOnly = false) {
    const container = document.getElementById(containerId);
    const table = createScheduleTable();
    const body = document.createElement("tbody");
    const groups = collectScheduleGroups(state.selectedWeek, selectedOnly);
    const occupied = new Set();
    const starts = new Map();

    groups.forEach((group, key) => {
      const startKey = `${group.slot.day}-${group.slot.start}`;
      if (!starts.has(startKey)) {
        starts.set(startKey, []);
      }
      starts.get(startKey).push({ ...group, key });
    });

    data.periods.forEach((period) => {
      const row = document.createElement("tr");
      row.append(createPeriodHeading(period));

      data.days.forEach((day) => {
        const occupancyKey = `${day.index}-${period.number}`;
        if (occupied.has(occupancyKey)) {
          return;
        }

        const matchingGroups = starts.get(`${day.index}-${period.number}`) || [];
        if (matchingGroups.length) {
          const group = matchingGroups[0];
          const rowSpan = group.slot.end - group.slot.start + 1;
          const cell = createElement("td", "course-schedule-cell");
          cell.rowSpan = rowSpan;
          cell.dataset.day = data.days[day.index - 1].full;
          cell.dataset.periods =
            group.slot.start === group.slot.end
              ? `${group.slot.start}节`
              : `${group.slot.start}-${group.slot.end}节`;

          const stack = createElement("div", "course-card-stack");
          const [primaryEntry, ...alternativeEntries] = group.entries;
          stack.append(
            createCourseCard(primaryEntry.course, {
              ...primaryEntry.offering,
              slot: primaryEntry.slot,
            }),
          );

          if (alternativeEntries.length) {
            const alternatives = document.createElement("details");
            alternatives.className = "same-time-alternatives";
            alternatives.open = state.detailsExpanded;
            const names = [
              ...new Set(alternativeEntries.map((entry) => entry.course.name)),
            ];
            const summaryText =
              names.length === 1
                ? `另有 ${alternativeEntries.length} 个同时段方案：${names[0]}`
                : `另有 ${names.length} 门同时段课程：${names.join("、")}`;
            alternatives.append(createElement("summary", "", summaryText));

            const list = createElement("div", "same-time-alternative-list");
            alternativeEntries.forEach(({ course, offering, slot }) => {
              list.append(createCourseCard(course, { ...offering, slot }));
            });
            alternatives.append(list);
            stack.append(alternatives);
          }
          stack.classList.add("course-card-stack-live");
          const sizer = stack.cloneNode(true);
          sizer.classList.remove("course-card-stack-live");
          sizer.classList.add("course-card-sizer");
          sizer.inert = true;
          sizer.setAttribute("aria-hidden", "true");
          cell.append(sizer, stack);
          row.append(cell);

          for (let offset = 1; offset < rowSpan; offset += 1) {
            occupied.add(`${day.index}-${period.number + offset}`);
          }
        } else {
          const cell = createElement("td", "empty-schedule-cell");
          cell.setAttribute("aria-hidden", "true");
          row.append(cell);
        }
      });

      body.append(row);
    });

    table.append(body);
    container.replaceChildren(table);
    stretchCourseCards(container);
  }

  function renderPlannedSchedule() {
    renderCourseSchedule("plan-table", false);
    renderUnplacedCourses("unplaced-courses", false);
  }

  function renderUnplacedCourses(containerId = "unplaced-courses", selectedOnly = false) {
    const container = document.getElementById(containerId);
    container.replaceChildren();

    data.courses.forEach((course) => {
      const activeOfferings = course.offerings.filter(
        (offering) =>
          isOfferingActive(offering, state.selectedWeek) &&
          offering.slots.length === 0 &&
          (!selectedOnly || offering.selected !== false),
      );
      if (!activeOfferings.length) {
        return;
      }

      const card = createElement("article", `unplaced-card color-${course.color}`);
      const headingRow = createElement("div", "unplaced-heading");
      headingRow.append(
        createElement("h4", "", course.name),
        createElement("span", "status-badge", course.status),
      );
      card.append(headingRow);

      activeOfferings.forEach((offering, index) => {
        if (index > 0) {
          card.append(createElement("div", "offering-divider"));
        }
        if (offering.candidateLabel) {
          card.append(createElement("span", "candidate-badge", offering.candidateLabel));
        }
        card.append(createRuleLines(offering.locations, "course-location-list"));

        const details = document.createElement("details");
        details.className = "course-details";
        details.open = state.detailsExpanded;
        details.append(createElement("summary", "", "查看周次与教师"));

        const detailBody = createElement("div", "course-detail-body");
        const weekRow = createElement("p", "course-detail-row");
        weekRow.append(
          createElement("span", "detail-label", "周次"),
          createElement("span", "detail-value", offering.weekText),
        );
        detailBody.append(weekRow);
        selectTeachersForWeek(offering.teachers, state.selectedWeek).forEach((teacher) => {
          const row = createElement("p", "course-detail-row");
          row.append(
            createElement("span", "detail-label", "教师"),
            createElement("span", "detail-value", teacher.text),
          );
          detailBody.append(row);
        });
        if (offering.timeNote) {
          const row = createElement("p", "course-detail-row");
          row.append(
            createElement("span", "detail-label", "时间"),
            createElement("span", "detail-value", offering.timeNote),
          );
          detailBody.append(row);
        }
        details.append(detailBody);
        card.append(details);
      });

      container.append(card);
    });
  }

  function renderPriority() {
    const list = document.getElementById("priority-list");
    list.replaceChildren();
    document.getElementById("priority-lead").textContent = data.priorityLead || "";

    data.selectionPriority.forEach((priority) => {
      const item = document.createElement("li");
      item.append(createElement("span", "priority-title", priority.title));
      if (priority.items.length) {
        const nested = document.createElement("ol");
        priority.items.forEach((name) => {
          nested.append(createElement("li", "", name));
        });
        item.append(nested);
      }
      list.append(item);
    });

    document.getElementById("priority-note").textContent = data.priorityNote;
  }

  function renderChangelog() {
    const list = document.getElementById("changelog-list");
    list.replaceChildren();

    const entries = [...(data.changelog || [])].sort((left, right) =>
      right.updatedAt.localeCompare(left.updatedAt),
    );
    entries.forEach((entry) => {
      const item = document.createElement("li");
      item.className = "changelog-entry";
      const time = createElement("time", "changelog-time", entry.updatedAt);
      time.dateTime = entry.updatedAt.replace(" ", "T");
      item.append(time, createElement("p", "changelog-summary", entry.summary));
      list.append(item);
    });
  }

  function aggregateRules(offerings, fieldName) {
    return uniqueRules(offerings.flatMap((offering) => offering[fieldName]));
  }

  function getCourseTimeLines(offerings) {
    const lines = [];
    offerings.forEach((offering) => {
      if (offering.slots.length) {
        offering.slots.forEach((slot) => lines.push(formatSlot(slot)));
      } else if (offering.timeNote) {
        lines.push(offering.timeNote);
      } else {
        lines.push("文件中未注明");
      }
    });
    return [...new Set(lines)];
  }

  function createDefinitionRow(label, lines) {
    const row = createElement("div", "definition-row");
    row.append(
      createElement("dt", "", label),
      createElement("dd", "", lines.length ? lines.join("；") : "文件中未注明"),
    );
    return row;
  }

  function createCourseListCard(course) {
    const selectedOfferings = getSelectedOfferings(course);
    const card = createElement("article", `course-list-card color-${course.color}`);
    card.dataset.courseId = course.id;
    card.dataset.search = selectedSearchIndex.get(course.id);

    const header = createElement("div", "course-list-card-header");
    header.append(
      createElement("h4", "", course.name),
      createElement("span", "status-badge", "正式选上"),
    );
    card.append(header);

    const definitions = document.createElement("dl");
    definitions.className = "course-definitions";
    definitions.append(
      createDefinitionRow("属性", [course.attribute]),
      createDefinitionRow("时间", getCourseTimeLines(selectedOfferings)),
      createDefinitionRow(
        "地点",
        aggregateRules(selectedOfferings, "locations").map(formatRule),
      ),
      createDefinitionRow(
        "教师",
        aggregateRules(selectedOfferings, "teachers").map(formatRule),
      ),
      createDefinitionRow(
        "周次",
        [...new Set(selectedOfferings.map((offering) => offering.weekText))],
      ),
    );
    card.append(definitions);
    return card;
  }

  function renderCourseCatalogue() {
    const catalogue = document.getElementById("course-catalogue");
    catalogue.replaceChildren();

    data.categoryOrder.forEach((category) => {
      const courses = data.courses.filter(
        (course) =>
          course.subcategory === category && getSelectedOfferings(course).length > 0,
      );
      if (!courses.length) {
        return;
      }

      const section = createElement("section", "course-group");
      section.dataset.category = category;
      const header = createElement("div", "course-group-heading");
      header.append(
        createElement("h3", "", category),
        createElement("span", "group-count", `${courses.length} 门`),
      );
      section.append(header);

      const grid = createElement("div", "course-grid");
      courses.forEach((course) => grid.append(createCourseListCard(course)));
      section.append(grid);
      catalogue.append(section);
    });
  }

  function setView(view) {
    state.view = view === "list" ? "list" : "grid";
    const catalogue = document.getElementById("course-catalogue");
    catalogue.classList.toggle("view-grid", state.view === "grid");
    catalogue.classList.toggle("view-list", state.view === "list");

    document.querySelectorAll("[data-view]").forEach((button) => {
      const isActive = button.dataset.view === state.view;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  function applyCourseFilter() {
    const query = document.getElementById("course-search").value.trim().toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    let visibleCount = 0;

    document.querySelectorAll(".course-list-card").forEach((card) => {
      const isMatch = terms.every((term) => card.dataset.search.includes(term));
      card.hidden = !isMatch;
      if (isMatch) {
        visibleCount += 1;
      }
    });

    document.querySelectorAll(".course-group").forEach((group) => {
      const cards = [...group.querySelectorAll(".course-list-card")];
      const visibleCards = cards.filter((card) => !card.hidden);
      group.hidden = visibleCards.length === 0;
      const count = group.querySelector(".group-count");
      count.textContent = terms.length
        ? `${visibleCards.length} / ${cards.length} 门`
        : `${cards.length} 门`;
    });

    document.getElementById("course-empty").hidden = visibleCount !== 0;
    document.getElementById("course-result-count").textContent =
      visibleCount === data.courses.length
        ? `共 ${visibleCount} 门课程`
        : `找到 ${visibleCount} 门课程`;
  }

  function resetCourseFilter() {
    document.getElementById("course-search").value = "";
    applyCourseFilter();
  }

  function openPanel(panelName, updateHash = true) {
    const validPanels = ["formal", "plan", "courses", "appendix"];
    const target = validPanels.includes(panelName) ? panelName : "formal";

    if (state.activeFullscreenPanel && state.activeFullscreenPanel.id !== target) {
      void exitScheduleFullscreen();
    }

    document.querySelectorAll(".module-panel").forEach((panel) => {
      panel.hidden = panel.id !== target;
    });
    document.querySelectorAll(".module-tab").forEach((button) => {
      const isActive = button.dataset.panel === target;
      button.classList.toggle("is-active", isActive);
      if (isActive) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });

    if (target === "plan") {
      window.requestAnimationFrame(() => {
        stretchCourseCards(document.getElementById("plan-table"));
        fitActiveFullscreen();
      });
    }

    if (updateHash) {
      try {
        history.replaceState(null, "", `#${target}`);
      } catch {
        // file:// 环境可能限制历史记录更新，不影响模块切换。
      }
    }
  }

  function bindEvents() {
    document.querySelectorAll(".module-tab").forEach((button) => {
      button.addEventListener("click", () => openPanel(button.dataset.panel));
    });

    document.querySelectorAll("[data-week-picker]").forEach((picker) => {
      picker.addEventListener("click", (event) => {
        const button = event.target.closest("[data-week]");
        if (button) {
          void changeWeek(button.dataset.week, "picker");
        }
      });
    });

    document.querySelectorAll("[data-current-week]").forEach((button) => {
      button.addEventListener("click", () => void changeWeek(getCurrentWeek(), "button"));
    });

    document.querySelectorAll("[data-expand-all]").forEach((button) => {
      button.addEventListener("click", () => {
        state.detailsExpanded = true;
        document.querySelectorAll("#formal details, #plan details").forEach((details) => {
          details.open = true;
        });
        window.requestAnimationFrame(() => {
          stretchCourseCards(document.getElementById("formal-table"));
          stretchCourseCards(document.getElementById("plan-table"));
          fitActiveFullscreen(true);
        });
      });
    });

    document.querySelectorAll("[data-collapse-all]").forEach((button) => {
      button.addEventListener("click", () => {
        state.detailsExpanded = false;
        document.querySelectorAll("#formal details, #plan details").forEach((details) => {
          details.open = false;
        });
        window.requestAnimationFrame(() => {
          stretchCourseCards(document.getElementById("formal-table"));
          stretchCourseCards(document.getElementById("plan-table"));
          fitActiveFullscreen(true);
        });
      });
    });

    ["formal", "plan"].forEach((panelId) => {
      document.getElementById(panelId).addEventListener(
        "toggle",
        () => {
          window.requestAnimationFrame(() => {
            stretchCourseCards(document.getElementById("formal-table"));
            stretchCourseCards(document.getElementById("plan-table"));
            fitActiveFullscreen(true);
          });
        },
        true,
      );
    });

    document.querySelectorAll("[data-fullscreen-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        const panel = button.closest(".module-panel");
        if (state.activeFullscreenPanel === panel) {
          void exitScheduleFullscreen();
        } else {
          void enterScheduleFullscreen(panel, button);
        }
      });
    });

    document.querySelectorAll("#formal, #plan").forEach((panel) => {
      panel.addEventListener("wheel", handleFullscreenWheel, { passive: false });
      panel.addEventListener("touchstart", handleFullscreenTouchStart, { passive: true });
      panel.addEventListener("touchmove", handleFullscreenTouchMove, { passive: false });
      panel.addEventListener("touchend", handleFullscreenTouchEnd, { passive: true });
      panel.addEventListener("touchcancel", () => {
        touchGesture = null;
      });
    });

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    window.addEventListener("resize", () => {
      stretchCourseCards(document.getElementById("plan-table"));
      fitActiveFullscreen(true);
    });
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        state.activeFullscreenPanel &&
        !state.fullscreenIsNative
      ) {
        void exitScheduleFullscreen();
      }
    });

    document.getElementById("course-search-form").addEventListener("submit", (event) => {
      event.preventDefault();
      applyCourseFilter();
    });

    document.getElementById("course-reset").addEventListener("click", resetCourseFilter);

    document.querySelectorAll("[data-view]").forEach((button) => {
      button.addEventListener("click", () => setView(button.dataset.view));
    });
  }

  function init() {
    renderWeekPickers();
    bindEvents();
    renderPriority();
    renderChangelog();
    renderCourseCatalogue();
    setView("grid");

    if (weekStartDate) {
      state.selectedWeek = getCurrentWeek();
    }
    updateWeekControls();
    renderFormalSchedule();
    renderPlannedSchedule();
    applyCourseFilter();

    const hashPanel = window.location.hash.replace("#", "");
    openPanel(hashPanel || "formal", false);
  }

  init();
})();

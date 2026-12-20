/* SKAi Kids: Bilingual Kazakh Culture Quest App */
(function () {
  "use strict";

  const DATA = window.QUEST_DATA;

  const ICONS = {
    shanyrak: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M5 9.5 Q12 6 19 9.5 M5 14.5 Q12 18 19 14.5 M9.5 5 Q6 12 9.5 19 M14.5 5 Q18 12 14.5 19"/></svg>',
    dombra: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 3 L12 11"/><path d="M10.5 11.5 C7 10.5 4 13.5 4 16.5 C4 19 6 21 8.5 21 C11.5 21 14 18 13 14.5 Z"/><circle cx="8.5" cy="16.5" r="1.4"/><line x1="16.5" y1="2.5" x2="20" y2="5.5"/></svg>',
    dastarkhan: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="15" rx="9" ry="4"/><path d="M5 14 C5 10 8 8 12 8 C16 8 19 10 19 14"/><path d="M12 5 V8 M9 5.5 Q12 3.5 15 5.5"/></svg>',
    tradition: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 20 12 12 21 4 12"/><circle cx="12" cy="12" r="2.8"/></svg>',
    landmark: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="6.5" r="3"/><path d="M9 9.5 L6 21 H18 L15 9.5"/><line x1="4" y1="21" x2="20" y2="21"/></svg>',
    wisdom: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4 H17 A3 3 0 0 1 20 7 V18 A2 2 0 0 1 18 20 H7 A3 3 0 0 1 4 17 V6 A2 2 0 0 1 6 4 Z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="15" y2="13"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>'
  };

  /* State */
  const state = {
    lang: "ru",
    soundOn: true,
    playerName: "",
    gradeId: "g14",
    charId: "batyr",
    screen: "start",
    completedStations: {},
    stationScores: {},
    activeStationIdx: 0,
    activeTaskIdx: 0,
    taskAnswered: false,
    lastAnswerCorrect: true,
    /* transient mechanic states */
    matchSelectedLeft: null,
    matchMatched: {},
    matchRightOrder: [],
    matchMistakes: 0,
    trayPicked: {},
    proverbPoolOrder: [],
    proverbPlaced: []
  };

  /* Web Audio API Engine */
  let audioCtx = null;
  function getAudioCtx() {
    if (!state.soundOn) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type, volume, delay) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.12, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playClick() {
    playTone(540, 0.07, "triangle", 0.07, 0);
  }

  function playSuccess() {
    playTone(523.25, 0.16, "triangle", 0.12, 0);
    playTone(659.25, 0.18, "triangle", 0.12, 0.1);
    playTone(783.99, 0.28, "triangle", 0.14, 0.2);
  }

  function playWrong() {
    playTone(280, 0.18, "sine", 0.1, 0);
    playTone(220, 0.22, "sine", 0.09, 0.12);
  }

  function playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach(function (n, idx) {
      playTone(n, 0.26, "triangle", 0.13, idx * 0.11);
    });
  }

  function playInstrument(inst) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (inst === "dombra") {
      // Rhythmic Kazakh dombra plucked fifths (D-A motif)
      const seq = [293.66, 440, 392, 440, 587.33, 440, 329.63, 293.66];
      seq.forEach(function (f, i) {
        playTone(f, 0.16, "triangle", 0.13, i * 0.12);
        playTone(f * 0.5, 0.14, "sine", 0.05, i * 0.12);
      });
    } else if (inst === "kobyz") {
      // Deep bowed haunting kobyz phrase
      const seq = [196, 220, 261.63, 220, 196];
      seq.forEach(function (f, i) {
        playTone(f, 0.42, "sawtooth", 0.045, i * 0.32);
      });
    } else if (inst === "zhetigen") {
      // Harp-like bright pentatonic arpeggio
      const seq = [392, 440, 523.25, 587.33, 659.25, 783.99, 880];
      seq.forEach(function (f, i) {
        playTone(f, 0.36, "sine", 0.1, i * 0.1);
      });
    } else if (inst === "sybyzgy") {
      // Airy pastoral flute phrase
      const seq = [587.33, 659.25, 783.99, 659.25, 587.33, 523.25];
      seq.forEach(function (f, i) {
        playTone(f, 0.3, "sine", 0.09, i * 0.22);
      });
    }
  }

  /* Helpers */
  function $(id) {
    return document.getElementById(id);
  }

  function getUI() {
    return DATA.ui[state.lang];
  }

  function getChar() {
    return DATA.characters.find(function (c) { return c.id === state.charId; }) || DATA.characters[0];
  }

  function getGrade() {
    return DATA.grades.find(function (g) { return g.id === state.gradeId; }) || DATA.grades[0];
  }

  function getStation() {
    return DATA.stations[state.activeStationIdx];
  }

  function getActiveTask() {
    return getStation().tasks[state.gradeId][state.activeTaskIdx];
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function getCompletedCount() {
    return Object.keys(state.completedStations).length;
  }

  function getTotalScore() {
    return Object.values(state.stationScores).reduce(function (a, b) { return a + b; }, 0);
  }

  /* Screen Switching */
  function showScreen(name) {
    state.screen = name;
    ["Start", "Map", "Station", "Diploma"].forEach(function (s) {
      const el = $("screen" + s);
      if (el) el.classList.toggle("active", s.toLowerCase() === name);
    });
    window.scrollTo({ top: 0, behavior: "instant" });
    renderAll();
  }

  /* Renderers */
  function renderStaticUI() {
    const ui = getUI();
    document.documentElement.lang = state.lang === "kz" ? "kk" : "ru";
    document.title = ui.pageTitle;
    $("brandTitle").textContent = ui.brandTitle;
    $("brandSub").textContent = ui.brandSub;
    $("heroBadge").textContent = ui.heroBadge;
    $("heroHeading").textContent = ui.heroHeading;
    $("heroLead").textContent = ui.heroLead;
    $("setupStep1Title").textContent = ui.setupStep1Title;
    $("nameLabel").textContent = ui.nameLabel;
    $("playerNameInput").placeholder = ui.namePlaceholder;
    $("gradeLabel").textContent = ui.gradeLabel;
    $("setupStep2Title").textContent = ui.setupStep2Title;
    $("btnStartText").textContent = ui.btnStartText;
    $("mapHeading").textContent = ui.mapHeading;
    $("mapProgressLabel").textContent = ui.mapProgressLabel;
    $("btnChangeSetup").textContent = ui.btnChangeSetup;
    $("btnGoDiploma").textContent = ui.btnGoDiploma;
    $("btnBackText").textContent = ui.btnBackText;
    $("factTag").textContent = ui.factTag;
    $("diplomaHeading").textContent = ui.diplomaHeading;
    $("diplomaLead").textContent = ui.diplomaLead;
    $("collectionTitle").textContent = ui.collectionTitle;
    $("dipKicker").textContent = ui.dipKicker;
    $("dipTitle").textContent = ui.dipTitle;
    $("dipSubtitle").textContent = ui.dipSubtitle;
    $("dipAwarded").textContent = ui.dipAwarded;
    $("dipBodyText").textContent = ui.dipBody;
    $("btnDownloadText").textContent = ui.btnDownloadText;
    $("btnPrintDiploma").textContent = ui.btnPrintDiploma;
    $("btnRestartQuest").textContent = ui.btnRestartQuest;
    $("footerTagline").textContent = ui.footerTagline;
    $("footerAuthorLabel").textContent = ui.footerAuthor;

    $("langRu").classList.toggle("active", state.lang === "ru");
    $("langRu").setAttribute("aria-pressed", String(state.lang === "ru"));
    $("langKz").classList.toggle("active", state.lang === "kz");
    $("langKz").setAttribute("aria-pressed", String(state.lang === "kz"));
  }

  function renderStartScreen() {
    const gradeGrid = $("gradeGrid");
    gradeGrid.innerHTML = "";
    DATA.grades.forEach(function (g) {
      const info = g[state.lang];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "grade-card" + (state.gradeId === g.id ? " selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(state.gradeId === g.id));
      btn.innerHTML =
        '<div class="grade-card-head">' +
          '<span class="grade-card-title">' + info.title + '</span>' +
          '<span class="grade-card-badge">' + info.badge + '</span>' +
        '</div>' +
        '<span class="grade-card-desc">' + info.desc + '</span>';
      btn.addEventListener("click", function () {
        playClick();
        if (state.gradeId !== g.id) {
          state.gradeId = g.id;
          state.completedStations = {};
          state.stationScores = {};
        }
        renderStartScreen();
      });
      gradeGrid.appendChild(btn);
    });

    const charGrid = $("charGrid");
    charGrid.innerHTML = "";
    DATA.characters.forEach(function (c) {
      const info = c[state.lang];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "char-card" + (state.charId === c.id ? " selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(state.charId === c.id));
      btn.innerHTML =
        '<div class="char-img-ring"><img src="' + c.img + '" alt="' + info.name + '" width="88" height="88"></div>' +
        '<span class="char-name">' + info.name + '</span>' +
        '<span class="char-role">' + info.role + '</span>';
      btn.addEventListener("click", function () {
        playClick();
        state.charId = c.id;
        renderStartScreen();
      });
      charGrid.appendChild(btn);
    });

    const activeChar = getChar()[state.lang];
    $("charPreviewQuote").textContent = "«" + activeChar.greeting + "»";
  }

  function renderMapScreen() {
    const ui = getUI();
    const ch = getChar();
    const chInfo = ch[state.lang];
    const grInfo = getGrade()[state.lang];
    const doneCount = getCompletedCount();

    $("mapGuideImg").src = ch.img;
    $("mapGuideImg").alt = chInfo.name;
    $("mapGuideName").textContent = chInfo.name;
    $("mapGradePill").textContent = grInfo.title;
    $("mapGuideLine").textContent = doneCount === DATA.stations.length ? ui.mapPromptAllDone : chInfo.mapIntro;

    $("mapProgressValue").textContent = doneCount + " / " + DATA.stations.length;
    $("mapProgressFill").style.width = Math.round((doneCount / DATA.stations.length) * 100) + "%";

    const tray = $("mapArtifactTray");
    tray.innerHTML = "";
    DATA.stations.forEach(function (st) {
      const dot = document.createElement("div");
      const isDone = Boolean(state.completedStations[st.id]);
      dot.className = "artifact-dot" + (isDone ? " collected" : "");
      dot.title = st[state.lang].artifact;
      dot.innerHTML = ICONS[st.icon];
      tray.appendChild(dot);
    });

    const grid = $("stationsGrid");
    grid.innerHTML = "";
    DATA.stations.forEach(function (st, idx) {
      const info = st[state.lang];
      const isDone = Boolean(state.completedStations[st.id]);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "station-card" + (isDone ? " completed" : "");
      card.setAttribute("data-station-id", st.id);
      card.innerHTML =
        '<div class="station-card-top">' +
          '<div class="station-num">' + ICONS[st.icon] + '</div>' +
          '<span class="station-status-tag">' + (isDone ? ui.statusDone : ui.statusOpen) + '</span>' +
        '</div>' +
        '<h3>' + (idx + 1) + '. ' + info.title + '</h3>' +
        '<p>' + info.subtitle + '</p>' +
        '<div class="station-artifact-line">' + ui.artifactPrefix + ' ' + info.artifact + '</div>';
      card.addEventListener("click", function () {
        playClick();
        openStation(idx);
      });
      grid.appendChild(card);
    });

    $("mapFinishBar").classList.toggle("hidden", doneCount < DATA.stations.length);
  }

  function openStation(idx) {
    state.activeStationIdx = idx;
    state.activeTaskIdx = 0;
    state.stationScores[DATA.stations[idx].id] = 0;
    prepareTaskState();
    showScreen("station");
  }

  function prepareTaskState() {
    state.taskAnswered = false;
    state.lastAnswerCorrect = true;
    state.matchSelectedLeft = null;
    state.matchMatched = {};
    state.matchMistakes = 0;
    state.trayPicked = {};
    state.proverbPlaced = [];

    const task = getActiveTask();
    if (task.type === "match") {
      const count = task[state.lang].pairs.length;
      const indices = [];
      for (let i = 0; i < count; i++) indices.push(i);
      state.matchRightOrder = shuffleArray(indices);
    } else if (task.type === "proverb") {
      const words = task[state.lang].words;
      const indices = words.map(function (_, i) { return i; });
      let shuffled = shuffleArray(indices);
      if (shuffled.every(function (v, i) { return v === i; }) && shuffled.length > 1) {
        const t = shuffled[0];
        shuffled[0] = shuffled[1];
        shuffled[1] = t;
      }
      state.proverbPoolOrder = shuffled;
    }
  }

  function renderStationScreen() {
    const ui = getUI();
    const st = getStation();
    const stInfo = st[state.lang];
    const ch = getChar();
    const chInfo = ch[state.lang];
    const tasks = st.tasks[state.gradeId];
    const task = tasks[state.activeTaskIdx];
    const tInfo = task[state.lang];

    $("stationStepPill").textContent = ui.stepLabel(state.activeTaskIdx + 1, tasks.length);
    $("stationIconBadge").innerHTML = ICONS[st.icon];
    $("stationTitle").textContent = stInfo.title;
    $("stationSubtitle").textContent = stInfo.subtitle;

    $("stationGuideImg").src = ch.img;
    $("stationGuideImg").alt = chInfo.name;
    $("stationGuideName").textContent = chInfo.name;

    if (!state.taskAnswered) {
      let hint = chInfo.mapIntro;
      if (task.type === "match") hint = ui.matchHint;
      else if (task.type === "audio") hint = ui.audioListenHint;
      else if (task.type === "tray") hint = ui.pickHint(task.pickCount);
      else if (task.type === "proverb") hint = ui.proverbHint;
      $("stationGuideText").textContent = hint;
    } else {
      $("stationGuideText").textContent = state.lastAnswerCorrect ? chInfo.praise : chInfo.encourage;
    }

    $("taskPrompt").textContent = tInfo.prompt;
    const area = $("taskInteractive");
    area.innerHTML = "";

    if (task.type === "choice" || task.type === "audio") {
      if (task.type === "audio" && task.instruments) {
        const bar = document.createElement("div");
        bar.className = "audio-bar";
        task.instruments.forEach(function (inst) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "audio-play-btn";
          btn.innerHTML = ICONS.play + "<span>" + ui.audioLabels[inst] + "</span>";
          btn.addEventListener("click", function () {
            playInstrument(inst);
            btn.classList.add("playing");
            setTimeout(function () { btn.classList.remove("playing"); }, 900);
          });
          bar.appendChild(btn);
        });
        area.appendChild(bar);
      }

      const letters = ["A", "B", "C", "D"];
      const grid = document.createElement("div");
      grid.className = "options-grid";
      tInfo.options.forEach(function (opt, i) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-btn";
        btn.disabled = state.taskAnswered;
        if (state.taskAnswered) {
          if (i === tInfo.answer) btn.classList.add("correct");
          else if (state.chosenOption === i) btn.classList.add("wrong");
        }
        btn.innerHTML = '<span class="option-letter">' + letters[i] + '</span><span>' + opt + '</span>';
        btn.addEventListener("click", function () {
          if (state.taskAnswered) return;
          state.chosenOption = i;
          finishTask(i === tInfo.answer);
        });
        grid.appendChild(btn);
      });
      area.appendChild(grid);
    } else if (task.type === "match") {
      const pairs = tInfo.pairs;
      if (state.matchRightOrder.length !== pairs.length) {
        state.matchRightOrder = shuffleArray(pairs.map(function (_, i) { return i; }));
      }
      const layout = document.createElement("div");
      layout.className = "match-layout";

      const leftCol = document.createElement("div");
      leftCol.className = "match-col";
      pairs.forEach(function (pair, i) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "match-tile";
        if (state.matchMatched[i]) btn.classList.add("matched");
        else if (state.matchSelectedLeft === i) btn.classList.add("selected");
        btn.disabled = Boolean(state.matchMatched[i]) || state.taskAnswered;
        btn.textContent = pair[0];
        btn.addEventListener("click", function () {
          playClick();
          state.matchSelectedLeft = i;
          renderStationScreen();
        });
        leftCol.appendChild(btn);
      });

      const rightCol = document.createElement("div");
      rightCol.className = "match-col";
      state.matchRightOrder.forEach(function (origIdx) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "match-tile";
        if (state.matchMatched[origIdx]) btn.classList.add("matched");
        btn.disabled = Boolean(state.matchMatched[origIdx]) || state.taskAnswered;
        btn.textContent = pairs[origIdx][1];
        btn.addEventListener("click", function () {
          if (state.matchSelectedLeft === null) return;
          if (state.matchSelectedLeft === origIdx) {
            playSuccess();
            state.matchMatched[origIdx] = true;
            state.matchSelectedLeft = null;
            if (Object.keys(state.matchMatched).length === pairs.length) {
              finishTask(state.matchMistakes === 0);
            } else {
              renderStationScreen();
            }
          } else {
            playWrong();
            state.matchMistakes += 1;
            btn.classList.add("shake");
            setTimeout(function () { btn.classList.remove("shake"); }, 450);
          }
        });
        rightCol.appendChild(btn);
      });

      layout.appendChild(leftCol);
      layout.appendChild(rightCol);
      area.appendChild(layout);
    } else if (task.type === "tray") {
      const grid = document.createElement("div");
      grid.className = "tray-grid";
      tInfo.items.forEach(function (item, i) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tray-item";
        const picked = Boolean(state.trayPicked[i]);
        if (!state.taskAnswered && picked) btn.classList.add("picked");
        if (state.taskAnswered) {
          if (item.correct) btn.classList.add("correct");
          else if (picked && !item.correct) btn.classList.add("wrong");
        }
        btn.disabled = state.taskAnswered;
        btn.innerHTML = "<strong>" + item.name + "</strong><span>" + item.desc + "</span>";
        btn.addEventListener("click", function () {
          playClick();
          if (state.trayPicked[i]) {
            delete state.trayPicked[i];
          } else if (Object.keys(state.trayPicked).length < task.pickCount) {
            state.trayPicked[i] = true;
          }
          renderStationScreen();
        });
        grid.appendChild(btn);
      });
      area.appendChild(grid);

      if (!state.taskAnswered) {
        const actions = document.createElement("div");
        actions.className = "mechanic-actions";
        const btnCheck = document.createElement("button");
        btnCheck.type = "button";
        btnCheck.className = "btn-primary";
        btnCheck.textContent = ui.btnCheck;
        btnCheck.disabled = Object.keys(state.trayPicked).length !== task.pickCount;
        btnCheck.addEventListener("click", function () {
          const ok = tInfo.items.every(function (it, idx) {
            return Boolean(it.correct) === Boolean(state.trayPicked[idx]);
          });
          finishTask(ok);
        });
        actions.appendChild(btnCheck);
        area.appendChild(actions);
      }
    } else if (task.type === "proverb") {
      const words = tInfo.words;
      if (state.proverbPoolOrder.length !== words.length) {
        state.proverbPoolOrder = shuffleArray(words.map(function (_, i) { return i; }));
        state.proverbPlaced = [];
      }
      const zone = document.createElement("div");
      zone.className = "proverb-answer-zone";
      state.proverbPlaced.forEach(function (wordIdx, pos) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "word-chip placed";
        chip.disabled = state.taskAnswered;
        chip.textContent = words[wordIdx];
        chip.addEventListener("click", function () {
          if (state.taskAnswered) return;
          playClick();
          state.proverbPlaced.splice(pos, 1);
          renderStationScreen();
        });
        zone.appendChild(chip);
      });
      area.appendChild(zone);

      const pool = document.createElement("div");
      pool.className = "proverb-pool";
      state.proverbPoolOrder.forEach(function (wordIdx) {
        const isUsed = state.proverbPlaced.indexOf(wordIdx) !== -1;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "word-chip" + (isUsed ? " used" : "");
        chip.disabled = isUsed || state.taskAnswered;
        chip.textContent = words[wordIdx];
        chip.addEventListener("click", function () {
          if (isUsed || state.taskAnswered) return;
          playClick();
          state.proverbPlaced.push(wordIdx);
          renderStationScreen();
        });
        pool.appendChild(chip);
      });
      area.appendChild(pool);

      if (!state.taskAnswered) {
        const actions = document.createElement("div");
        actions.className = "mechanic-actions";
        const btnCheck = document.createElement("button");
        btnCheck.type = "button";
        btnCheck.className = "btn-primary";
        btnCheck.textContent = ui.btnCheck;
        btnCheck.disabled = state.proverbPlaced.length !== words.length;
        btnCheck.addEventListener("click", function () {
          const built = state.proverbPlaced.map(function (idx) { return words[idx]; }).join(" ");
          const target = words.join(" ");
          finishTask(built === target);
        });
        const btnReset = document.createElement("button");
        btnReset.type = "button";
        btnReset.className = "btn-secondary";
        btnReset.textContent = ui.btnReset;
        btnReset.addEventListener("click", function () {
          playClick();
          state.proverbPlaced = [];
          renderStationScreen();
        });
        actions.appendChild(btnCheck);
        actions.appendChild(btnReset);
        area.appendChild(actions);
      }
    }

    const fb = $("feedbackCard");
    if (state.taskAnswered) {
      fb.classList.remove("hidden");
      fb.classList.toggle("is-wrong", !state.lastAnswerCorrect);
      $("feedbackStatus").textContent = state.lastAnswerCorrect ? ui.correctTitle : ui.wrongTitle;
      $("feedbackExplain").textContent = tInfo.explain;
      $("factText").textContent = tInfo.fact;
      const isLast = state.activeTaskIdx >= tasks.length - 1;
      $("btnNextTask").textContent = isLast ? ui.btnFinishStation : ui.btnNextTask;
    } else {
      fb.classList.add("hidden");
    }
  }

  function finishTask(isCorrect) {
    state.taskAnswered = true;
    state.lastAnswerCorrect = isCorrect;
    if (isCorrect) {
      playSuccess();
      const stId = getStation().id;
      state.stationScores[stId] = (state.stationScores[stId] || 0) + 1;
    } else {
      playWrong();
    }
    renderStationScreen();
  }

  function renderDiplomaScreen() {
    const ui = getUI();
    const ch = getChar();
    const grInfo = getGrade()[state.lang];
    const studentName = (state.playerName || "").trim() || ui.defaultStudent;
    const totalTasks = DATA.stations.length * 2;
    const score = Math.min(totalTasks, getTotalScore());
    const dateStr = new Date().toLocaleDateString(state.lang === "kz" ? "kk-KZ" : "ru-RU");

    $("dipCharImg").src = ch.img;
    $("dipCharImg").alt = ch[state.lang].name;
    $("dipStudentName").textContent = studentName;
    $("dipMetaLine").textContent = ui.dipMeta(grInfo.title, score, totalTasks);
    $("dipDate").textContent = dateStr;

    const grid = $("diplomaCollectionGrid");
    grid.innerHTML = "";
    DATA.stations.forEach(function (st) {
      const item = document.createElement("div");
      item.className = "collection-item";
      item.innerHTML =
        '<div class="collection-item-icon">' + ICONS[st.icon] + '</div>' +
        '<span>' + st[state.lang].artifact + '</span>';
      grid.appendChild(item);
    });
  }

  function renderAll() {
    renderStaticUI();
    if (state.screen === "start") renderStartScreen();
    else if (state.screen === "map") renderMapScreen();
    else if (state.screen === "station") renderStationScreen();
    else if (state.screen === "diploma") renderDiplomaScreen();
  }

  /* Canvas PNG Diploma Export (with 3D Character Portrait + Golden Shanyrak Emblem) */
  function loadImage(src) {
    return new Promise(function (resolve) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    let curY = y;
    for (let n = 0; n < words.length; n++) {
      const test = line + words[n] + " ";
      if (ctx.measureText(test).width > maxWidth && n > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[n] + " ";
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), x, curY);
  }

  async function downloadDiplomaPng() {
    const canvas = $("diplomaCanvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const ui = getUI();
    const ch = getChar();
    const grInfo = getGrade()[state.lang];
    const studentName = (state.playerName || "").trim() || ui.defaultStudent;
    const totalTasks = DATA.stations.length * 2;
    const score = Math.min(totalTasks, getTotalScore());
    const dateStr = new Date().toLocaleDateString(state.lang === "kz" ? "kk-KZ" : "ru-RU");

    const [emblemImg, charImg] = await Promise.all([
      loadImage("media/diploma-emblem.webp"),
      loadImage(ch.img)
    ]);

    // Cream parchment background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#FFFDF7");
    bg.addColorStop(1, "#FBF0D4");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Outer sapphire frame
    ctx.strokeStyle = "#0D3B66";
    ctx.lineWidth = 22;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // Inner gold double frame
    ctx.strokeStyle = "#D4A017";
    ctx.lineWidth = 5;
    ctx.strokeRect(52, 52, W - 104, H - 104);
    ctx.lineWidth = 2;
    ctx.strokeRect(64, 64, W - 128, H - 128);

    // Draw circular emblem (top-left) and 3D character portrait (top-right)
    function drawCircleImg(img, cx, cy, r, borderColor) {
      if (!img) return;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 6;
      ctx.stroke();
    }

    drawCircleImg(emblemImg, 210, 210, 92, "#D4A017");
    drawCircleImg(charImg, W - 210, 210, 92, "#0E8A8A");

    // Titles
    ctx.textAlign = "center";
    ctx.fillStyle = "#0E8A8A";
    ctx.font = "800 24px Montserrat, sans-serif";
    ctx.fillText(ui.dipKicker, W / 2, 165);

    ctx.fillStyle = "#0D3B66";
    ctx.font = "900 72px Montserrat, sans-serif";
    ctx.fillText(ui.dipTitle, W / 2, 245);

    ctx.fillStyle = "#8A6400";
    ctx.font = "800 26px Montserrat, sans-serif";
    ctx.fillText(ui.dipSubtitle, W / 2, 295);

    // Student name
    ctx.fillStyle = "#4C6076";
    ctx.font = "700 28px Nunito, sans-serif";
    ctx.fillText(ui.dipAwarded, W / 2, 385);

    ctx.fillStyle = "#0D3B66";
    ctx.font = "900 62px Montserrat, sans-serif";
    ctx.fillText(studentName, W / 2, 465);

    // Gold underline
    ctx.strokeStyle = "#D4A017";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 280, 488);
    ctx.lineTo(W / 2 + 280, 488);
    ctx.stroke();

    // Meta line
    ctx.fillStyle = "#0E8A8A";
    ctx.font = "800 28px Nunito, sans-serif";
    ctx.fillText(ui.dipMeta(grInfo.title, score, totalTasks), W / 2, 545);

    // Body text
    ctx.fillStyle = "#14263B";
    ctx.font = "600 27px Nunito, sans-serif";
    wrapCanvasText(ctx, ui.dipBody, W / 2, 620, 1020, 40);

    // Collected artifacts ribbon
    const artNames = DATA.stations.map(function (st) { return st[state.lang].artifact; }).join("  |  ");
    ctx.fillStyle = "#8A6400";
    ctx.font = "800 21px Nunito, sans-serif";
    ctx.fillText(artNames, W / 2, 765);

    // Footer separator + SKAi contacts
    ctx.strokeStyle = "rgba(212, 160, 23, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 825);
    ctx.lineTo(W - 110, 825);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#0D3B66";
    ctx.font = "700 23px Nunito, sans-serif";
    ctx.fillText(dateStr, 115, 875);

    ctx.textAlign = "right";
    ctx.fillText("Автор: SKAi | Instagram @skaibynadezhda | WhatsApp +7 776 022 12 92", W - 115, 875);

    const link = document.createElement("a");
    link.download = "SKAi-diplom-Altyn-Shanyrak.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  /* Event Wiring */
  $("langRu").addEventListener("click", function () {
    playClick();
    state.lang = "ru";
    renderAll();
  });

  $("langKz").addEventListener("click", function () {
    playClick();
    state.lang = "kz";
    renderAll();
  });

  $("btnSound").addEventListener("click", function () {
    state.soundOn = !state.soundOn;
    $("btnSound").setAttribute("aria-pressed", String(state.soundOn));
    $("iconSoundOn").classList.toggle("hidden", !state.soundOn);
    $("iconSoundOff").classList.toggle("hidden", state.soundOn);
    if (state.soundOn) playClick();
  });

  $("btnHomeBrand").addEventListener("click", function () {
    playClick();
    showScreen("start");
  });

  $("playerNameInput").addEventListener("input", function (e) {
    state.playerName = e.target.value;
  });

  $("btnStartQuest").addEventListener("click", function () {
    playFanfare();
    state.playerName = $("playerNameInput").value.trim();
    showScreen("map");
  });

  $("btnChangeSetup").addEventListener("click", function () {
    playClick();
    showScreen("start");
  });

  $("btnBackToMap").addEventListener("click", function () {
    playClick();
    showScreen("map");
  });

  $("btnNextTask").addEventListener("click", function () {
    playClick();
    const st = getStation();
    const tasks = st.tasks[state.gradeId];
    if (state.activeTaskIdx < tasks.length - 1) {
      state.activeTaskIdx += 1;
      prepareTaskState();
      renderStationScreen();
    } else {
      state.completedStations[st.id] = true;
      playFanfare();
      if (getCompletedCount() === DATA.stations.length) {
        showScreen("diploma");
      } else {
        showScreen("map");
      }
    }
  });

  $("btnGoDiploma").addEventListener("click", function () {
    playFanfare();
    showScreen("diploma");
  });

  $("btnDownloadDiploma").addEventListener("click", function () {
    playClick();
    downloadDiplomaPng();
  });

  $("btnPrintDiploma").addEventListener("click", function () {
    playClick();
    window.print();
  });

  $("btnRestartQuest").addEventListener("click", function () {
    playClick();
    state.completedStations = {};
    state.stationScores = {};
    showScreen("start");
  });

  /* Initial Render */
  renderAll();
})();

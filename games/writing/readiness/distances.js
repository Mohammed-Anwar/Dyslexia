// Writing > Readiness > Spacing & Distance Calibration
// 15 rounds in 3 levels (phases). Mistakes and score are tracked silently in window.GameResults.
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);

  // DATABASE: one entry per round. phase = level (1-3). say = spoken instruction.
  const gameData = [
    // Phase 1: cable calibration (drag the right cable)
    { phase: 1, badge: "Phase 1: Power Cable Calibration", title: "Drag and drop the correct cable to connect the two power nodes.", targetWidth: 70, neededKey: "short", say: "Drag the short cable to connect the two power nodes." },
    { phase: 1, badge: "Phase 1: Power Cable Calibration", title: "Drag and drop the correct cable to connect the two power nodes.", targetWidth: 230, neededKey: "long", say: "Drag the long cable to connect the two power nodes." },
    { phase: 1, badge: "Phase 1: Power Cable Calibration", title: "Drag and drop the correct cable to connect the two power nodes.", targetWidth: 140, neededKey: "medium", say: "Drag the medium cable to connect the two power nodes." },
    { phase: 1, badge: "Phase 1: Power Cable Calibration", title: "Drag and drop the correct cable to connect the two power nodes.", targetWidth: 70, neededKey: "short", say: "Drag the short cable to connect the two power nodes." },
    { phase: 1, badge: "Phase 1: Power Cable Calibration", title: "Drag and drop the correct cable to connect the two power nodes.", targetWidth: 230, neededKey: "long", say: "Drag the long cable to connect the two power nodes." },

    // Phase 2: letter spacing (tap the right word)
    { phase: 2, badge: "Phase 2: Letter Spacing", title: "Select the block with natural and readable letter spacing.", word: "CAT", options: [{ spacing: "-6px", correct: false }, { spacing: "6px", correct: true }, { spacing: "22px", correct: false }], say: "Tap the word with natural, readable letter spacing." },
    { phase: 2, badge: "Phase 2: Letter Spacing", title: "Select the block with natural and readable letter spacing.", word: "SUN", options: [{ spacing: "24px", correct: false }, { spacing: "6px", correct: true }, { spacing: "-6px", correct: false }], say: "Tap the word with natural, readable letter spacing." },
    { phase: 2, badge: "Phase 2: Letter Spacing", title: "Select the block with natural and readable letter spacing.", word: "DOG", options: [{ spacing: "6px", correct: true }, { spacing: "-6px", correct: false }, { spacing: "24px", correct: false }], say: "Tap the word with natural, readable letter spacing." },
    { phase: 2, badge: "Phase 2: Letter Spacing", title: "Select the block with natural and readable letter spacing.", word: "ROBOT", options: [{ spacing: "-6px", correct: false }, { spacing: "24px", correct: false }, { spacing: "6px", correct: true }], say: "Tap the word with natural, readable letter spacing." },
    { phase: 2, badge: "Phase 2: Letter Spacing", title: "Select the block with natural and readable letter spacing.", word: "SPACE", options: [{ spacing: "6px", correct: true }, { spacing: "24px", correct: false }, { spacing: "-6px", correct: false }], say: "Tap the word with natural, readable letter spacing." },

    // Phase 3: word spacing (insert space bars)
    { phase: 3, badge: "Phase 3: Word Spacing", title: "Tap the gap slots to insert Space Bars between the words.", rawText: "Thecatisbig", gapIndices: [2, 5, 7], say: "Tap the gaps to add space bars between the words, then press Calibrate Spacing." },
    { phase: 3, badge: "Phase 3: Word Spacing", title: "Tap the gap slots to insert Space Bars between the words.", rawText: "Iseeastar", gapIndices: [0, 3, 4], say: "Tap the gaps to add space bars between the words, then press Calibrate Spacing." },
    { phase: 3, badge: "Phase 3: Word Spacing", title: "Tap the gap slots to insert Space Bars between the words.", rawText: "Fixtheline", gapIndices: [2, 5], say: "Tap the gaps to add space bars between the words, then press Calibrate Spacing." },
    { phase: 3, badge: "Phase 3: Word Spacing", title: "Tap the gap slots to insert Space Bars between the words.", rawText: "Runtomars", gapIndices: [2, 4], say: "Tap the gaps to add space bars between the words, then press Calibrate Spacing." },
    { phase: 3, badge: "Phase 3: Word Spacing", title: "Tap the gap slots to insert Space Bars between the words.", rawText: "Acoolbot", gapIndices: [0, 4], say: "Tap the gaps to add space bars between the words, then press Calibrate Spacing." }
  ];

  // Fixed order (no shuffle)
  const CABLE_OPTIONS = [
    { key: "short", width: 70 },
    { key: "medium", width: 140 },
    { key: "long", width: 230 }
  ];

  // One slot per level (phase). Never shown in the UI.
  const mistakes = new Array(gameData.length).fill(0);
  const POINTS_PER_LEVEL = 100, COST_PER_MISTAKE = 10;

  let levelIndex = 0;
  let selectedGaps = new Set();

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: stage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: gameData.length,
    gameVersion: Number(stage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  function say() {
    const r = gameData[levelIndex];
    if (r && window.GameHub) window.GameHub.speak(r.say, "en-US");
  }

  function mistake() {
    mistakes[gameData[levelIndex].phase - 1]++;
    tracker()?.mistake(levelIndex + 1);
  }

  function finish() {
    const levelScores = mistakes.map(m => Math.max(0, POINTS_PER_LEVEL - m * COST_PER_MISTAKE));
    window.GameResults = { mistakes: [...mistakes], levelScores, score: levelScores.reduce((a, b) => a + b, 0) };
  }

  // Pointer-based drag (mouse + touch). Moves with transform; onDrop gets the item's centre.
  function makeDrag(el, onDrop) {
    let down = false, sx = 0, sy = 0, dx = 0, dy = 0;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", e => {
      e.preventDefault();
      down = true;
      sx = e.clientX - dx; sy = e.clientY - dy;
      el.setPointerCapture(e.pointerId);
      el.classList.add("dragging");
    });
    el.addEventListener("pointermove", e => {
      if (!down) return;
      dx = e.clientX - sx; dy = e.clientY - sy;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    const up = e => {
      if (!down) return;
      down = false;
      try { el.releasePointerCapture(e.pointerId); } catch (_) {}
      el.classList.remove("dragging");
      const r = el.getBoundingClientRect();
      onDrop(r.left + r.width / 2, r.top + r.height / 2);
    };
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.resetPosition = () => { dx = 0; dy = 0; el.style.transform = ""; };
  }

  function renderLevel() {
    const r = gameData[levelIndex];
    selectedGaps.clear();
    tracker()?.setCurrentRound(levelIndex + 1);

    let html = `
      <style>
        .di-wrap{display:flex;flex-direction:column;align-items:center;gap:16px;padding:20px;width:100%;max-width:680px;margin:0 auto;box-sizing:border-box;font-family:'Segoe UI',Roboto,sans-serif;user-select:none;-webkit-user-select:none;}
        .di-top{display:flex;justify-content:space-between;align-items:center;width:100%;}
        .di-badge{background:#EBF8FF;color:var(--primary-blue,#4A90E2);border:1.5px solid var(--primary-blue,#4A90E2);padding:5px 14px;border-radius:20px;font-size:.85rem;font-weight:700;}
        .di-progress{color:var(--text-muted,#718096);font-weight:600;font-size:.9rem;margin:0;}
        .di-speak-btn{background:none;border:none;font-size:1.8rem;cursor:pointer;padding:5px;border-radius:50%;}
        .di-speak-btn:hover{background:#e2e8f0;}
        .di-title{font-size:1.15rem;font-weight:700;color:var(--text-dark,#2D3748);text-align:center;margin:0;line-height:1.4;}
        .di-scene-p1{display:flex;align-items:center;justify-content:center;gap:12px;background:var(--card-bg,#F2F5FB);border-radius:20px;padding:32px 20px;border:2px solid #E2E8F0;width:100%;box-sizing:border-box;min-height:120px;position:relative;}
        .di-node{font-size:2rem;background:white;border:2.5px solid var(--primary-blue,#4A90E2);border-radius:50%;width:52px;height:52px;display:flex;align-items:center;justify-content:center;z-index:2;}
        .di-drop-zone{height:32px;background:#E2E8F0;border:2px dashed #A0AEC0;border-radius:8px;transition:all .2s;display:flex;align-items:center;justify-content:center;}
        .di-drop-zone.hover{border-color:var(--primary-blue,#4A90E2);background:#EBF8FF;}
        .di-cable-tray{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;align-items:center;background:white;padding:20px;border-radius:16px;border:2px solid #E2E8F0;width:100%;box-sizing:border-box;}
        .di-cable-item{padding:12px 16px;background:var(--card-bg,#F2F5FB);border:2px solid #CBD5E0;border-radius:12px;cursor:grab;display:flex;align-items:center;justify-content:center;touch-action:none;transition:border-color .2s,box-shadow .2s;position:relative;}
        .di-cable-item:hover{border-color:var(--primary-blue,#4A90E2);box-shadow:0 4px 10px rgba(74,144,226,.15);}
        .di-cable-item.dragging{cursor:grabbing;opacity:.85;box-shadow:0 8px 20px rgba(0,0,0,.2);z-index:100;}
        .di-cable-item.solved{background:transparent;border:none;padding:0;box-shadow:none;cursor:default;}
        .di-cable-bar{height:10px;border-radius:5px;background:linear-gradient(90deg,var(--primary-blue,#4A90E2),#63B3ED);pointer-events:none;}
        .di-options{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;width:100%;}
        .di-word-card{padding:20px 28px;background:var(--card-bg,#F2F5FB);border:2px solid #E2E8F0;border-radius:16px;cursor:pointer;font-size:1.8rem;font-family:monospace;font-weight:bold;color:var(--text-dark,#2D3748);transition:all .2s;display:flex;justify-content:center;align-items:center;min-width:140px;}
        .di-word-card:hover{border-color:var(--primary-blue,#4A90E2);background:white;transform:translateY(-3px);box-shadow:0 6px 16px rgba(0,0,0,.06);}
        .di-word-card.done{opacity:.35;pointer-events:none;}
        .di-sentence-box{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;background:var(--card-bg,#F2F5FB);border:2px solid #E2E8F0;border-radius:20px;padding:28px 16px;width:100%;box-sizing:border-box;}
        .di-char{font-size:1.6rem;font-weight:800;font-family:monospace;color:var(--text-dark,#2D3748);background:white;width:40px;height:50px;display:flex;align-items:center;justify-content:center;border-radius:8px;border:1px solid #CBD5E0;}
        .di-gap-btn{height:50px;min-width:20px;background:white;border:2px dashed #A0AEC0;border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#A0AEC0;font-weight:bold;font-size:.85rem;padding:0 4px;transition:all .2s;}
        .di-gap-btn:hover{border-color:var(--primary-blue,#4A90E2);color:var(--primary-blue,#4A90E2);background:#EBF8FF;}
        .di-gap-btn.active{background:var(--primary-blue,#4A90E2);border:2px solid var(--primary-blue,#4A90E2);color:#FFF;min-width:36px;}
        .di-action-btn{padding:14px 32px;background:var(--primary-blue,#4A90E2);color:#FFF;font-size:1rem;font-weight:700;border:none;border-radius:50px;cursor:pointer;box-shadow:0 4px 0 #2B6CB0;transition:all .15s;}
        .di-action-btn:active{transform:translateY(2px);box-shadow:0 2px 0 #2B6CB0;}
      </style>
      <div class="di-wrap">
        <div class="di-top">
          <span class="di-badge">${r.badge}</span>
          <button id="di-speak-btn" class="di-speak-btn" title="Listen again">🔊</button>
        </div>
        <p class="di-progress">Round ${levelIndex + 1} / ${gameData.length}</p>`;

    if (r.phase === 1) {
      html += `
        <div class="di-scene-p1">
          <div class="di-node">⚡</div>
          <div class="di-drop-zone" id="di-line-target" style="width:${r.targetWidth}px;"></div>
          <div class="di-node">⚡</div>
        </div>
        <p class="di-title">${r.title}</p>
        <div class="di-cable-tray" id="di-cable-tray"></div>`;
      stage.innerHTML = html + `</div>`;
      setupCables(r);
    } else if (r.phase === 2) {
      html += `<p class="di-title">${r.title}</p><div class="di-options" id="di-options"></div>`;
      stage.innerHTML = html + `</div>`;
      const container = document.getElementById("di-options");
      r.options.forEach(o => {
        const card = document.createElement("div");
        card.className = "di-word-card";
        card.style.letterSpacing = o.spacing;
        card.textContent = r.word;
        card.onclick = (e) => {
          if (o.correct) {
            container.querySelectorAll(".di-word-card").forEach(c => c.classList.add("done"));
            correct(e);
          } else {
            card.classList.add("done");
            mistake();
            wrong();
          }
        };
        container.appendChild(card);
      });
    } else {
      html += `
        <p class="di-title">${r.title}</p>
        <div class="di-sentence-box" id="di-sentence-box"></div>
        <button class="di-action-btn" id="di-check-btn">Calibrate Spacing</button>`;
      stage.innerHTML = html + `</div>`;
      renderSentenceGaps(r);
      document.getElementById("di-check-btn").onclick = (e) => {
        const ok = selectedGaps.size === r.gapIndices.length && r.gapIndices.every(g => selectedGaps.has(g));
        if (ok) correct(e); else { mistake(); wrong(); }
      };
    }

    document.getElementById("di-speak-btn").onclick = say;
    say();
  }

  function setupCables(r) {
    const tray = document.getElementById("di-cable-tray");
    const dropZone = document.getElementById("di-line-target");
    if (!tray || !dropZone) return;

    const inside = (x, y) => {
      const d = dropZone.getBoundingClientRect();
      return x >= d.left && x <= d.right && y >= d.top && y <= d.bottom;
    };

    CABLE_OPTIONS.forEach(o => {
      const item = document.createElement("div");
      item.className = "di-cable-item";
      item.innerHTML = `<div class="di-cable-bar" style="width:${o.width}px;"></div>`;
      tray.appendChild(item);

      let solved = false;
      makeDrag(item, (x, y) => {
        if (solved) return;
        item.classList.remove("dragging");
        if (!inside(x, y)) { item.resetPosition(); dropZone.classList.remove("hover"); return; }
        dropZone.classList.remove("hover");
        if (o.key === r.neededKey) {
          solved = true;
          item.resetPosition();
          dropZone.innerHTML = "";
          dropZone.style.border = "none";
          dropZone.style.background = "transparent";
          item.classList.add("solved");
          dropZone.appendChild(item);
          correct({ clientX: x, clientY: y });
        } else {
          mistake();
          wrong();
          item.resetPosition();
        }
      });

      // Highlight the target while a cable is held over it
      item.addEventListener("pointermove", e => {
        if (!solved) dropZone.classList.toggle("hover", inside(e.clientX, e.clientY));
      });
    });
  }

  function renderSentenceGaps(r) {
    const box = document.getElementById("di-sentence-box");
    if (!box) return;
    box.innerHTML = "";
    for (let i = 0; i < r.rawText.length; i++) {
      const ch = document.createElement("div");
      ch.className = "di-char";
      ch.textContent = r.rawText[i];
      box.appendChild(ch);

      if (i < r.rawText.length - 1) {
        const gapBtn = document.createElement("button");
        const isActive = selectedGaps.has(i);
        gapBtn.className = `di-gap-btn ${isActive ? "active" : ""}`;
        gapBtn.textContent = isActive ? "SPACE" : "+";
        gapBtn.onclick = () => {
          if (selectedGaps.has(i)) selectedGaps.delete(i); else selectedGaps.add(i);
          renderSentenceGaps(r);
        };
        box.appendChild(gapBtn);
      }
    }
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      finish();
      window.GameHub.showComplete("System Calibrated!", "You matched and calibrated all 15 spacing modules.");
    } else {
      tracker()?.flush();
      levelIndex++;
      renderLevel();
    }
  }

  function correct(event) {
    window.GameHub.playSound("correct");
    const x = (event && event.clientX) || window.innerWidth / 2;
    const y = (event && event.clientY) || window.innerHeight / 2;
    window.GameHub.triggerVFX(x, y);
    setTimeout(nextRound, 1000);
  }

  function wrong() {
    window.GameHub.playSound("wrong");
  }

  renderLevel();
  window.nextRound = nextRound;
};
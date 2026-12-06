// Writing > Spelling > Silent letters
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);
  const POINTS_PER_ROUND = 10;

  // 15 rounds in 3 phases (5 rounds each): Discovery, Discrimination, Building
  const gameData = [
    // Phase 1: Discovery - click the silent letter
    { phase: 1, emoji: "🔪", word: "knife", silent: "k", prompt: "Click on the silent letter you write but don't pronounce!" },
    { phase: 1, emoji: "✍️", word: "write", silent: "w", prompt: "Click on the silent letter you write but don't pronounce!" },
    { phase: 1, emoji: "🧮", word: "comb", silent: "b", prompt: "Click on the silent letter you write but don't pronounce!" },
    { phase: 1, emoji: "👍", word: "thumb", silent: "b", prompt: "Click on the silent letter you write but don't pronounce!" },
    { phase: 1, emoji: "🏰", word: "castle", silent: "t", prompt: "Click on the silent letter you write but don't pronounce!" },

    // Phase 2: Discrimination - choose the correct spelling
    { phase: 2, emoji: "🧠", prompt: "Choose the correct word matching the picture.", correct: "know", options: ["no", "know"] },
    { phase: 2, emoji: "🦵", prompt: "Choose the correct word matching the picture.", correct: "knee", options: ["need", "knee"] },
    { phase: 2, emoji: "🎁", prompt: "Choose the correct word matching the picture.", correct: "wrap", options: ["rap", "wrap"] },
    { phase: 2, emoji: "🛑", prompt: "Choose the correct word matching the picture.", correct: "sign", options: ["sin", "sign"] },
    { phase: 2, emoji: "⏰", prompt: "Choose the correct word matching the picture.", correct: "hour", options: ["our", "hour"] },

    // Phase 3: Building - drag the letters in order
    { phase: 3, emoji: "⌚", word: "wrist", prompt: "Drag the letters to spell the word correctly. Don't forget the silent letter!" },
    { phase: 3, emoji: "❓", word: "doubt", prompt: "Drag the letters to spell the word correctly. Don't forget the silent letter!" },
    { phase: 3, emoji: "🏝️", word: "island", prompt: "Drag the letters to spell the word correctly. Don't forget the silent letter!" },
    { phase: 3, emoji: "💪", word: "muscle", prompt: "Drag the letters to spell the word correctly. Don't forget the silent letter!" },
    { phase: 3, emoji: "🛥️", word: "yacht", prompt: "Drag the letters to spell the word correctly. Don't forget the silent letter!" }
  ];

  let levelIndex = 0;
  let busy = false;
  let score = 0;
  let mistakes = new Array(gameData.length).fill(0);   // one slot per level (round)
  window.gameStats = { get score() { return score; }, mistakes: mistakes };

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: stage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: gameData.length,
    gameVersion: Number(stage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  const instructionOf = r => (r.phase === 2 ? r.prompt : `${r.prompt} The word is ${r.word}.`);
  const speakInstruction = r => window.GameHub.speak(instructionOf(r));
  const addMistake = () => {
    mistakes[levelIndex]++;
    tracker()?.mistake(levelIndex + 1);
  };

  function roundWon(x, y) {
    busy = true;
    score += POINTS_PER_ROUND;
    window.GameHub.playSound("correct");
    if (x !== undefined) window.GameHub.triggerVFX(x, y);
    setTimeout(nextRound, 1100);
  }

  function wrongFeedback(msg) {
    window.GameHub.playSound("wrong");
    window.GameHub.speak(msg);
  }

  function shake(el, baseColor, baseBorder) {
    el.style.borderColor = "#E53E3E";
    el.style.color = "#E53E3E";
    el.style.transform = "translateX(-5px)";
    setTimeout(() => { el.style.transform = "translateX(5px)"; }, 50);
    setTimeout(() => {
      el.style.transform = "translateX(0)";
      el.style.borderColor = baseBorder;
      el.style.color = baseColor;
    }, 100);
  }

  function listenButton(round) {
    const b = document.createElement("button");
    b.style.cssText = "margin-top:20px; padding:10px 20px; border-radius:50px; border:none; background:var(--primary-blue); color:white; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:8px; font-size:1rem; box-shadow:0 3px 0 #2b6cb0;";
    b.innerHTML = `<span class="gemoji">🔊</span> Listen`;
    b.onclick = () => { window.GameHub.playSound("click"); speakInstruction(round); };
    return b;
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      window.GameHub.showComplete("Silent Letter Master!", "You discovered, identified, and built words with silent letters perfectly.");
    } else {
      tracker()?.flush();
      levelIndex++;
      renderLevel();
    }
  }

  function renderLevel() {
    const round = gameData[levelIndex];
    busy = false;
    tracker()?.setCurrentRound(levelIndex + 1);
    stage.innerHTML = "";

    const wrap = document.createElement("div");
    wrap.className = "cd-wrap";
    wrap.innerHTML = `
      <div style="width:100%; display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; padding:0 10px;">
        <span style="font-weight:700; color:var(--primary-blue); font-size:1.1rem;">Round ${levelIndex + 1}/${gameData.length}</span>
        <span style="font-weight:600; color:var(--text-muted); font-size:0.85rem; background:var(--card-bg); padding:4px 12px; border-radius:20px;">Phase ${round.phase}</span>
      </div>
      <div class="gemoji" style="text-align:center; font-size:4.5rem; margin:10px 0; filter:drop-shadow(0 4px 6px rgba(0,0,0,0.1));">${round.emoji}</div>`;

    // ================= PHASE 1: Discovery =================
    if (round.phase === 1) {
      const wordContainer = document.createElement("div");
      wordContainer.style.cssText = "display:flex; gap:8px; font-size:3.5rem; font-weight:800; color:var(--text-dark); margin:20px 0;";

      round.word.split("").forEach(char => {
        const span = document.createElement("span");
        span.innerText = char;
        span.style.cssText = "cursor:pointer; padding:0 4px; border-radius:8px; transition:all 0.3s; user-select:none;";
        span.onmouseenter = () => { if (!span.classList.contains("found")) span.style.background = "#EBF8FF"; };
        span.onmouseleave = () => { if (!span.classList.contains("found")) span.style.background = "transparent"; };
        span.onclick = (e) => {
          if (busy || span.classList.contains("found")) return;
          if (char === round.silent) {
            span.style.color = "var(--primary-green)";
            span.style.background = "rgba(72,187,120,0.1)";
            span.classList.add("found");
            roundWon(e.clientX, e.clientY);
          } else {
            addMistake();
            wrongFeedback("Try again");
            span.style.color = "#E53E3E";
            setTimeout(() => { if (!span.classList.contains("found")) span.style.color = "var(--text-dark)"; }, 400);
          }
        };
        wordContainer.appendChild(span);
      });
      wrap.appendChild(wordContainer);

    // ================= PHASE 2: Discrimination =================
    } else if (round.phase === 2) {
      const optionsContainer = document.createElement("div");
      optionsContainer.style.cssText = "display:flex; gap:20px; justify-content:center; margin-top:10px;";

      round.options.forEach(opt => {
        const btn = document.createElement("div");
        btn.style.cssText = "width:140px; height:80px; border-radius:16px; background:white; border:3px solid var(--primary-blue); display:flex; align-items:center; justify-content:center; font-size:2rem; font-weight:800; color:var(--primary-blue); cursor:pointer; transition:all 0.2s; box-shadow:0 4px 0 #2b6cb0; user-select:none;";
        btn.innerText = opt;
        btn.onclick = (e) => {
          if (busy) return;
          if (opt === round.correct) {
            btn.style.background = "var(--primary-green)";
            btn.style.color = "white";
            btn.style.borderColor = "var(--primary-green)";
            btn.style.boxShadow = "0 4px 0 #2f855a";
            window.GameHub.speak(opt);
            roundWon(e.clientX, e.clientY);
          } else {
            addMistake();
            wrongFeedback("Try again");
            shake(btn, "var(--primary-blue)", "var(--primary-blue)");
          }
        };
        optionsContainer.appendChild(btn);
      });
      wrap.appendChild(optionsContainer);

    // ================= PHASE 3: Building =================
    } else if (round.phase === 3) {
      const slotsContainer = document.createElement("div");
      slotsContainer.style.cssText = "display:flex; gap:8px; margin:20px 0; justify-content:center;";
      const slots = round.word.split("").map(ch => {
        const slot = document.createElement("div");
        slot.className = "sl-slot";
        slot.dataset.expected = ch;
        slot.style.cssText = "width:55px; height:65px; border-bottom:4px solid var(--primary-blue); display:flex; align-items:center; justify-content:center; font-size:2.2rem; font-weight:800; color:var(--primary-blue); background:rgba(74,144,226,0.05); border-radius:8px 8px 0 0; transition:all 0.3s;";
        slot.innerText = "?";
        slotsContainer.appendChild(slot);
        return slot;
      });
      wrap.appendChild(slotsContainer);

      // Tiles appear in spelling order (no randomization)
      const tray = document.createElement("div");
      tray.style.cssText = "display:flex; gap:12px; flex-wrap:wrap; justify-content:center; max-width:450px; margin-top:10px;";
      let placed = 0;

      round.word.split("").forEach(ch => {
        const tile = document.createElement("div");
        tile.className = "sl-tile";
        tile.style.cssText = "width:55px; height:55px; border-radius:12px; background:var(--primary-green); color:white; display:flex; align-items:center; justify-content:center; font-size:1.8rem; font-weight:800; cursor:grab; box-shadow:0 4px 0 #2f855a; user-select:none; transition:transform 0.1s;";
        tile.innerText = ch;
        tile.dataset.char = ch;
        tray.appendChild(tile);

        window.GameHub.utils.makeDraggable(tile, (x, y, el) => {
          if (busy || el.dataset.placed) { el.resetPosition(); return; }

          // Nearest empty slot within range; a drop outside every slot is not a mistake
          let target = null, best = 50;
          slots.forEach(s => {
            if (s.classList.contains("filled")) return;
            const r = s.getBoundingClientRect();
            const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
            if (d < best) { best = d; target = s; }
          });
          if (!target) { el.resetPosition(); return; }

          if (el.dataset.char === target.dataset.expected) {
            target.innerText = el.dataset.char;
            target.classList.add("filled");
            target.style.borderBottomColor = "var(--primary-green)";
            target.style.background = "rgba(72,187,120,0.1)";
            el.dataset.placed = "1";
            el.style.visibility = "hidden";
            placed++;
            window.GameHub.playSound("correct");
            window.GameHub.triggerVFX(x, y);
            if (placed === slots.length) roundWon(x, y);
          } else {
            addMistake();
            wrongFeedback("Not quite");
            el.resetPosition();
          }
        });
      });
      wrap.appendChild(tray);
    }

    wrap.appendChild(listenButton(round));
    stage.appendChild(wrap);

    setTimeout(() => speakInstruction(round), 600);
  }

  renderLevel();
  window.nextRound = nextRound;
};
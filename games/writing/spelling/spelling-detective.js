// Writing > Spelling > Spelling Detective
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);
  const POINTS_PER_ROUND = 10;

  // 15 rounds in 3 phases (5 rounds each)
  const gameData = [
    // Phase 1: Magic E - drag 'e' to complete the word
    { phase: 1, emoji: "🪁", prefix: "kit", correct: "e", wrong: "a", fullWord: "kite", prompt: "Add the Magic E to complete the word!" },
    { phase: 1, emoji: "🎂", prefix: "cak", correct: "e", wrong: "o", fullWord: "cake", prompt: "Add the Magic E to complete the word!" },
    { phase: 1, emoji: "🦴", prefix: "bon", correct: "e", wrong: "i", fullWord: "bone", prompt: "Add the Magic E to complete the word!" },
    { phase: 1, emoji: "🤫", prefix: "hop", correct: "e", wrong: "u", fullWord: "hope", prompt: "Add the Magic E to complete the word!" },
    { phase: 1, emoji: "🧊", prefix: "cub", correct: "e", wrong: "a", fullWord: "cube", prompt: "Add the Magic E to complete the word!" },

    // Phase 2: Consonant doubling - drag the correct middle part
    { phase: 2, emoji: "🏃", prefix: "ru", suffix: "ing", correct: "nn", wrong: "n", fullWord: "running", prompt: "Choose the correct middle part to complete the word!" },
    { phase: 2, emoji: "🏊", prefix: "swi", suffix: "ing", correct: "mm", wrong: "m", fullWord: "swimming", prompt: "Choose the correct middle part to complete the word!" },
    { phase: 2, emoji: "🐰", prefix: "ho", suffix: "ing", correct: "pp", wrong: "p", fullWord: "hopping", prompt: "Choose the correct middle part to complete the word!" },
    { phase: 2, emoji: "🛑", prefix: "sto", suffix: "ing", correct: "pp", wrong: "p", fullWord: "stopping", prompt: "Choose the correct middle part to complete the word!" },
    { phase: 2, emoji: "📅", prefix: "pla", suffix: "ing", correct: "nn", wrong: "n", fullWord: "planning", prompt: "Choose the correct middle part to complete the word!" },

    // Phase 3: Visual word discrimination - tap the correctly spelled word
    { phase: 3, emoji: "🏃", correctWord: "running", wrongWord: "runing", prompt: "Tap the correctly spelled word!" },
    { phase: 3, emoji: "🏊", correctWord: "swimming", wrongWord: "swiming", prompt: "Tap the correctly spelled word!" },
    { phase: 3, emoji: "🐱", correctWord: "kitten", wrongWord: "kiten", prompt: "Tap the correctly spelled word!" },
    { phase: 3, emoji: "🐶", correctWord: "puppy", wrongWord: "pupy", prompt: "Tap the correctly spelled word!" },
    { phase: 3, emoji: "🤏", correctWord: "little", wrongWord: "litle", prompt: "Tap the correctly spelled word!" }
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

  const speakInstruction = r => window.GameHub.speak(r.prompt);
  const addMistake = () => {
    mistakes[levelIndex]++;
    tracker()?.mistake(levelIndex + 1);
  };

  function roundWon(x, y) {
    busy = true;
    score += POINTS_PER_ROUND;
    window.GameHub.playSound("correct");
    if (x !== undefined) window.GameHub.triggerVFX(x, y);
    setTimeout(nextRound, 1200);
  }

  function shake(el, baseColor, baseBorder) {
    el.style.borderColor = "#E53E3E";
    el.style.color = "#E53E3E";
    el.style.transform = "translateX(-6px)";
    setTimeout(() => { el.style.transform = "translateX(6px)"; }, 50);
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

  // Shared tile + slot logic for phases 1 and 2
  function dropTile(tile, slot, round, onWrong) {
    window.GameHub.utils.makeDraggable(tile, (x, y, el) => {
      if (busy || el.dataset.placed) { el.resetPosition(); return; }
      const rect = slot.getBoundingClientRect();
      const dist = Math.hypot(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2));
      if (dist >= 50) { el.resetPosition(); return; }

      if (el.dataset.value === round.correct) {
        el.dataset.placed = "1";
        slot.innerText = round.correct;
        slot.style.borderBottomColor = "var(--primary-green)";
        slot.style.background = "rgba(72,187,120,0.15)";
        slot.style.color = "var(--primary-green)";
        el.style.visibility = "hidden";
        window.GameHub.playSound("correct");
        window.GameHub.triggerVFX(x, y);
        window.GameHub.speak(round.fullWord);
        roundWon();
      } else {
        addMistake();
        window.GameHub.playSound("wrong");
        onWrong && onWrong();
        el.resetPosition();
      }
    });
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      window.GameHub.showComplete("Spelling Detective!", "You mastered Magic E, double consonants, and visual word recognition.");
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
      <div class="gemoji" style="font-size:4.5rem; margin:10px auto; text-align:center; filter:drop-shadow(0 4px 6px rgba(0,0,0,0.1));">${round.emoji}</div>
      <p style="font-size:1.1rem; font-weight:700; color:var(--text-dark); text-align:center; max-width:400px; line-height:1.4; margin-bottom:20px;">${round.prompt}</p>`;

    // ================= PHASE 1: Magic E =================
    if (round.phase === 1) {
      const wordContainer = document.createElement("div");
      wordContainer.style.cssText = "display:flex; align-items:center; gap:6px; font-size:3rem; font-weight:800; color:var(--text-dark); margin:10px auto;";
      wordContainer.innerHTML = `<span>${round.prefix}</span><div id="drop-slot" style="width:60px; height:70px; border-bottom:4px solid var(--primary-blue); display:flex; align-items:center; justify-content:center; color:var(--primary-blue); background:rgba(74,144,226,0.05); border-radius:8px 8px 0 0;"></div>`;
      wrap.appendChild(wordContainer);

      const tray = document.createElement("div");
      tray.style.cssText = "display:flex; gap:20px; justify-content:center;";
      const slot = wordContainer.querySelector("#drop-slot");
      [round.wrong, round.correct].forEach(opt => {       // fixed order, no randomization
        const tile = document.createElement("div");
        tile.style.cssText = "width:60px; height:60px; border-radius:12px; background:var(--primary-green); color:white; display:flex; align-items:center; justify-content:center; font-size:2rem; font-weight:800; cursor:grab; box-shadow:0 4px 0 #2f855a; user-select:none;";
        tile.innerText = opt;
        tile.dataset.value = opt;
        tray.appendChild(tile);
        dropTile(tile, slot, round);
      });
      wrap.appendChild(tray);

    // ================= PHASE 2: Consonant doubling =================
    } else if (round.phase === 2) {
      const wordContainer = document.createElement("div");
      wordContainer.style.cssText = "display:flex; align-items:center; gap:6px; font-size:2.5rem; font-weight:800; color:var(--text-dark); margin:10px auto;";
      wordContainer.innerHTML = `<span>${round.prefix}</span><div id="drop-slot" style="width:80px; height:70px; border-bottom:4px solid var(--primary-blue); display:flex; align-items:center; justify-content:center; color:var(--primary-blue); background:rgba(74,144,226,0.05); border-radius:8px 8px 0 0; font-size:2rem;"></div><span>${round.suffix}</span>`;
      wrap.appendChild(wordContainer);

      const tray = document.createElement("div");
      tray.style.cssText = "display:flex; gap:20px; justify-content:center;";
      const slot = wordContainer.querySelector("#drop-slot");
      [round.wrong, round.correct].forEach(opt => {
        const tile = document.createElement("div");
        tile.style.cssText = "width:80px; height:60px; border-radius:12px; background:var(--primary-green); color:white; display:flex; align-items:center; justify-content:center; font-size:1.8rem; font-weight:800; cursor:grab; box-shadow:0 4px 0 #2f855a; user-select:none;";
        tile.innerText = opt;
        tile.dataset.value = opt;
        tray.appendChild(tile);
        dropTile(tile, slot, round);
      });
      wrap.appendChild(tray);

    // ================= PHASE 3: Visual discrimination =================
    } else if (round.phase === 3) {
      const cardsContainer = document.createElement("div");
      cardsContainer.style.cssText = "display:flex; gap:30px; justify-content:center; margin-top:10px;";
      const cards = [];

      [round.wrongWord, round.correctWord].forEach(word => {   // fixed order
        const card = document.createElement("div");
        card.style.cssText = "width:160px; height:80px; border-radius:16px; background:white; border:3px solid var(--primary-blue); display:flex; align-items:center; justify-content:center; font-size:1.8rem; font-weight:800; color:var(--primary-blue); cursor:pointer; transition:all 0.3s ease; box-shadow:0 4px 0 #2b6cb0; user-select:none;";
        card.innerText = word;
        card.onclick = (e) => {
          if (busy) return;
          if (word === round.correctWord) {
            card.style.background = "var(--primary-green)";
            card.style.color = "white";
            card.style.borderColor = "var(--primary-green)";
            card.style.boxShadow = "0 4px 0 #2f855a";
            card.style.transform = "scale(1.15)";
            cards.forEach(c => { if (c !== card) { c.style.opacity = "0"; c.style.pointerEvents = "none"; } });
            window.GameHub.playSound("correct");
            window.GameHub.triggerVFX(e.clientX, e.clientY);
            window.GameHub.speak(word);
            roundWon();
          } else {
            addMistake();
            window.GameHub.playSound("wrong");
            window.GameHub.speak("Look closer");
            shake(card, "var(--primary-blue)", "var(--primary-blue)");
          }
        };
        cards.push(card);
        cardsContainer.appendChild(card);
      });
      wrap.appendChild(cardsContainer);
    }

    wrap.appendChild(listenButton(round));
    stage.appendChild(wrap);
    setTimeout(() => speakInstruction(round), 600);
  }

  renderLevel();
  window.nextRound = nextRound;
};
// Writing > Spelling > Homophones
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);
  const POINTS_PER_ROUND = 10;

  // 15 rounds in 3 phases (5 rounds each). Option order is fixed in the data.
  const gameData = [
    // Phase 1: Visual matching - click the word for the picture
    { phase: 1, emoji: "2️⃣", correct: "two", options: ["to", "two"] },
    { phase: 1, emoji: "☀️", correct: "sun", options: ["son", "sun"] },
    { phase: 1, emoji: "🌊", correct: "sea", options: ["see", "sea"] },
    { phase: 1, emoji: "8️⃣", correct: "eight", options: ["ate", "eight"] },
    { phase: 1, emoji: "🌾", correct: "flour", options: ["flower", "flour"] },

    // Phase 2: Sentence context - drag the word into the blank
    { phase: 2, sentence: "Turn ___ at the corner.", correct: "right", options: ["write", "right"], fullText: "Turn right at the corner." },
    { phase: 2, sentence: "I want to ___ a new toy.", correct: "buy", options: ["by", "buy"], fullText: "I want to buy a new toy." },
    { phase: 2, sentence: "I ___ the answer!", correct: "know", options: ["no", "know"], fullText: "I know the answer!" },
    { phase: 2, sentence: "___ car is parked outside.", correct: "Their", options: ["There", "Their"], fullText: "Their car is parked outside." },
    { phase: 2, sentence: "Our team ___ the match.", correct: "won", options: ["one", "won"], fullText: "Our team won the match." },

    // Phase 3: Smart editor - find the wrong word and replace it
    { phase: 3, before: "I can ", wrong: "sea", after: " a bird.", correct: "see", options: ["sea", "see"], fullText: "I can see a bird." },
    { phase: 3, before: "I have ", wrong: "to", after: " pens.", correct: "two", options: ["to", "two"], fullText: "I have two pens." },
    { phase: 3, before: "My favorite color is ", wrong: "blew", after: ".", correct: "blue", options: ["blew", "blue"], fullText: "My favorite color is blue." },
    { phase: 3, before: "Nice to ", wrong: "meat", after: " you.", correct: "meet", options: ["meat", "meet"], fullText: "Nice to meet you." },
    { phase: 3, before: "Can you ", wrong: "here", after: " the bell?", correct: "hear", options: ["here", "hear"], fullText: "Can you hear the bell?" }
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

  const instructionOf = r => {
    if (r.phase === 1) return "Which word matches this picture?";
    if (r.phase === 2) return `Drag the correct word into the blank. ${r.sentence.replace("___", "blank")}`;
    return `Find the wrong word and replace it with the correct one! ${r.before}${r.wrong}${r.after}`;
  };
  const speakInstruction = r => window.GameHub.speak(instructionOf(r));
  const addMistake = () => {
    mistakes[levelIndex]++;
    tracker()?.mistake(levelIndex + 1);
  };

  function roundWon(x, y, text) {
    busy = true;
    score += POINTS_PER_ROUND;
    window.GameHub.playSound("correct");
    if (x !== undefined) window.GameHub.triggerVFX(x, y);
    window.GameHub.speak(text);
    setTimeout(nextRound, 1200);
  }

  function listenButton(round) {
    const b = document.createElement("button");
    b.style.cssText = "margin-top:20px; padding:10px 20px; border-radius:50px; border:none; background:var(--primary-blue); color:white; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:8px; font-size:1rem; box-shadow:0 3px 0 #2b6cb0;";
    b.innerHTML = `<span class="gemoji">🔊</span> Listen`;
    b.onclick = () => { window.GameHub.playSound("click"); speakInstruction(round); };
    return b;
  }

  // Drag tile onto the drop zone (phases 2 and 3)
  function makeDropTile(tile, dropZone, round, afterCorrect) {
    window.GameHub.utils.makeDraggable(tile, (x, y, el) => {
      if (busy || el.dataset.placed) { el.resetPosition(); return; }
      const rect = dropZone.getBoundingClientRect();
      const dist = Math.hypot(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2));
      if (dist >= 60) { el.resetPosition(); return; }

      if (el.dataset.value === round.correct) {
        el.dataset.placed = "1";
        el.style.visibility = "hidden";
        afterCorrect(x, y);
      } else {
        addMistake();
        window.GameHub.playSound("wrong");
        window.GameHub.speak("Not quite");
        el.resetPosition();
      }
    });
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
      </div>`;

    // ================= PHASE 1: Visual matching =================
    if (round.phase === 1) {
      wrap.innerHTML += `
        <div class="gemoji" style="font-size:6rem; margin:10px auto; text-align:center; filter:drop-shadow(0 4px 6px rgba(0,0,0,0.1));">${round.emoji}</div>
        <div id="options-container" style="display:flex; gap:20px; justify-content:center; margin-top:20px;"></div>`;
      const container = wrap.querySelector("#options-container");

      round.options.forEach(opt => {
        const btn = document.createElement("div");
        btn.style.cssText = "width:140px; height:70px; border-radius:16px; background:white; border:3px solid var(--primary-blue); display:flex; align-items:center; justify-content:center; font-size:1.6rem; font-weight:800; color:var(--primary-blue); cursor:pointer; transition:all 0.2s; box-shadow:0 4px 0 #2b6cb0; user-select:none;";
        btn.innerText = opt;
        btn.onclick = (e) => {
          if (busy) return;
          if (opt === round.correct) {
            btn.style.background = "var(--primary-green)";
            btn.style.color = "white";
            btn.style.borderColor = "var(--primary-green)";
            btn.style.boxShadow = "0 4px 0 #2f855a";
            roundWon(e.clientX, e.clientY, round.correct);
          } else {
            addMistake();
            window.GameHub.playSound("wrong");
            window.GameHub.speak("Try again");
            btn.style.borderColor = "#E53E3E";
            btn.style.color = "#E53E3E";
            btn.style.transform = "translateX(-5px)";
            setTimeout(() => { btn.style.transform = "translateX(5px)"; }, 50);
            setTimeout(() => {
              btn.style.transform = "translateX(0)";
              btn.style.borderColor = "var(--primary-blue)";
              btn.style.color = "var(--primary-blue)";
            }, 100);
          }
        };
        container.appendChild(btn);
      });

    // ================= PHASE 2: Sentence context =================
    } else if (round.phase === 2) {
      wrap.innerHTML += `
        <div style="font-size:1.8rem; font-weight:700; color:var(--text-dark); text-align:center; background:var(--card-bg); padding:20px; border-radius:16px; border:2px solid #E2E8F0; max-width:500px; line-height:1.6; margin-bottom:30px;">
          ${round.sentence.split("___")[0]}<span id="drop-zone" style="display:inline-flex; min-width:90px; height:50px; border-bottom:4px solid var(--primary-blue); vertical-align:middle; align-items:center; justify-content:center; color:var(--primary-blue); font-weight:800; background:rgba(74,144,226,0.05); border-radius:8px 8px 0 0; margin:0 5px;"></span>${round.sentence.split("___")[1]}
        </div>
        <div id="options-container" style="display:flex; gap:20px; justify-content:center;"></div>`;
      const container = wrap.querySelector("#options-container");
      const dropZone = wrap.querySelector("#drop-zone");

      round.options.forEach(opt => {
        const tile = document.createElement("div");
        tile.style.cssText = "width:120px; height:60px; border-radius:12px; background:var(--primary-green); color:white; display:flex; align-items:center; justify-content:center; font-size:1.4rem; font-weight:800; cursor:grab; box-shadow:0 4px 0 #2f855a; user-select:none;";
        tile.innerText = opt;
        tile.dataset.value = opt;
        container.appendChild(tile);
        makeDropTile(tile, dropZone, round, (x, y) => {
          dropZone.innerText = round.correct;
          dropZone.style.borderBottomColor = "var(--primary-green)";
          dropZone.style.background = "rgba(72,187,120,0.15)";
          dropZone.style.color = "var(--primary-green)";
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(x, y);
          roundWon(undefined, undefined, round.fullText);
        });
      });

    // ================= PHASE 3: Smart editor =================
    } else if (round.phase === 3) {
      wrap.innerHTML += `
        <p style="font-size:1.1rem; font-weight:700; color:var(--text-dark); text-align:center; margin-bottom:20px;">Find the wrong word and replace it with the correct one!</p>
        <div style="font-size:1.8rem; font-weight:700; color:var(--text-dark); text-align:center; background:var(--card-bg); padding:20px; border-radius:16px; border:2px solid #E2E8F0; max-width:500px; line-height:1.6; margin-bottom:30px;">
          <span>${round.before}</span><span id="drop-zone" style="display:inline-flex; min-width:80px; height:50px; border-bottom:3px solid #E53E3E; vertical-align:middle; align-items:center; justify-content:center; color:#E53E3E; font-weight:800; background:rgba(229,62,62,0.05); border-radius:8px 8px 0 0; margin:0 5px; text-decoration:line-through;">${round.wrong}</span><span>${round.after}</span>
        </div>
        <div id="options-container" style="display:flex; gap:20px; justify-content:center;"></div>`;
      const container = wrap.querySelector("#options-container");
      const dropZone = wrap.querySelector("#drop-zone");

      round.options.forEach(opt => {
        const tile = document.createElement("div");
        tile.style.cssText = "width:120px; height:60px; border-radius:12px; background:var(--primary-green); color:white; display:flex; align-items:center; justify-content:center; font-size:1.4rem; font-weight:800; cursor:grab; box-shadow:0 4px 0 #2f855a; user-select:none;";
        tile.innerText = opt;
        tile.dataset.value = opt;
        container.appendChild(tile);
        makeDropTile(tile, dropZone, round, (x, y) => {
          dropZone.innerText = round.correct;
          dropZone.style.borderBottomColor = "var(--primary-green)";
          dropZone.style.background = "rgba(72,187,120,0.15)";
          dropZone.style.color = "var(--primary-green)";
          dropZone.style.textDecoration = "none";
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(x, y);
          roundWon(undefined, undefined, round.fullText);
        });
      });
    }

    wrap.appendChild(listenButton(round));
    stage.appendChild(wrap);
    setTimeout(() => speakInstruction(round), 600);
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      window.GameHub.showComplete("Homophone Hero!", "You mastered matching, context, and correcting sound-alike words.");
    } else {
      tracker()?.flush();
      levelIndex++;
      renderLevel();
    }
  }

  renderLevel();
  window.nextRound = nextRound;
};
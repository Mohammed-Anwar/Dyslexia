// Writing > Spelling > Punctuation
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);
  const POINTS_PER_ROUND = 10;

  // 20 rounds in 4 phases (5 rounds each). Tile order is fixed in the data.
  const gameData = [
    // Phase 1: End marks
    { phase: 1, text: "I live in a big house", answer: ".", options: [".", "?", "!"], fullText: "I live in a big house." },
    { phase: 1, text: "What is your favorite food", answer: "?", options: [".", "?", "!"], fullText: "What is your favorite food?" },
    { phase: 1, text: "Wow, it is a huge bird", answer: "!", options: [".", "?", "!"], fullText: "Wow, it is a huge bird!" },
    { phase: 1, text: "How do we breathe", answer: "?", options: [".", "?", "!"], fullText: "How do we breathe?" },
    { phase: 1, text: "We grow rice in Egypt", answer: ".", options: [".", "?", "!"], fullText: "We grow rice in Egypt." },

    // Phase 2: Capitalization
    { phase: 2, prefix: "", missing: "A", suffix: "li is my friend.", options: ["a", "A"], fullText: "Ali is my friend." },
    { phase: 2, prefix: "we live in ", missing: "E", suffix: "gypt.", options: ["e", "E"], fullText: "We live in Egypt." },
    { phase: 2, prefix: "", missing: "M", suffix: "y mom makes delicious food.", options: ["m", "M"], fullText: "My mom makes delicious food." },
    { phase: 2, prefix: "he is from ", missing: "C", suffix: "airo.", options: ["c", "C"], fullText: "He is from Cairo." },
    { phase: 2, prefix: "", missing: "W", suffix: "here is the hospital?", options: ["w", "W"], fullText: "Where is the hospital?" },

    // Phase 3: Commas in lists
    { phase: 3, parts: ["I like chocolate", "BLANK", " ice cream", "BLANK", " and pizza."], answers: [",", ","], options: [",", ".", "!", ","], fullText: "I like chocolate, ice cream, and pizza." },
    { phase: 3, parts: ["We grow rice", "BLANK", " tomatoes", "BLANK", " and onions."], answers: [",", ","], options: [".", ",", "?", ","], fullText: "We grow rice, tomatoes, and onions." },
    { phase: 3, parts: ["My favorite animals are cats", "BLANK", " dogs", "BLANK", " and birds."], answers: [",", ","], options: ["!", ",", "?", ","], fullText: "My favorite animals are cats, dogs, and birds." },
    { phase: 3, parts: ["Yes", "BLANK", " I like healthy food."], answers: [","], options: [".", ",", "!"], fullText: "Yes, I like healthy food." },
    { phase: 3, parts: ["No", "BLANK", " I don't eat candy."], answers: [","], options: ["?", ",", "!"], fullText: "No, I don't eat candy." },

    // Phase 4: Full sentence editor
    { phase: 4, parts: ["BLANK", "o you like fish", "BLANK"], answers: ["D", "?"], options: ["d", "D", "?", "!", "."], fullText: "Do you like fish?" },
    { phase: 4, parts: ["BLANK", "y name is hani", "BLANK"], answers: ["M", "."], options: ["m", "M", ".", "?", "!"], fullText: "My name is hani." },
    { phase: 4, parts: ["BLANK", "hat do farmers grow", "BLANK"], answers: ["W", "?"], options: ["w", "W", "?", ".", "!"], fullText: "What do farmers grow?" },
    { phase: 4, parts: ["BLANK", "e are healthy", "BLANK"], answers: ["W", "."], options: ["w", "W", ".", "?", "!"], fullText: "We are healthy." },
    { phase: 4, parts: ["BLANK", "ook at this beautiful flower", "BLANK"], answers: ["L", "!"], options: ["l", "L", "!", "?", "."], fullText: "Look at this beautiful flower!" }
  ];

  const PROMPTS = {
    1: "Drag the correct end mark to complete the sentence!",
    2: "Drag the correct capital letter to fix the sentence!",
    3: "Drag the commas to separate the items in the list!",
    4: "Fix the sentence: Add the capital letter and the end mark!"
  };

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

  // The sentence as it should be read aloud (blanks are read as "blank")
  function spokenSentence(r) {
    if (r.phase === 1) return r.text;
    if (r.phase === 2) return `${r.prefix} blank ${r.suffix}`.replace(/\s+/g, " ").trim();
    return r.parts.map(p => (p === "BLANK" ? "blank" : p)).join(" ");
  }
  const instructionOf = r => `${PROMPTS[r.phase]} ${spokenSentence(r)}`;
  const speakInstruction = r => window.GameHub.speak(instructionOf(r));
  const addMistake = () => {
    mistakes[levelIndex]++;
    tracker()?.mistake(levelIndex + 1);
  };

  function createSlot(expected) {
    const slot = document.createElement("div");
    slot.className = "drop-zone";
    slot.dataset.expected = expected;
    slot.style.cssText = "min-width:50px; height:60px; border:3px dashed var(--primary-blue); border-radius:10px; display:inline-flex; align-items:center; justify-content:center; font-size:2rem; font-weight:800; color:var(--primary-blue); background:rgba(74,144,226,0.05); transition:all 0.3s; padding:0 10px; margin:0 4px;";
    return slot;
  }

  function listenButton(round) {
    const b = document.createElement("button");
    b.style.cssText = "margin-top:20px; padding:10px 20px; border-radius:50px; border:none; background:var(--primary-blue); color:white; font-weight:700; cursor:pointer; display:flex; align-items:center; gap:8px; font-size:1rem; box-shadow:0 3px 0 #2b6cb0; transition:transform 0.1s;";
    b.innerHTML = `<span class="gemoji">🔊</span> Listen`;
    b.onclick = () => { window.GameHub.playSound("click"); speakInstruction(round); };
    b.onmousedown = () => { b.style.transform = "translateY(2px)"; b.style.boxShadow = "0 1px 0 #2b6cb0"; };
    b.onmouseup = () => { b.style.transform = "translateY(0)"; b.style.boxShadow = "0 3px 0 #2b6cb0"; };
    return b;
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      window.GameHub.showComplete("Punctuation Master!", "You mastered end marks, capitalization, commas, and full sentence editing.");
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
    const totalBlanks = round.answers ? round.answers.length : 1;
    let filledCount = 0;

    const wrap = document.createElement("div");
    wrap.className = "cd-wrap";
    wrap.innerHTML = `
      <div style="width:100%; display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; padding:0 10px;">
        <span style="font-weight:700; color:var(--primary-blue); font-size:1.1rem;">Round ${levelIndex + 1}/${gameData.length}</span>
        <span style="font-weight:600; color:var(--text-muted); font-size:0.85rem; background:var(--card-bg); padding:4px 12px; border-radius:20px;">Phase ${round.phase}</span>
      </div>`;

    const sentenceBox = document.createElement("div");
    sentenceBox.style.cssText = "display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:4px; font-size:2rem; font-weight:700; color:var(--text-dark); background:var(--card-bg); padding:20px 30px; border-radius:16px; border:2px solid #E2E8F0; min-height:100px; max-width:650px; margin-bottom:30px;";

    const addText = (t) => { const s = document.createElement("span"); s.innerText = t; sentenceBox.appendChild(s); };

    if (round.phase === 1) {
      addText(round.text);
      sentenceBox.appendChild(createSlot(round.answer));
    } else if (round.phase === 2) {
      if (round.prefix) addText(round.prefix);
      sentenceBox.appendChild(createSlot(round.missing));
      addText(round.suffix);
    } else {
      let answerIndex = 0;
      round.parts.forEach(part => {
        if (part === "BLANK") {
          sentenceBox.appendChild(createSlot(round.answers[answerIndex]));
          answerIndex++;
        } else {
          addText(part);
        }
      });
    }
    wrap.appendChild(sentenceBox);

    const tray = document.createElement("div");
    tray.style.cssText = "display:flex; gap:15px; flex-wrap:wrap; justify-content:center; max-width:500px;";
    round.options.forEach(opt => {
      const tile = document.createElement("div");
      tile.style.cssText = "width:60px; height:60px; border-radius:12px; background:var(--primary-green); color:white; display:flex; align-items:center; justify-content:center; font-size:1.8rem; font-weight:800; cursor:grab; box-shadow:0 4px 0 #2f855a; user-select:none; transition:transform 0.1s;";
      tile.innerText = opt;
      tile.dataset.value = opt;
      tray.appendChild(tile);

      window.GameHub.utils.makeDraggable(tile, (x, y, el) => {
        if (busy || el.dataset.placed) { el.resetPosition(); return; }

        // Nearest empty slot within range; a drop outside every slot is not a mistake
        let target = null, best = 60;
        document.querySelectorAll(".drop-zone:not(.filled)").forEach(slot => {
          const rect = slot.getBoundingClientRect();
          const d = Math.hypot(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2));
          if (d < best) { best = d; target = slot; }
        });
        if (!target) { el.resetPosition(); return; }

        // Phase 3 accepts any comma in a comma slot; other phases need the exact expected mark/letter
        const isCorrect = round.phase === 3
          ? el.dataset.value === "," && target.dataset.expected === ","
          : el.dataset.value === target.dataset.expected;

        if (isCorrect) {
          target.innerText = el.dataset.value;
          target.classList.add("filled");
          target.style.borderStyle = "solid";
          target.style.borderColor = "var(--primary-green)";
          target.style.background = "rgba(72,187,120,0.15)";
          target.style.color = "var(--primary-green)";
          el.dataset.placed = "1";
          el.style.visibility = "hidden";
          filledCount++;
          window.GameHub.playSound("correct");
          window.GameHub.triggerVFX(x, y);

          if (filledCount === totalBlanks) {
            busy = true;
            score += POINTS_PER_ROUND;
            if (round.phase !== 1) window.GameHub.speak(round.fullText);
            setTimeout(nextRound, 1500);
          }
        } else {
          addMistake();
          window.GameHub.playSound("wrong");
          el.resetPosition();
        }
      });
    });
    wrap.appendChild(tray);
    wrap.appendChild(listenButton(round));
    stage.appendChild(wrap);

    setTimeout(() => speakInstruction(round), 600);
  }

  renderLevel();
  window.nextRound = nextRound;
};
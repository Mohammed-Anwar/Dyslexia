// Writing > Expression > Daily routine (The Hero's Daily Quests)
window.initGame = function (stageId) {
  const currentStage = document.getElementById(stageId);
  if (!currentStage) return;

  const POINTS_PER_LEVEL = 10;
  const transitions = ["First,", "Then,", "After that,", "Finally,"];

  const gameData = [
    // --- Stage 1: Drag & Build (Levels 1-5) ---
    { stage: 1, routine: "Morning routine", instruction: "Drag the sentences into the right order to build the paragraph.",
      sentences: ["I wake up", "I wash my face", "I eat breakfast", "I go to school"],
      scrambled: ["I eat breakfast", "I go to school", "I wake up", "I wash my face"],
      fullText: "First, I wake up. Then, I wash my face. After that, I eat breakfast. Finally, I go to school." },
    { stage: 1, routine: "After school", instruction: "Drag the sentences into the right order to build the paragraph.",
      sentences: ["I go home", "I eat lunch", "I do my homework", "I play outside"],
      scrambled: ["I do my homework", "I play outside", "I go home", "I eat lunch"],
      fullText: "First, I go home. Then, I eat lunch. After that, I do my homework. Finally, I play outside." },
    { stage: 1, routine: "Night routine", instruction: "Drag the sentences into the right order to build the paragraph.",
      sentences: ["I eat dinner", "I watch TV", "I brush my teeth", "I go to sleep"],
      scrambled: ["I brush my teeth", "I go to sleep", "I eat dinner", "I watch TV"],
      fullText: "First, I eat dinner. Then, I watch TV. After that, I brush my teeth. Finally, I go to sleep." },
    { stage: 1, routine: "Holiday", instruction: "Drag the sentences into the right order to build the paragraph.",
      sentences: ["I wake up late", "I play with my friends", "I read a book", "I sleep early"],
      scrambled: ["I read a book", "I sleep early", "I wake up late", "I play with my friends"],
      fullText: "First, I wake up late. Then, I play with my friends. After that, I read a book. Finally, I sleep early." },
    { stage: 1, routine: "Club day", instruction: "Drag the sentences into the right order to build the paragraph.",
      sentences: ["I pack my bag", "I wear my shoes", "I go to the club", "I play football"],
      scrambled: ["I go to the club", "I play football", "I pack my bag", "I wear my shoes"],
      fullText: "First, I pack my bag. Then, I wear my shoes. After that, I go to the club. Finally, I play football." },

    // --- Stage 2: Fill in the Verbs (Levels 6-10) ---
    { stage: 2, routine: "Morning routine", instruction: "Type the missing verb in each blank.",
      parts: ["First, I ", " up. Then, I ", " breakfast. Finally, I ", " to school."],
      blanks: [{ a: "wake", h: "🛏️" }, { a: "eat", h: "🍳" }, { a: "go", h: "🏫" }],
      fullText: "First, I wake up. Then, I eat breakfast. Finally, I go to school." },
    { stage: 2, routine: "After school", instruction: "Type the missing verb in each blank.",
      parts: ["First, I ", " my hands. Then, I ", " lunch. Finally, I ", " water."],
      blanks: [{ a: "wash", h: "🧼" }, { a: "eat", h: "🥪" }, { a: "drink", h: "💧" }],
      fullText: "First, I wash my hands. Then, I eat lunch. Finally, I drink water." },
    { stage: 2, routine: "Night routine", instruction: "Type the missing verb in each blank.",
      parts: ["First, I ", " my homework. Then, I ", " my bag. Finally, I ", "."],
      blanks: [{ a: "do", h: "📝" }, { a: "pack", h: "🎒" }, { a: "sleep", h: "🛌" }],
      fullText: "First, I do my homework. Then, I pack my bag. Finally, I sleep." },
    { stage: 2, routine: "Holiday", instruction: "Type the missing verb in each blank.",
      parts: ["First, I ", " to the park. Then, I ", " football. Finally, I ", " home."],
      blanks: [{ a: "go", h: "🌳" }, { a: "play", h: "⚽" }, { a: "go", h: "🏠" }],
      fullText: "First, I go to the park. Then, I play football. Finally, I go home." },
    { stage: 2, routine: "Night routine", instruction: "Type the missing verb in each blank.",
      parts: ["First, I ", " a book. Then, I ", " my teeth. Finally, I ", "."],
      blanks: [{ a: "read", h: "📖" }, { a: "brush", h: "🪥" }, { a: "sleep", h: "🛌" }],
      fullText: "First, I read a book. Then, I brush my teeth. Finally, I sleep." },

    // --- Stage 3: Write the Paragraph (Levels 11-15) ---
    { stage: 3, routine: "Morning routine", instruction: "Look at the pictures and write a paragraph with First, Then, and Finally.",
      images: ["🛏️", "🍳", "🏫"], verbs: ["wake", "eat", "go"],
      fullText: "First, I wake up. Then, I eat breakfast. Finally, I go to school." },
    { stage: 3, routine: "Daily routine", instruction: "Look at the pictures and write a paragraph with First, Then, and Finally.",
      images: ["🧼", "🥪", "🪥"], verbs: ["wash", "eat", "brush"],
      fullText: "First, I wash my hands. Then, I eat lunch. Finally, I brush my teeth." },
    { stage: 3, routine: "Holiday", instruction: "Look at the pictures and write a paragraph with First, Then, and Finally.",
      images: ["⚽", "📖", "🛌"], verbs: ["play", "read", "sleep"],
      fullText: "First, I play football. Then, I read a story. Finally, I sleep." },
    { stage: 3, routine: "After school", instruction: "Look at the pictures and write a paragraph with First, Then, and Finally.",
      images: ["🧹", "📚", "📺"], verbs: ["tidy", "study", "watch"],
      fullText: "First, I tidy my room. Then, I study. Finally, I watch TV." },
    { stage: 3, routine: "Club day", instruction: "Look at the pictures and write a paragraph with First, Then, and Finally.",
      images: ["🏟️", "🏊", "🏠"], verbs: ["go", "swim", "go"],
      fullText: "First, I go to the club. Then, I swim. Finally, I go home." }
  ];

  const TOTAL = gameData.length;
  let levelIndex = 0;
  let mistakes = new Array(TOTAL).fill(0);   // one slot per level, never shown in the UI
  let score = 0;
  let built = [];                            // stage 1: sentences placed so far
  let locked = false;                        // true while a level is being completed
  let transitionId = 0;                      // invalidates a pending level change (e.g. when Next is pressed)

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: currentStage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: TOTAL,
    gameVersion: Number(currentStage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  function say(text) {
    if (window.GameHub && text) window.GameHub.speak(text, 'en-US');
  }

  function bounce(el) {
    if (!el) return;
    el.classList.add("bounce-anim");
    setTimeout(() => el.classList.remove("bounce-anim"), 400);
  }

  function markMistake() {
    mistakes[levelIndex]++;
    tracker()?.mistake(levelIndex + 1);
    if (window.GameHub) window.GameHub.playSound("wrong");
  }

  // Resolves once the spoken text has had time to finish.
  // Recorded clips can't be detected, so a word-based minimum is used as well.
  // Speech synthesis is polled so the screen never changes while the voice is still speaking.
  function waitForSpeech(text, minDelay, id) {
    const words = String(text || "").split(/\s+/).filter(Boolean).length;
    const minMs = Math.max(minDelay, words * 450 + 600);
    const maxMs = minMs + 6000;
    const start = Date.now();

    return new Promise(resolve => {
      const check = () => {
        if (id !== transitionId) return resolve(false);          // cancelled by Next/Previous
        const elapsed = Date.now() - start;
        const synthBusy = !!(window.speechSynthesis && window.speechSynthesis.speaking);
        if (elapsed >= maxMs || (elapsed >= minMs && !synthBusy)) return resolve(true);
        setTimeout(check, 100);
      };
      setTimeout(check, 150);
    });
  }

  // Scores the level, reads the paragraph aloud, and only then moves to the next screen
  function completeLevel(anchor, readText, minDelay = 800) {
    if (locked) return;
    locked = true;
    score += POINTS_PER_LEVEL;
    const id = ++transitionId;

    if (window.GameHub) {
      window.GameHub.playSound("correct");
      if (anchor) {
        const rect = anchor.getBoundingClientRect();
        window.GameHub.triggerVFX(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    }

    if (readText) say(readText);

    waitForSpeech(readText, minDelay, id).then(ok => {
      if (!ok) return;
      if (levelIndex >= TOTAL - 1) tracker()?.finish();
      else tracker()?.flush();
      levelIndex++;
      if (levelIndex >= TOTAL) finishGame();
      else renderLevel(currentStage);
    });
  }

  function finishGame() {
    const maxScore = TOTAL * POINTS_PER_LEVEL;
    const msg = `You mastered your daily routine and wrote perfect paragraphs! Score: ${score} / ${maxScore}`;
    if (window.GameHub) window.GameHub.showComplete("Hero's Quest Complete!", msg);
    else alert(msg);
  }

  // --- Stage 1: Drag & Build ---
  function placeSentence(card, slot, x, y, r) {
    if (window.GameHub) {
      window.GameHub.playSound("correct");
      window.GameHub.triggerVFX(x, y);
    }
    slot.classList.add("filled");
    slot.innerHTML = `<span class="dr-trans">${transitions[built.length]}</span> ${card.dataset.text}<span class="dr-period">.</span>`;
    card.classList.add("used");
    built.push(card.dataset.text);
    if (built.length === r.sentences.length) {
      completeLevel(slot, r.fullText, 1500);
    }
  }

  function setupStage1(stage, r) {
    stage.querySelectorAll(".dr-card").forEach(card => {
      card.addEventListener("pointerdown", e => {
        if (locked || card.classList.contains("used")) return;
        e.preventDefault();
        const rect = card.getBoundingClientRect();
        const offsetX = e.clientX - rect.left;
        const offsetY = e.clientY - rect.top;

        const clone = card.cloneNode(true);
        clone.style.position = "fixed";
        clone.style.left = rect.left + "px";
        clone.style.top = rect.top + "px";
        clone.style.width = rect.width + "px";
        clone.style.zIndex = 1000;
        clone.style.pointerEvents = "none";
        clone.style.opacity = "0.9";
        clone.style.transition = "none";
        document.body.appendChild(clone);
        card.style.opacity = "0.3";

        const onMove = m => {
          m.preventDefault();
          clone.style.transform = `translate(${m.clientX - offsetX - rect.left}px, ${m.clientY - offsetY - rect.top}px)`;
        };
        const onUp = up => {
          document.removeEventListener("pointermove", onMove);
          document.removeEventListener("pointerup", onUp);
          clone.style.display = "none";
          const below = document.elementFromPoint(up.clientX, up.clientY);
          clone.remove();
          card.style.opacity = "1";

          const slot = below ? below.closest(".dr-slot") : null;
          if (!slot) return;                                              // dropped outside: not a mistake
          if (Number(slot.dataset.index) !== built.length) { bounce(card); return; }   // not the next slot: no mistake
          if (card.dataset.text === r.sentences[built.length]) {
            placeSentence(card, slot, up.clientX, up.clientY, r);
          } else {
            markMistake();
            bounce(card);
          }
        };
        document.addEventListener("pointermove", onMove);
        document.addEventListener("pointerup", onUp);
      });
    });
  }

  // --- Stage 2: Fill in the Verbs ---
  function checkBlanks(stage) {
    if (locked) return;
    const r = gameData[levelIndex];
    const inputs = [...stage.querySelectorAll(".dr-blank")];
    const emptyInput = inputs.find(inp => !inp.value.trim());
    if (emptyInput) { bounce(emptyInput); return; }   // empty check is not a mistake

    let wrong = 0;
    inputs.forEach(input => {
      const i = Number(input.dataset.index);
      if (input.value.trim().toLowerCase() === r.blanks[i].a) {
        const span = document.createElement("span");
        span.className = "dr-filled";
        span.textContent = input.value.trim();
        input.replaceWith(span);
      } else {
        wrong++;
        input.value = "";
        bounce(input);
      }
    });

    if (wrong > 0) {
      markMistake();
      return;
    }
    completeLevel(stage.querySelector("#dr-text-display"), r.fullText, 1500);
  }

  function setupStage2(stage) {
    stage.querySelectorAll(".dr-blank").forEach(input => {
      input.addEventListener("keydown", e => { if (e.key === "Enter") checkBlanks(stage); });
    });
    stage.querySelector("#dr-check-btn").addEventListener("click", () => checkBlanks(stage));
    setTimeout(() => { const first = stage.querySelector(".dr-blank"); if (first) first.focus(); }, 100);
  }

  // --- Stage 3: Write the Paragraph ---
  function checkParagraph(stage) {
    if (locked) return;
    const r = gameData[levelIndex];
    const textarea = stage.querySelector("#dr-textarea");
    const text = textarea.value.toLowerCase();
    const hasTransitions = transitions.slice(0, 1).concat(["then", "finally"]).every(t => text.includes(t.replace(",", "")));
    const hasVerbs = r.verbs.every(v => text.includes(v));
    if (hasTransitions && hasVerbs && text.length > 15) {
      completeLevel(textarea, r.fullText, 1500);
    } else {
      markMistake();
      bounce(textarea);
    }
  }

  function setupStage3(stage) {
    const textarea = stage.querySelector("#dr-textarea");
    stage.querySelector("#dr-check-btn").addEventListener("click", () => checkParagraph(stage));
    textarea.addEventListener("keydown", e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) checkParagraph(stage); });
    setTimeout(() => textarea.focus(), 100);
  }

  // --- Rendering ---
  function renderLevel(stage) {
    const r = gameData[levelIndex];
    locked = false;
    built = [];
    tracker()?.setCurrentRound(levelIndex + 1);

    const stageName = r.stage === 1 ? "Stage 1: Drag & Build"
      : r.stage === 2 ? "Stage 2: Fill in the Verbs"
      : "Stage 3: Write the Paragraph";

    let specificHTML = "";
    if (r.stage === 1) {
      specificHTML = `
        <div class="dr-paragraph" id="dr-paragraph">
          ${[0, 1, 2, 3].map(i => `<div class="dr-slot" data-index="${i}">${i + 1}</div>`).join("")}
        </div>
        <div class="dr-pool" id="dr-pool">
          ${r.scrambled.map((s, i) => `<div class="dr-card" data-text="${s}" data-id="c${i}">${s}</div>`).join("")}
        </div>`;
    } else if (r.stage === 2) {
      let paraHTML = "";
      r.blanks.forEach((b, i) => {
        paraHTML += r.parts[i];
        paraHTML += `<span class="dr-blank-wrap"><span class="dr-hint gemoji">${b.h}</span><input type="text" class="dr-blank" data-index="${i}" maxlength="10" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></span>`;
      });
      paraHTML += r.parts[r.parts.length - 1];
      specificHTML = `
        <div class="dr-text-display" id="dr-text-display">${paraHTML}</div>
        <button class="game-btn success" id="dr-check-btn">Check Answer</button>`;
    } else {
      const bankWords = ["First,", "Then,", "Finally,", ...r.verbs];
      specificHTML = `
        <div class="dr-images">${r.images.map(img => `<span>${img}</span>`).join('<span style="color:#CBD5E0;">➡️</span>')}</div>
        <textarea class="dr-textarea" id="dr-textarea" placeholder="Start with 'First,'..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea>
        <div class="dr-word-bank">
          ${bankWords.map(w => `<span class="dr-word-chip">${w}</span>`).join("")}
        </div>
        <button class="game-btn success" id="dr-check-btn" style="margin-top:15px;">Check Paragraph</button>`;
    }

    stage.innerHTML = `
      <style>
        .dr-wrap { display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 24px; width: 100%; user-select: none; -webkit-user-select: none; overflow-y: auto; height: 100%; }
        .dr-header { display: flex; align-items: center; gap: 12px; width: 100%; max-width: 600px; justify-content: space-between; }
        .dr-title-box { display: flex; align-items: center; gap: 10px; }
        .dr-icon { font-size: 2.2rem; }
        .dr-title { font-weight: 800; color: var(--primary-blue); font-size: 1.1rem; }
        .dr-header-right { display: flex; align-items: center; gap: 12px; }
        .dr-round { font-weight: 700; color: var(--text-muted); font-size: 0.9rem; }
        .dr-stage-name { font-size: 0.8rem; color: var(--text-muted); }
        .dr-routine { width: 100%; max-width: 600px; text-align: center; background: var(--primary-blue); color: white; font-weight: 800; font-size: 1.3rem; padding: 12px 20px; border-radius: 50px; box-shadow: 0 4px 0 #2b6cb0; letter-spacing: 0.02em; }
        .listen-btn { background: var(--primary-blue); border: none; border-radius: 50%; width: 40px; height: 40px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; color: white; transition: var(--transition); }
        .listen-btn:hover { transform: scale(1.1); background: #357ABD; }
        .dr-paragraph { width: 100%; max-width: 600px; background: #F8FAFC; border: 2px solid #E2E8F0; border-radius: 16px; padding: 20px; display: flex; flex-direction: column; gap: 12px; min-height: 120px; }
        .dr-slot { background: white; border: 2px dashed #CBD5E0; border-radius: 10px; padding: 14px; font-weight: 600; color: #A0AEC0; text-align: center; transition: all 0.3s ease; font-size: 1.05rem; }
        .dr-slot.filled { border: 2px solid var(--primary-green); background: #F0FFF4; color: var(--text-dark); text-align: left; animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .dr-trans { color: var(--primary-blue); font-weight: 800; margin-right: 6px; }
        .dr-period { color: var(--text-dark); font-weight: 800; }
        .dr-pool { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; max-width: 600px; align-items: center; }
        .dr-card { padding: 12px 18px; border-radius: 12px; background: white; border: 2px solid var(--primary-blue); color: var(--text-dark); font-weight: 700; cursor: grab; transition: all 0.2s ease; box-shadow: 0 3px 0 #2b6cb0; font-size: 1.05rem; touch-action: none; }
        .dr-card:hover { background: #EBF8FF; transform: translateY(-2px); }
        .dr-card:active { cursor: grabbing; transform: translateY(1px); box-shadow: 0 1px 0 #2b6cb0; }
        .dr-card.used { visibility: hidden; pointer-events: none; opacity: 0; width: 0; padding: 0; margin: 0; border: 0; box-shadow: none; }
        .dr-text-display { width: 100%; max-width: 600px; background: white; border: 2px solid #E2E8F0; border-radius: 16px; padding: 24px; font-size: 1.2rem; font-weight: 600; color: var(--text-dark); line-height: 2.8; text-align: center; box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
        .dr-blank-wrap { display: inline-flex; flex-direction: column; align-items: center; margin: 0 6px; vertical-align: bottom; }
        .dr-hint { font-size: 1.4rem; margin-bottom: 2px; }
        .dr-hint img { width: 3em !important; height: 3em !important; object-fit: contain !important; }
        .dr-blank { width: 90px; border: none; border-bottom: 3px dashed var(--primary-blue); text-align: center; font-size: 1.1rem; font-weight: 700; color: var(--primary-blue); outline: none; background: transparent; user-select: text; -webkit-user-select: text; }
        .dr-blank:focus { border-bottom-style: solid; }
        .dr-filled { color: var(--primary-green); font-weight: 800; border-bottom: 3px solid var(--primary-green); padding: 0 4px; animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .dr-images { display: flex; gap: 15px; font-size: 3rem; background: white; padding: 16px 24px; border-radius: 16px; border: 2px solid #E2E8F0; align-items: center; }
        .dr-textarea { width: 100%; max-width: 600px; min-height: 120px; padding: 16px; font-size: 1.1rem; border: 2px solid var(--primary-blue); border-radius: 12px; outline: none; resize: vertical; font-family: inherit; font-weight: 600; line-height: 1.6; user-select: text; -webkit-user-select: text; }
        .dr-textarea:focus { border-color: var(--primary-green); box-shadow: 0 0 0 4px rgba(72, 187, 120, 0.2); }
        .dr-word-bank { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; max-width: 600px; background: #F8FAFC; padding: 12px; border-radius: 12px; border: 1px dashed #CBD5E0; }
        .dr-word-chip { padding: 6px 12px; background: white; border: 1px solid #E2E8F0; border-radius: 8px; font-weight: 700; color: var(--text-muted); font-size: 0.95rem; cursor: default; }
        @keyframes popIn { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes gentleBounce { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
        .bounce-anim { animation: gentleBounce 0.4s ease-in-out; border-color: #ED8936 !important; background: #FFFAF0 !important; }
      </style>
      <div class="dr-wrap">
        <div class="dr-header">
          <div class="dr-title-box">
            <span class="dr-icon gemoji">🦸</span>
            <div>
              <div class="dr-title">The Hero's Daily Quests</div>
              <div class="dr-stage-name">${stageName}</div>
            </div>
          </div>
          <div class="dr-header-right">
            <span class="dr-round">Level ${levelIndex + 1} / ${TOTAL}</span>
            <button class="listen-btn gemoji" title="Listen">🔊</button>
          </div>
        </div>
        <div class="dr-routine">${r.routine}</div>
        <div style="width:100%; max-width:600px; display:flex; flex-direction:column; align-items:center; gap:15px;">
          ${specificHTML}
        </div>
      </div>
    `;

    stage.querySelector(".listen-btn").onclick = () => say(r.instruction);

    if (r.stage === 1) setupStage1(stage, r);
    else if (r.stage === 2) setupStage2(stage);
    else setupStage3(stage);

    say(r.instruction);
  }

  // Skip (used by the hub's Next button): moves on without points
  function nextRound() {
    transitionId++;                       // cancel any pending automatic advance
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (levelIndex < TOTAL - 1) {
      levelIndex++;
      renderLevel(currentStage);
    } else {
      finishGame();
    }
  }

  renderLevel(currentStage);
  window.nextRound = nextRound;
};
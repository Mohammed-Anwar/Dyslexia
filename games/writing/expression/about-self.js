// Writing > Expression > About self (Explorer ID cards)
window.initGame = function (stageId) {
  const currentStage = document.getElementById(stageId);
  if (!currentStage) return;

  const POINTS_PER_LEVEL = 10;
  const FACT_LABELS = { name: "Name", age: "Age", hobby: "Hobby", color: "Color", pet: "Pet" };
  const SARA = { name: "Sara", age: "9", hobby: "Drawing", color: "Pink", pet: "Cat" };

  const gameData = [
    // --- Stage 1: My Explorer ID (Levels 1-5) ---
    { stage: 1, icon: "🪪", title: "My Explorer ID", instruction: "Arrange the words, then type your name.",
      target: ["My", "name", "is"], scrambled: ["is", "My", "name"],
      input: { type: "text", placeholder: "Your name..." } },
    { stage: 1, icon: "🎂", title: "My Explorer ID", instruction: "Arrange the words, then type your age.",
      target: ["I", "am"], scrambled: ["am", "I"],
      input: { type: "text", placeholder: "e.g. 10", suffix: "years old.", inline: true } },
    { stage: 1, icon: "🎨", title: "My Explorer ID", instruction: "Arrange the words, then choose your hobby.",
      target: ["My", "favorite", "hobby", "is"], scrambled: ["hobby", "My", "is", "favorite"],
      input: { type: "choice", options: ["reading", "drawing", "swimming"] } },
    { stage: 1, icon: "🌈", title: "My Explorer ID", instruction: "Arrange the words, then choose your color.",
      target: ["My", "favorite", "color", "is"], scrambled: ["is", "color", "favorite", "My"],
      input: { type: "choice", options: ["red", "blue", "green", "yellow"] } },
    { stage: 1, icon: "🍕", title: "My Explorer ID", instruction: "Arrange the words, then choose your food.",
      target: ["I", "like", "to", "eat"], scrambled: ["eat", "I", "to", "like"],
      input: { type: "choice", options: ["pizza", "apples", "rice", "chicken"] } },

    // --- Stage 2: Friend's ID, Ali (Levels 6-10) ---
    { stage: 2, icon: "👦", title: "Friend's ID: Ali", instruction: "Tap the words to build a sentence about Ali's name.",
      targetSentence: "His name is Ali", scrambled: ["name", "His", "Ali", "is"] },
    { stage: 2, icon: "👦", title: "Friend's ID: Ali", instruction: "Tap the words to build a sentence about Ali's age.",
      targetSentence: "He is ten years old", scrambled: ["ten", "is", "He", "old", "years"] },
    { stage: 2, icon: "👦", title: "Friend's ID: Ali", instruction: "Tap the words to build a sentence about Ali's hobby.",
      targetSentence: "He likes playing football", scrambled: ["playing", "likes", "He", "football"] },
    { stage: 2, icon: "👦", title: "Friend's ID: Ali", instruction: "Tap the words to build a sentence about Ali's favorite subject.",
      targetSentence: "His favorite subject is math", scrambled: ["subject", "favorite", "His", "is", "math"] },
    { stage: 2, icon: "👦", title: "Friend's ID: Ali", instruction: "Tap the words to build a sentence about Ali's personality.",
      targetSentence: "He is very smart", scrambled: ["is", "very", "He", "smart"] },

    // --- Stage 3: Friend's ID, Sara (Levels 11-15) ---
    { stage: 3, icon: "👧", title: "Friend's ID: Sara", factFile: SARA, activeField: "name",
      instruction: "Look at Sara's fact file, then type a sentence about her name.",
      targetSentence: "Her name is Sara", wordBank: ["Sara", "name", "His", "Her", "is"] },
    { stage: 3, icon: "👧", title: "Friend's ID: Sara", factFile: SARA, activeField: "age",
      instruction: "Look at Sara's fact file, then type a sentence about her age.",
      targetSentence: "She is nine years old", wordBank: ["nine", "He", "years", "She", "old", "is"] },
    { stage: 3, icon: "👧", title: "Friend's ID: Sara", factFile: SARA, activeField: "hobby",
      instruction: "Look at Sara's fact file, then type a sentence about her hobby.",
      targetSentence: "She likes drawing", wordBank: ["drawing", "likes", "She", "His"] },
    { stage: 3, icon: "👧", title: "Friend's ID: Sara", factFile: SARA, activeField: "color",
      instruction: "Look at Sara's fact file, then type a sentence about her favorite color.",
      targetSentence: "Her favorite color is pink", wordBank: ["favorite", "Her", "He", "color", "pink", "is"] },
    { stage: 3, icon: "👧", title: "Friend's ID: Sara", factFile: SARA, activeField: "pet",
      instruction: "Look at Sara's fact file, then type a sentence about her pet.",
      targetSentence: "She has a small cat", wordBank: ["a", "cat", "has", "She", "His", "small"] }
  ];

  const TOTAL = gameData.length;
  let levelIndex = 0;
  let mistakes = new Array(TOTAL).fill(0);   // one slot per level, never shown in the UI
  let score = 0;
  let built = [];                            // stage 1 & 2: words placed in the build zone, { word, idx }
  let locked = false;

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: currentStage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: TOTAL,
    gameVersion: Number(currentStage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  const normalizeText = t => String(t).toLowerCase()
    .replace(/[.,!?;:'"()\-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  function say(text) {
    if (window.GameHub && text) window.GameHub.speak(text, 'en-US');
  }

  function bounce(el) {
    if (!el) return;
    el.classList.add('bounce-anim');
    setTimeout(() => el.classList.remove('bounce-anim'), 400);
  }

  function markMistake() {
    mistakes[levelIndex]++;
    tracker()?.mistake(levelIndex + 1);
    if (window.GameHub) window.GameHub.playSound('wrong');
  }

  function completeLevel(anchor) {
    if (locked) return;
    locked = true;
    score += POINTS_PER_LEVEL;
    if (window.GameHub) {
      window.GameHub.playSound('correct');
      if (anchor) {
        const rect = anchor.getBoundingClientRect();
        window.GameHub.triggerVFX(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    }
    setTimeout(() => {
      if (levelIndex >= TOTAL - 1) tracker()?.finish();
      else tracker()?.flush();
      levelIndex++;
      if (levelIndex >= TOTAL) finishGame();
      else renderLevel(currentStage);
    }, 800);
  }

  function finishGame() {
    const msg = `You successfully created all the ID cards with perfect grammar! Score: ${score} / ${TOTAL * POINTS_PER_LEVEL}`;
    if (window.GameHub) window.GameHub.showComplete('Explorer Master!', msg);
    else alert(msg);
  }

  // --- Build zone (stages 1 & 2) ---
  function renderBuild() {
    const zone = currentStage.querySelector('#build-zone');
    if (!zone) return;
    zone.classList.toggle('has-words', built.length > 0);
    zone.innerHTML = built.length === 0
      ? '<span class="placeholder">Tap the words here...</span>'
      : built.map((b, k) => `<span class="built-word" data-k="${k}">${b.word}</span>`).join('');
  }

  function resetBuild() {
    built = [];
    currentStage.querySelectorAll('.pool-chip').forEach(c => c.classList.remove('used'));
    renderBuild();
  }

  function pickWord(idx) {
    const r = gameData[levelIndex];
    const chip = currentStage.querySelector(`.pool-chip[data-idx="${idx}"]`);
    const word = r.scrambled[idx];

    // Stage 1: only the next word in the fixed order is accepted
    if (r.stage === 1 && word !== r.target[built.length]) {
      markMistake();
      bounce(chip);
      return;
    }

    chip.classList.add('used');
    built.push({ word, idx });
    renderBuild();

    if (r.stage === 1 && built.length === r.target.length) {
      const area = currentStage.querySelector('#answer-area');

      // Inline levels (age): hide the word pool and show the words as the start of the sentence
      if (r.input.type === 'text' && r.input.inline) {
        currentStage.querySelector('#build-zone').style.display = 'none';
        currentStage.querySelector('#word-pool').style.display = 'none';
        currentStage.querySelector('#prefix-text').textContent = r.target.join(' ');
      }

      area.style.display = 'flex';
      const input = currentStage.querySelector('#text-input');
      if (input) setTimeout(() => input.focus(), 100);
    }
    if (r.stage === 2) {
      currentStage.querySelector('#check-btn').style.display =
        built.length === r.scrambled.length ? 'inline-flex' : 'none';
    }
  }

  function removeBuilt(k) {
    const [item] = built.splice(k, 1);
    const chip = currentStage.querySelector(`.pool-chip[data-idx="${item.idx}"]`);
    if (chip) chip.classList.remove('used');
    renderBuild();
    currentStage.querySelector('#check-btn').style.display = 'none';
  }

  function pickChoice(chip) {
    if (locked) return;
    chip.classList.add('picked');
    completeLevel(chip);
  }

  function appendWord(word) {
    const input = currentStage.querySelector('#text-input');
    if (!input) return;
    input.value = input.value.trim() ? input.value.trim() + ' ' + word : word;
    input.focus();
  }

  // --- Checks ---
  function checkText() {
    if (locked) return;
    const input = currentStage.querySelector('#text-input');
    if (!input.value.trim()) { bounce(input); return; }   // empty is not a mistake
    completeLevel(input);
  }

  function checkSentence() {
    if (locked) return;
    const r = gameData[levelIndex];
    const zone = currentStage.querySelector('#build-zone');
    const attempt = built.map(b => b.word).join(' ');
    if (normalizeText(attempt) === normalizeText(r.targetSentence)) {
      completeLevel(zone);
      return;
    }
    markMistake();
    bounce(zone);
    setTimeout(() => {
      if (locked) return;
      resetBuild();
      currentStage.querySelector('#check-btn').style.display = 'none';
    }, 500);
  }

  function checkWritten() {
    if (locked) return;
    const r = gameData[levelIndex];
    const input = currentStage.querySelector('#text-input');
    if (!input.value.trim()) { bounce(input); return; }
    if (normalizeText(input.value) === normalizeText(r.targetSentence)) {
      completeLevel(input);
    } else {
      markMistake();
      bounce(input);
      setTimeout(() => { input.value = ''; input.focus(); }, 400);
    }
  }

  function onCheck() {
    const r = gameData[levelIndex];
    if (r.stage === 1) checkText();
    else if (r.stage === 2) checkSentence();
    else checkWritten();
  }

  // --- Clicks (delegated once; the stage element persists between levels).
  // Choice buttons get their own listeners in renderLevel, so they never depend on this handler.
  currentStage.addEventListener('click', e => {
    if (locked) return;
    const r = gameData[levelIndex];

    const poolChip = e.target.closest('.pool-chip');
    if (poolChip) {
      if (!poolChip.classList.contains('used')) pickWord(Number(poolChip.dataset.idx));
      return;
    }
    const builtEl = e.target.closest('.built-word');
    if (builtEl) {
      if (r.stage === 2) removeBuilt(Number(builtEl.dataset.k));
      return;
    }
    const wb = e.target.closest('.wb-chip');
    if (wb) appendWord(wb.dataset.word);
  });

  // --- Rendering ---
  function renderLevel(stage) {
    const r = gameData[levelIndex];
    locked = false;
    built = [];
    tracker()?.setCurrentRound(levelIndex + 1);

    let body = '';
    if (r.stage === 1) {
      let answer;
      if (r.input.type === 'text' && r.input.inline) {
        answer = `
          <div class="inline-row">
            <span class="prefix-text" id="prefix-text"></span>
            <input type="text" id="text-input" class="text-input inline-input" placeholder="${r.input.placeholder}" autocomplete="off">
            <span class="suffix">${r.input.suffix}</span>
          </div>
          <button class="game-btn success" id="check-btn">Check Answer</button>`;
      } else if (r.input.type === 'text') {
        answer = `
          <div class="text-row">
            <input type="text" id="text-input" class="text-input" placeholder="${r.input.placeholder}" autocomplete="off">
            ${r.input.suffix ? `<span class="suffix">${r.input.suffix}</span>` : ''}
          </div>
          <button class="game-btn success" id="check-btn">Check Answer</button>`;
      } else {
        answer = `<div class="pool">${r.input.options.map(o =>
          `<button type="button" class="chip choice-chip" data-value="${o}">${o}</button>`).join('')}</div>`;
      }

      body = `
        <div class="build-zone" id="build-zone"></div>
        <div class="pool" id="word-pool">
          ${r.scrambled.map((w, i) => `<button class="chip pool-chip" data-idx="${i}">${w}</button>`).join('')}
        </div>
        <div class="answer-area" id="answer-area">${answer}</div>`;
    } else if (r.stage === 2) {
      body = `
        <div class="build-zone" id="build-zone"></div>
        <div class="pool">
          ${r.scrambled.map((w, i) => `<button class="chip pool-chip" data-idx="${i}">${w}</button>`).join('')}
        </div>
        <button class="game-btn success" id="check-btn" style="display:none;">Check Answer</button>`;
    } else {
      body = `
        <div class="fact-file">
          ${Object.keys(FACT_LABELS).map(k => `
            <div class="fact-row ${k === r.activeField ? 'active' : ''}">
              <span>${FACT_LABELS[k]}:</span><b>${r.factFile[k]}</b>
            </div>`).join('')}
        </div>
        <input type="text" id="text-input" class="text-input wide" placeholder="Type the full sentence here..."
               autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
        <div class="pool">
          ${r.wordBank.map(w => `<button class="chip wb-chip" data-word="${w}">${w}</button>`).join('')}
        </div>
        <div class="btn-row">
          <button class="game-btn secondary" id="clear-btn">Clear</button>
          <button class="game-btn success" id="check-btn">Check Answer</button>
        </div>`;
    }

    stage.innerHTML = `
      <style>
        .ae-wrap { display:flex; flex-direction:column; align-items:center; gap:16px; padding:24px; width:100%; user-select:none; -webkit-user-select:none; }
        .ae-header { display:flex; justify-content:space-between; align-items:center; width:100%; max-width:520px; }
        .ae-title-box { display:flex; align-items:center; gap:10px; }
        .ae-icon { font-size:2.2rem; }
        .ae-title { font-weight:800; color:var(--primary-blue); font-size:1.1rem; }
        .ae-header-right { display:flex; align-items:center; gap:12px; }
        .ae-round { font-weight:700; color:var(--text-muted); font-size:0.9rem; }
        .listen-btn { background:var(--primary-blue); border:none; border-radius:50%; width:40px; height:40px; cursor:pointer; color:white; font-size:1.2rem; transition:var(--transition); }
        .listen-btn:hover { transform:scale(1.1); background:#357ABD; }
        .ae-instruction { font-weight:600; color:var(--text-dark); text-align:center; margin:0; }
        .ae-card { width:100%; max-width:520px; background:white; border:3px solid var(--primary-blue); border-radius:20px; padding:24px; box-shadow:0 8px 20px rgba(74,144,226,0.1); display:flex; flex-direction:column; align-items:center; gap:14px; }
        .build-zone { width:100%; min-height:60px; background:#F8FAFC; border:2px dashed #CBD5E0; border-radius:14px; display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:center; padding:12px; }
        .build-zone.has-words { border-style:solid; border-color:var(--primary-green); background:#F0FFF4; }
        .placeholder { color:#A0AEC0; font-size:0.9rem; font-weight:600; }
        .built-word { padding:8px 14px; background:var(--primary-green); color:white; border-radius:8px; font-weight:700; cursor:pointer; }
        .pool { display:flex; flex-wrap:wrap; gap:10px; justify-content:center; width:100%; }
        .chip { padding:10px 16px; border-radius:10px; background:white; border:2px solid var(--primary-blue); color:var(--primary-blue); font-weight:700; font-size:1.05rem; cursor:pointer; box-shadow:0 3px 0 #2b6cb0; font-family:inherit; transition:all 0.2s ease; }
        .chip:hover { background:#EBF8FF; transform:translateY(-2px); }
        .chip.used { opacity:0.3; pointer-events:none; }
        .chip.picked { background:var(--primary-green); color:white; border-color:var(--primary-green); }
        .answer-area { width:100%; display:none; flex-direction:column; align-items:center; gap:14px; }
        .text-row { display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:center; }
        .inline-row { display:flex; align-items:center; gap:10px; flex-wrap:wrap; justify-content:center; font-size:1.3rem; font-weight:700; color:var(--text-dark); }
        .prefix-text { white-space:nowrap; }
        .inline-input { width:110px; padding:10px; font-size:1.2rem; border:2px solid var(--primary-blue); border-radius:12px; text-align:center; font-weight:700; outline:none; user-select:text; -webkit-user-select:text; }
        .inline-input:focus { border-color:var(--primary-green); box-shadow:0 0 0 4px rgba(72,187,120,0.2); }
        .text-input { width:100%; max-width:360px; padding:14px; font-size:1.1rem; border:2px solid var(--primary-blue); border-radius:12px; text-align:center; font-weight:600; outline:none; user-select:text; -webkit-user-select:text; }
        .text-input.wide { max-width:100%; font-size:1.2rem; }
        .text-input:focus { border-color:var(--primary-green); box-shadow:0 0 0 4px rgba(72,187,120,0.2); }
        .suffix { font-size:1.1rem; font-weight:700; color:var(--text-dark); white-space:nowrap; }
        .fact-file { width:100%; max-width:340px; background:#F8FAFC; border:2px solid #E2E8F0; border-radius:16px; padding:14px; display:flex; flex-direction:column; gap:6px; }
        .fact-row { display:flex; justify-content:space-between; padding:6px 12px; border-radius:8px; color:var(--text-muted); font-weight:600; }
        .fact-row.active { background:#EBF8FF; color:var(--primary-blue); border:2px solid var(--primary-blue); font-weight:800; }
        .fact-row b { color:var(--text-dark); }
        .btn-row { display:flex; gap:10px; }
        .game-btn:disabled { opacity:0.5; cursor:not-allowed; }
        @keyframes gentleBounce { 0%,100% { transform:translateX(0); } 20% { transform:translateX(-8px); } 40% { transform:translateX(8px); } 60% { transform:translateX(-4px); } 80% { transform:translateX(4px); } }
        .bounce-anim { animation:gentleBounce 0.4s ease-in-out; border-color:#ED8936 !important; background:#FFFAF0 !important; color:#C05621 !important; }
      </style>
      <div class="ae-wrap">
        <div class="ae-header">
          <div class="ae-title-box">
            <span class="ae-icon">${r.icon}</span>
            <span class="ae-title">${r.title}</span>
          </div>
          <div class="ae-header-right">
            <span class="ae-round">Level ${levelIndex + 1} / ${TOTAL}</span>
            <button class="listen-btn gemoji" title="Listen">🔊</button>
          </div>
        </div>
        <p class="ae-instruction">${r.instruction}</p>
        <div class="ae-card">${body}</div>
      </div>
    `;

    stage.querySelector('.listen-btn').onclick = () => say(r.instruction);

    const checkBtn = stage.querySelector('#check-btn');
    if (checkBtn) checkBtn.addEventListener('click', onCheck);

    const textInput = stage.querySelector('#text-input');
    if (textInput) textInput.addEventListener('keydown', e => { if (e.key === 'Enter') onCheck(); });

    const clearBtn = stage.querySelector('#clear-btn');
    if (clearBtn) clearBtn.onclick = () => { textInput.value = ''; textInput.focus(); };

    // Choice buttons get a direct listener, so picking hobby / color / food always registers
    stage.querySelectorAll('.choice-chip').forEach(chip => {
      chip.addEventListener('click', e => {
        e.stopPropagation();
        pickChoice(chip);
      });
    });

    renderBuild();
    if (r.stage === 3) setTimeout(() => textInput && textInput.focus(), 100);
    say(r.instruction);
  }

  // Skip (used by the hub's Next button): moves on without points
  function nextRound() {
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
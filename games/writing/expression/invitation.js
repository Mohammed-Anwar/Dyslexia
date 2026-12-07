// Writing > Expression > Invitation (Post Office)
window.initGame = function (stageId) {
  const currentStage = document.getElementById(stageId);
  if (!currentStage) return;

  const POINTS_PER_LEVEL = 10;

  const gameData = [
    // --- Phase 1: Build the sentences (Levels 1-5) ---
    // Each line lists every acceptable answer in `answers`, so any correct word order is accepted.
    { phase: 1, event: "Birthday Party", instruction: "Put the words in order to build each line of the Birthday Party invitation.",
      lines: [
        { scrambled: ["party", "my", "to", "come", "Please"],
          answers: ["Please come to my party", "Come to my party please"] },
        { scrambled: ["is", "Sunday", "It", "on"],
          answers: ["It is on Sunday", "On Sunday it is"] },
        { scrambled: ["at", "house", "my", "It", "is"],
          answers: ["It is at my house", "It is at my house", "At my house it is"] }
      ] },
    { phase: 1, event: "Graduation Party", instruction: "Put the words in order to build each line of the Graduation Party invitation.",
      lines: [
        { scrambled: ["graduation", "my", "to", "come", "Please"],
          answers: ["Please come to my graduation", "Come to my graduation please"] },
        { scrambled: ["is", "Friday", "It", "on"],
          answers: ["It is on Friday", "On Friday it is"] },
        { scrambled: ["at", "school", "the", "It", "is"],
          answers: ["It is at the school", "At the school it is"] }
      ] },
    { phase: 1, event: "Football Match", instruction: "Put the words in order to build each line of the Football Match invitation.",
      lines: [
        { scrambled: ["match", "football", "the", "to", "come", "Please"],
          answers: ["Please come to the football match", "Come to the football match please"] },
        { scrambled: ["is", "Saturday", "It", "on"],
          answers: ["It is on Saturday", "On Saturday it is"] },
        { scrambled: ["at", "stadium", "the", "It", "is"],
          answers: ["It is at the stadium", "At the stadium it is"] }
      ] },
    { phase: 1, event: "BBQ Party", instruction: "Put the words in order to build each line of the BBQ Party invitation.",
      lines: [
        { scrambled: ["party", "BBQ", "our", "to", "come", "Please"],
          answers: ["Please come to our BBQ party", "Come to our BBQ party please"] },
        { scrambled: ["is", "Sunday", "It", "on"],
          answers: ["It is on Sunday", "On Sunday it is"] },
        { scrambled: ["in", "garden", "the", "It", "is"],
          answers: ["It is in the garden", "In the garden it is"] }
      ] },
    { phase: 1, event: "End of Year Party", instruction: "Put the words in order to build each line of the End of Year Party invitation.",
      lines: [
        { scrambled: ["party", "year", "of", "end", "the", "to", "come", "Please"],
          answers: ["Please come to the end of year party", "Come to the end of year party please"] },
        { scrambled: ["is", "Thursday", "It", "on"],
          answers: ["It is on Thursday", "On Thursday it is"] },
        { scrambled: ["at", "club", "the", "It", "is"],
          answers: ["It is at the club", "At the club it is"] }
      ] },

    // --- Phase 2: Fill in the blanks (Levels 6-10) ---
    // `answers` lists every accepted spelling/value for a blank.
    // Sentence parts are written in a fixed invitation order so only the blanks change.
    { phase: 2, event: "Success Party", instruction: "Type the missing day, time, or place.",
      parts: ["Please come to my party. It is on ", " at ", " PM. It is at the ", "."],
      blanks: [
        { answers: ["Friday"], ph: "day" },
        { answers: ["6", "six"], ph: "time" },
        { answers: ["park"], ph: "place" }
      ] },
    { phase: 2, event: "Graduation", instruction: "Type the missing day or place.",
      parts: ["Please come to my graduation. It is on ", ". It is at the ", "."],
      blanks: [{ answers: ["Monday"], ph: "day" }, { answers: ["school"], ph: "place" }] },
    { phase: 2, event: "Football Match", instruction: "Type the missing day or place.",
      parts: ["Please come to the match. It is on ", ". It is at the ", "."],
      blanks: [{ answers: ["Saturday"], ph: "day" }, { answers: ["stadium"], ph: "place" }] },
    { phase: 2, event: "BBQ Party", instruction: "Type the missing day or place.",
      parts: ["Please come to our BBQ. It is on ", ". It is in the ", "."],
      blanks: [{ answers: ["Sunday"], ph: "day" }, { answers: ["garden"], ph: "place" }] },
    { phase: 2, event: "Movie Night", instruction: "Type the missing day or place.",
      parts: ["Please come to movie night. It is on ", ". It is at the ", "."],
      blanks: [{ answers: ["Friday"], ph: "day" }, { answers: ["cinema"], ph: "place" }] },

    // --- Phase 3: Write the invitation (Levels 11-15) ---
    // requiredGroups: each group is a list of acceptable words. The text must contain at least
    // one word from every group, so "come" / "please" phrasing or "Monday" / "on Monday" both work.
    // Word banks hold only key words and hard-to-spell words. The bank is shuffled on every display.
    { phase: 3, event: "Birthday", instruction: "Read the party details and write your Birthday invitation.",
      stickyNote: "Event: Birthday\nDay: Monday\nPlace: Club",
      wordBank: ["Please", "come", "birthday", "Monday", "club"],
      requiredGroups: [["come"], ["monday"], ["club"]] },
    { phase: 3, event: "Pizza Party", instruction: "Read the party details and write your Pizza Party invitation.",
      stickyNote: "Event: Pizza Party\nDay: Thursday\nTime: 7 PM",
      wordBank: ["Please", "come", "pizza", "party", "Thursday", "7", "PM"],
      requiredGroups: [["pizza"], ["thursday"], ["7"]] },
    { phase: 3, event: "Football Match", instruction: "Read the party details and write your Football Match invitation.",
      stickyNote: "Event: Football Match\nDay: Friday\nPlace: School",
      wordBank: ["Please", "come", "football", "match", "Friday", "school"],
      requiredGroups: [["football"], ["friday"], ["school"]] },
    { phase: 3, event: "Movie Night", instruction: "Read the party details and write your Movie Night invitation.",
      stickyNote: "Event: Movie Night\nDay: Saturday\nPlace: My house",
      wordBank: ["Please", "come", "movie", "night", "Saturday", "house"],
      requiredGroups: [["movie"], ["saturday"], ["house"]] },
    { phase: 3, event: "Class Party", instruction: "Read the party details and write your Class Party invitation.",
      stickyNote: "Event: Class Party\nDay: Tuesday\nTime: 10 AM",
      wordBank: ["Please", "come", "class", "party", "Tuesday", "10", "AM"],
      requiredGroups: [["class"], ["tuesday"], ["10"]] }
  ];

  const TOTAL = gameData.length;
  let levelIndex = 0;
  let mistakes = new Array(TOTAL).fill(0);   // one slot per level, never shown in the UI
  let score = 0;
  let lineState = [];                        // phase 1: per line, the scrambled indexes placed in order
  let lineDone = [];                         // phase 1: per line, true once correct (locked)
  let locked = false;

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: currentStage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: TOTAL,
    gameVersion: Number(currentStage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  // Lowercase, strip punctuation, collapse spaces.
  const normalize = str => String(str).toLowerCase()
    .replace(/[.,!?;:'"()\-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function say(text) {
    if (window.GameHub && text) window.GameHub.speak(text, 'en-US');
  }

  function shake(el) {
    if (!el) return;
    el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 400);
  }

  function setHint(text, color) {
    const hint = currentStage.querySelector('#po-hint');
    if (!hint) return;
    hint.textContent = text || '';
    hint.style.color = color || '';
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
    const envelope = currentStage.querySelector('#envelope-anim');
    if (envelope) envelope.style.display = 'flex';
    setTimeout(() => {
      if (levelIndex >= TOTAL - 1) tracker()?.finish();
      else tracker()?.flush();
      levelIndex++;
      if (levelIndex >= TOTAL) finishGame();
      else renderLevel(currentStage);
    }, 1200);
  }

  function finishGame() {
    const msg = `You successfully wrote and sent all the invitations! Score: ${score} / ${TOTAL * POINTS_PER_LEVEL}`;
    if (window.GameHub) window.GameHub.showComplete('Master Inviter!', msg);
    else alert(msg);
  }

  // Returns true when the attempt matches any accepted answer for this line.
  function matchesAnyAnswer(attemptText, answers) {
    const a = normalize(attemptText);
    return answers.some(ans => normalize(ans) === a);
  }

  // --- Phase 1: lines ---
  function renderLines(r) {
    r.lines.forEach((line, l) => {
      const zone = currentStage.querySelector(`.line-zone[data-line="${l}"]`);
      const placed = lineState[l];
      zone.innerHTML = placed.length
        ? placed.map(i => `<div class="word-chip picked" data-line="${l}" data-idx="${i}">${line.scrambled[i]}</div>`).join('')
        : '<span class="placeholder-text">Tap or drag the words here</span>';
      currentStage.querySelectorAll(`.bank-chip[data-line="${l}"]`).forEach(b => {
        b.classList.toggle('used', placed.includes(Number(b.dataset.idx)));
      });
    });
  }

  function placeWord(l, i) {
    if (locked || lineDone[l] || lineState[l].includes(i)) return;
    lineState[l].push(i);
    setHint('');
    renderLines(gameData[levelIndex]);
  }

  function removeWord(l, i) {
    if (locked || lineDone[l]) return;
    lineState[l] = lineState[l].filter(x => x !== i);
    setHint('');
    renderLines(gameData[levelIndex]);
  }

  // A line is only judged once every one of its words has been placed.
  // Unfinished lines are NOT marked wrong and do NOT count as mistakes.
  function checkLines() {
    if (locked) return;
    const r = gameData[levelIndex];
    const anyPlaced = r.lines.some((_, l) => !lineDone[l] && lineState[l].length > 0);
    if (!anyPlaced) {
      shake(currentStage.querySelector('#invite-card'));
      setHint('Tap the words to start a line.', '#2B6CB0');
      return;
    }

    let wrong = false;
    let unfinished = false;

    r.lines.forEach((line, l) => {
      if (lineDone[l]) return;
      const row = currentStage.querySelector(`.single-line[data-row="${l}"]`);
      row.classList.remove('correct', 'incorrect');

      if (lineState[l].length === 0) return;                                            // untouched: skip
      if (lineState[l].length < line.scrambled.length) { unfinished = true; return; }   // still building: skip

      const attempt = lineState[l].map(i => line.scrambled[i]).join(' ');
      if (matchesAnyAnswer(attempt, line.answers)) {
        lineDone[l] = true;
        row.classList.add('correct');
      } else {
        wrong = true;
        row.classList.add('incorrect');
      }
    });

    if (r.lines.every((_, l) => lineDone[l])) {
      setHint('');
      completeLevel(currentStage.querySelector('.lines-container'));
      return;
    }

    if (wrong) {
      markMistake();
      shake(currentStage.querySelector('#invite-card'));
      setHint('Check the red line and try again.', '#C53030');
    } else if (unfinished) {
      setHint('Finish filling every line, then press Check Lines.', '#2B6CB0');
    }
  }

  // --- Phase 2: blanks ---
  function checkBlanks() {
    if (locked) return;
    const r = gameData[levelIndex];
    const inputs = [...currentStage.querySelectorAll('.blank-input')];
    if (inputs.some(inp => !inp.value.trim())) {
      shake(currentStage.querySelector('.typing-invitation'));
      return;   // empty is not a mistake
    }

    let wrong = false;
    inputs.forEach((inp, i) => {
      const value = inp.value.trim().toLowerCase();
      const ok = r.blanks[i].answers.some(a => a.toLowerCase() === value);
      inp.classList.toggle('correct', ok);
      inp.classList.toggle('incorrect', !ok);
      inp.readOnly = ok;
      if (!ok) wrong = true;
    });

    if (wrong) {
      markMistake();
      const firstWrong = inputs.find(inp => inp.classList.contains('incorrect'));
      shake(firstWrong);
    } else {
      completeLevel(currentStage.querySelector('.typing-invitation'));
    }
  }

  // --- Phase 3: written invitation ---
  // Accepts any wording as long as every required group is covered and the text is long enough.
  function checkWriting() {
    if (locked) return;
    const r = gameData[levelIndex];
    const textarea = currentStage.querySelector('.invite-textarea');
    const text = textarea.value.toLowerCase();
    if (!text.trim()) { shake(textarea); return; }   // empty is not a mistake

    const words = normalize(text).split(' ').filter(Boolean);
    const hasAllGroups = r.requiredGroups.every(group =>
      group.some(keyword => words.includes(keyword.toLowerCase()))
    );
    const enoughWords = words.length >= 8;

    if (hasAllGroups && enoughWords) {
      completeLevel(textarea);
    } else {
      markMistake();
      shake(textarea);
    }
  }

  // --- Clicks and drags (delegated once; the stage element persists between levels) ---
  currentStage.addEventListener('click', e => {
    const r = gameData[levelIndex];
    if (locked || r.phase !== 1) return;
    const chip = e.target.closest('[data-line][data-idx]');
    if (!chip) return;
    const l = Number(chip.dataset.line);
    const i = Number(chip.dataset.idx);
    if (lineDone[l]) return;
    if (chip.classList.contains('picked')) removeWord(l, i);
    else placeWord(l, i);
  });

  currentStage.addEventListener('dragstart', e => {
    const chip = e.target.closest('.bank-chip');
    if (chip && !chip.classList.contains('used')) {
      e.dataTransfer.setData('text/plain', `${chip.dataset.line}:${chip.dataset.idx}`);
    }
  });

  currentStage.addEventListener('dragover', e => {
    const zone = e.target.closest('.line-zone');
    if (zone) { e.preventDefault(); zone.classList.add('drag-over'); }
  });

  currentStage.addEventListener('dragleave', e => {
    const zone = e.target.closest('.line-zone');
    if (zone) zone.classList.remove('drag-over');
  });

  currentStage.addEventListener('drop', e => {
    const zone = e.target.closest('.line-zone');
    if (!zone) return;
    e.preventDefault();
    zone.classList.remove('drag-over');
    const parts = e.dataTransfer.getData('text/plain').split(':');
    if (parts.length !== 2) return;
    const l = Number(parts[0]);
    const i = Number(parts[1]);
    if (Number(zone.dataset.line) === l) placeWord(l, i);   // a word only goes into its own line
  });

  // --- Rendering ---
  function renderLevel(stage) {
    const r = gameData[levelIndex];
    locked = false;
    tracker()?.setCurrentRound(levelIndex + 1);

    const phaseName = r.phase === 1 ? "Phase 1: Build the Sentences"
      : r.phase === 2 ? "Phase 2: Fill in the Blanks"
      : "Phase 3: Write the Invitation";

    let contentHTML = '';
    if (r.phase === 1) {
      lineState = r.lines.map(() => []);
      lineDone = r.lines.map(() => false);
      contentHTML = `
        <div class="lines-container">
          ${r.lines.map((line, l) => `
            <div class="single-line" data-row="${l}">
              <div class="line-label">Line ${l + 1}</div>
              <div class="drop-zone line-zone" data-line="${l}"></div>
              <div class="options-bank">
                ${line.scrambled.map((w, i) => `<div class="word-chip bank-chip" draggable="true" data-line="${l}" data-idx="${i}">${w}</div>`).join('')}
              </div>
            </div>`).join('')}
        </div>
        <div class="po-hint" id="po-hint"></div>
        <button class="game-btn success check-btn">Check Lines</button>`;
    } else if (r.phase === 2) {
      let html = '<div class="typing-invitation">';
      r.parts.forEach((part, i) => {
        html += `<span class="text-part">${part}</span>`;
        if (i < r.blanks.length) {
          html += `<input type="text" class="blank-input" data-index="${i}" placeholder="${r.blanks[i].ph}" autocomplete="off">`;
        }
      });
      html += '</div><button class="game-btn success check-btn">Send Invitation</button>';
      contentHTML = html;
    } else {
      const bank = shuffle(r.wordBank);
      contentHTML = `
        <div class="sticky-note">
          <div class="sticky-pin">📍</div>
          <h4>Party Details:</h4>
          <pre>${r.stickyNote}</pre>
        </div>
        <textarea class="invite-textarea" placeholder="Write your invitation here..." rows="5"></textarea>
        <div class="word-bank-ref">
          <span class="wb-label">Key Words:</span>
          <div class="wb-chips">${bank.map(w => `<span class="wb-chip">${w}</span>`).join('')}</div>
        </div>
        <button class="game-btn success check-btn" style="margin-top:15px;">Send Invitation</button>`;
    }

    stage.innerHTML = `
      <style>
        .po-wrap { display:flex; flex-direction:column; align-items:center; gap:15px; padding:20px; width:100%; user-select:none; -webkit-user-select:none; }
        .po-top { display:flex; justify-content:space-between; align-items:center; width:100%; max-width:600px; }
        .phase-badge { font-size:0.8rem; font-weight:800; text-transform:uppercase; letter-spacing:0.1em; color:var(--primary-blue); }
        .header-right { display:flex; align-items:center; gap:12px; }
        .round-badge { font-size:0.9rem; color:var(--text-muted); font-weight:600; }
        .listen-btn { background:var(--primary-blue); border:none; border-radius:50%; width:40px; height:40px; cursor:pointer; color:white; font-size:1.2rem; transition:var(--transition); }
        .listen-btn:hover { transform:scale(1.1); background:#357ABD; }
        .invitation-card { width:min(600px, 95%); background:white; border:2px solid #E2E8F0; border-radius:16px; padding:24px; box-shadow:0 8px 20px rgba(0,0,0,0.06); position:relative; background-image:radial-gradient(#F7FAFC 1px, transparent 1px); background-size:20px 20px; }
        .card-title { font-size:1.2rem; font-weight:700; color:var(--primary-green); margin-bottom:15px; border-bottom:2px dashed #E2E8F0; padding-bottom:10px; }
        .lines-container { display:flex; flex-direction:column; gap:20px; }
        .single-line { background:rgba(255,255,255,0.6); border-radius:12px; padding:15px; border:2px solid transparent; transition:var(--transition); }
        .single-line.correct { border-color:var(--primary-green); background:rgba(72,187,120,0.1); }
        .single-line.incorrect { border-color:#E53E3E; background:rgba(229,62,62,0.1); }
        .line-label { font-size:0.85rem; font-weight:700; color:var(--text-muted); margin-bottom:8px; text-transform:uppercase; }
        .drop-zone { min-height:50px; border:2px dashed #CBD5E0; border-radius:10px; background:rgba(255,255,255,0.9); display:flex; align-items:center; flex-wrap:wrap; gap:6px; padding:8px 12px; margin-bottom:10px; transition:var(--transition); }
        .drop-zone.drag-over { border-color:var(--primary-green); background:#F0FFF4; }
        .placeholder-text { color:#A0AEC0; font-size:0.85rem; }
        .options-bank { display:flex; flex-wrap:wrap; gap:6px; justify-content:center; min-height:40px; }
        .word-chip { padding:6px 12px; background:white; border:2px solid var(--primary-blue); color:var(--primary-blue); border-radius:50px; font-weight:700; cursor:pointer; transition:var(--transition); font-size:0.95rem; user-select:none; }
        .word-chip:hover { background:var(--primary-blue); color:white; transform:translateY(-2px); }
        .word-chip.used { opacity:0.3; pointer-events:none; }
        .word-chip.picked { background:var(--primary-blue); color:white; }
        .po-hint { min-height:24px; text-align:center; font-weight:700; font-size:0.95rem; margin-top:10px; }
        .typing-invitation { font-size:1.1rem; font-weight:600; color:var(--text-dark); line-height:2.6; }
        .blank-input { display:inline-block; width:110px; margin:0 6px; padding:6px 8px; border:none; border-bottom:3px solid var(--primary-blue); background:rgba(74,144,226,0.1); font-size:1rem; font-weight:700; text-align:center; color:var(--text-dark); outline:none; border-radius:4px 4px 0 0; }
        .blank-input:focus { border-bottom-color:var(--primary-green); background:rgba(72,187,120,0.1); }
        .blank-input.correct { border-bottom-color:var(--primary-green); background:rgba(72,187,120,0.2); }
        .blank-input.incorrect { border-bottom-color:#E53E3E; background:rgba(229,62,62,0.2); }
        .sticky-note { background:#FFFBEA; border:1px solid #F6E05E; border-radius:8px; padding:15px; margin-bottom:15px; position:relative; box-shadow:0 2px 4px rgba(0,0,0,0.05); transform:rotate(-1deg); }
        .sticky-pin { position:absolute; top:-10px; left:50%; transform:translateX(-50%); font-size:1.2rem; }
        .sticky-note h4 { margin:0 0 8px 0; color:#B7791F; font-size:0.9rem; text-transform:uppercase; }
        .sticky-note pre { margin:0; font-family:inherit; font-size:0.95rem; color:#744210; white-space:pre-wrap; }
        .invite-textarea { width:100%; padding:15px; border:2px solid #E2E8F0; border-radius:12px; font-size:1rem; font-family:inherit; resize:none; outline:none; transition:var(--transition); background:white; user-select:text; -webkit-user-select:text; }
        .invite-textarea:focus { border-color:var(--primary-blue); box-shadow:0 0 0 3px rgba(74,144,226,0.1); }
        .word-bank-ref { margin-top:15px; padding:10px; background:#F7FAFC; border-radius:8px; }
        .wb-label { font-size:0.8rem; font-weight:700; color:var(--text-muted); display:block; margin-bottom:6px; }
        .wb-chips { display:flex; flex-wrap:wrap; gap:6px; }
        .wb-chip { font-size:0.9rem; padding:5px 12px; background:white; border:1px solid #CBD5E0; border-radius:12px; color:var(--text-dark); font-weight:600; }
        .envelope-overlay { position:absolute; inset:0; background:rgba(255,255,255,0.95); display:none; flex-direction:column; align-items:center; justify-content:center; z-index:50; border-radius:16px; }
        .envelope-icon { font-size:4rem; animation:flyAway 1.2s ease-in-out forwards; }
        @keyframes flyAway { 0% { transform:scale(0.5) translateY(0); opacity:0; } 30% { transform:scale(1.2) translateY(-10px); opacity:1; } 100% { transform:scale(0.8) translateY(-200px) rotate(15deg); opacity:0; } }
        .shake { animation:shake 0.4s ease-in-out; }
        @keyframes shake { 0%,100% { transform:translateX(0); } 25% { transform:translateX(-6px); } 75% { transform:translateX(6px); } }
        .game-btn:disabled { opacity:0.5; cursor:not-allowed; }
      </style>
      <div class="po-wrap">
        <div class="po-top">
          <div class="phase-badge">${phaseName}</div>
          <div class="header-right">
            <span class="round-badge">Level ${levelIndex + 1} / ${TOTAL}</span>
            <button class="listen-btn gemoji" title="Listen">🔊</button>
          </div>
        </div>
        <div class="invitation-card" id="invite-card">
          <div class="card-title">✉️ ${r.event} Invitation</div>
          ${contentHTML}
          <div class="envelope-overlay" id="envelope-anim">
            <div class="envelope-icon">✉️</div>
            <p style="margin-top:10px; font-weight:700; color:var(--primary-green);">Sent Successfully!</p>
          </div>
        </div>
      </div>
    `;

    stage.querySelector('.listen-btn').onclick = () => say(r.instruction);

    const checkBtn = stage.querySelector('.check-btn');
    if (r.phase === 1) {
      renderLines(r);
      checkBtn.addEventListener('click', checkLines);
    } else if (r.phase === 2) {
      checkBtn.addEventListener('click', checkBlanks);
      stage.querySelectorAll('.blank-input').forEach(inp => {
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') checkBlanks(); });
      });
      setTimeout(() => { const first = stage.querySelector('.blank-input'); if (first) first.focus(); }, 100);
    } else {
      checkBtn.addEventListener('click', checkWriting);
      const textarea = stage.querySelector('.invite-textarea');
      textarea.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) checkWriting(); });
      setTimeout(() => textarea.focus(), 100);
    }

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
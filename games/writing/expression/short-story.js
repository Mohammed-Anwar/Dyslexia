// Writing > Expression > Short story (Interactive Storybook)
window.initGame = function (stageId) {
  const currentStage = document.getElementById(stageId);
  if (!currentStage) return;

  const POINTS_PER_LEVEL = 10;

  const gameData = [
    // --- Phase 1: Put the story in order (Levels 1-5) ---
    { phase: 1, title: "The Growing Plant", instruction: "Put the sentences in order to tell the story of The Growing Plant.",
      panels: ["🌱", "🌤️💧", "🌸"],
      sentences: ["First, I plant a small seed.", "Then, the rain falls.", "Finally, it becomes a beautiful flower."],
      scrambled: ["Finally, it becomes a beautiful flower.", "First, I plant a small seed.", "Then, the rain falls."],
      hint: "A seed is planted first, then the rain comes, and the flower grows at the end." },
    { phase: 1, title: "The Butterfly", instruction: "Put the sentences in order to tell the story of The Butterfly.",
      panels: ["🐛", "🛏️", "🦋"],
      sentences: ["First, the caterpillar eats leaves.", "Then, it sleeps in a small bed.", "Finally, it becomes a butterfly."],
      scrambled: ["Then, it sleeps in a small bed.", "Finally, it becomes a butterfly.", "First, the caterpillar eats leaves."],
      hint: "The caterpillar eats first. It becomes a butterfly only at the very end." },
    { phase: 1, title: "Baking a Cake", instruction: "Put the sentences in order to tell the story of Baking a Cake.",
      panels: ["🌾", "🔥", "🎂"],
      sentences: ["First, we mix flour and eggs.", "Then, we bake it in the oven.", "Finally, we eat the yummy cake."],
      scrambled: ["Finally, we eat the yummy cake.", "First, we mix flour and eggs.", "Then, we bake it in the oven."],
      hint: "You must mix the ingredients before you bake, and you eat the cake only at the end." },
    { phase: 1, title: "The Soccer Game", instruction: "Put the sentences in order to tell the story of The Soccer Game.",
      panels: ["👦", "⚽", "🏆"],
      sentences: ["First, the boy goes to the club.", "Then, he plays soccer very well.", "Finally, he wins a big trophy."],
      scrambled: ["Then, he plays soccer very well.", "Finally, he wins a big trophy.", "First, the boy goes to the club."],
      hint: "He goes to the club before he plays, and he wins the trophy after the game." },
    { phase: 1, title: "The Hungry Bird", instruction: "Put the sentences in order to tell the story of The Hungry Bird.",
      panels: ["🐤", "🪱", "😊"],
      sentences: ["First, the bird is very hungry.", "Then, it finds a worm to eat.", "Finally, it is full and happy."],
      scrambled: ["Finally, it is full and happy.", "First, the bird is very hungry.", "Then, it finds a worm to eat."],
      hint: "The bird starts hungry. Then it finds food. At the end, it feels full and happy." },

    // --- Phase 2: Complete the story (Levels 6-10) ---
    // answers: every accepted word for a blank. clue: shown when the answer is wrong.
    { phase: 2, title: "Winning the Trophy", instruction: "Type the missing words to finish the story: Winning the Trophy.",
      panels: ["👦", "⚽", "🏆"],
      textParts: ["First, the ", " goes to the club. Then, he plays ", " very well. Finally, he wins a big ", "."],
      blanks: [
        { answers: ["boy"], hint: "👦", clue: "Think about who the story is about." },
        { answers: ["soccer", "football"], hint: "⚽", clue: "Which game does he play at the club?" },
        { answers: ["trophy", "cup"], hint: "🏆", clue: "What does he win at the end?" }
      ] },
    { phase: 2, title: "The Hungry Bird", instruction: "Type the missing words to finish the story: The Hungry Bird.",
      panels: ["🐦", "🪱", "😊"],
      textParts: ["First, the ", " is very hungry. Then, it finds a ", " to eat. Finally, it is full and ", "."],
      blanks: [
        { answers: ["bird"], hint: "🐦", clue: "Which animal is hungry?" },
        { answers: ["worm"], hint: "🪱", clue: "What does the bird find to eat?" },
        { answers: ["happy"], hint: "😊", clue: "How does the bird feel at the end?" }
      ] },
    { phase: 2, title: "Building a Sandcastle", instruction: "Type the missing words to finish the story: Building a Sandcastle.",
      panels: ["⛱️", "👧", "🏰"],
      textParts: ["First, the girl goes to the ", ". Then, she builds a ", " with her hands. Finally, she feels very ", "."],
      blanks: [
        { answers: ["beach"], hint: "⛱️", clue: "Where can you find sand and the sea?" },
        { answers: ["sandcastle", "sand castle"], hint: "🏰", clue: "What does she build on the sand?" },
        { answers: ["happy", "proud", "excited"], hint: "😊", clue: "How does she feel when she finishes?" }
      ] },
    { phase: 2, title: "The Lost Dog", instruction: "Type the missing words to finish the story: The Lost Dog.",
      panels: ["🐕", "❓", "🏠"],
      textParts: ["First, the dog is ", ". Then, he cries because he is lost. Finally, a boy takes him ", "."],
      blanks: [
        { answers: ["lost"], hint: "🐕", clue: "The dog cannot find his way. What is he?" },
        { answers: ["home"], hint: "🏠", clue: "Where does the boy take the dog?" }
      ] },
    { phase: 2, title: "Making Lemonade", instruction: "Type the missing words to finish the story: Making Lemonade.",
      panels: ["🍋🍋", "🥤", "😋"],
      textParts: ["First, we squeeze the ", ". Then, we add water and sugar. Finally, we drink cold ", "."],
      blanks: [
        { answers: ["lemons", "lemon"], hint: "🍋🍋🍋", clue: "We squeeze these yellow fruits first." },
        { answers: ["lemonade", "juice", "lemon juice"], hint: "🥤", clue: "What do we make with the lemons, water and sugar?" }
      ] },

    // --- Phase 3: Write your story (Levels 11-15) ---
    { phase: 3, title: "The Lost Dog", instruction: "Write a short story about The Lost Dog. Use the word bank.",
      panels: ["🐕", "❓", "🏠"],
      wordBank: ["First", "Then", "Finally", "dog", "lost", "walks", "cries", "boy", "finds", "home", "happy"],
      requiredKeywords: ["dog", "lost", "home"] },
    { phase: 3, title: "Building a Sandcastle", instruction: "Write a short story about Building a Sandcastle. Use the word bank.",
      panels: ["🏖️", "👧🏰", "⭐"],
      wordBank: ["First", "Then", "Finally", "beach", "sand", "castle", "girl", "builds", "beautiful", "big"],
      requiredKeywords: ["beach", "sand", "castle"] },
    { phase: 3, title: "Sick and Better", instruction: "Write a short story about a girl who is sick and better. Use the word bank.",
      panels: ["👧", "👨‍⚕️💊", "🎈"],
      wordBank: ["First", "Then", "Finally", "sick", "bed", "doctor", "medicine", "better", "plays", "happy"],
      requiredKeywords: ["sick", "doctor", "better"] },
    { phase: 3, title: "The Trip", instruction: "Write a short story about a trip. Use the word bank.",
      panels: ["🧳", "✈️", "🏖️☀️"],
      wordBank: ["First", "Then", "Finally", "pack", "bag", "plane", "fly", "beach", "sun", "vacation"],
      requiredKeywords: ["plane", "beach", "vacation"] },
    { phase: 3, title: "The Treasure Hunt", instruction: "Write a short story about The Treasure Hunt. Use the word bank.",
      panels: ["🏴‍☠️", "🗺️", "🪙"],
      wordBank: ["First", "Then", "Finally", "map", "treasure", "ship", "sail", "find", "gold", "chest"],
      requiredKeywords: ["treasure", "ship", "gold"] }
  ];

  const TOTAL = gameData.length;
  let levelIndex = 0;
  let mistakes = new Array(TOTAL).fill(0);   // one slot per level, never shown in the UI
  let score = 0;
  let placed = [];                           // phase 1: scrambled indexes placed on the pages, in order
  let locked = false;

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: currentStage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: TOTAL,
    gameVersion: Number(currentStage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  // Lowercase, strip punctuation, collapse spaces. Used for every typed answer.
  const normalize = str => String(str).toLowerCase()
    .replace(/[.,!?;:'"()\-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const matchesAny = (value, answers) => answers.some(a => normalize(a) === normalize(value));

  function say(text) {
    if (window.GameHub && text) window.GameHub.speak(text, 'en-US');
  }

  function shake(el) {
    if (!el) return;
    el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 400);
  }

  function showHint(text) {
    const box = currentStage.querySelector('#story-hint');
    if (!box || !text) return;
    box.textContent = '💡 ' + text;
    box.classList.add('show');
  }

  function hideHint() {
    const box = currentStage.querySelector('#story-hint');
    if (!box) return;
    box.classList.remove('show');
    box.textContent = '';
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
    const msg = `You completed all ${TOTAL} story levels! You are an amazing writer! Score: ${score} / ${TOTAL * POINTS_PER_LEVEL}`;
    if (window.GameHub) window.GameHub.showComplete('Master Storyteller!', msg);
    else alert(msg);
  }

  // --- Phase 1: story order ---
  function renderPhase1() {
    const r = gameData[levelIndex];
    const pages = currentStage.querySelector('#story-pages');
    if (!pages) return;
    pages.innerHTML = placed.length === 0
      ? '<div class="empty-pages">Tap or drag the sentences here</div>'
      : placed.map((idx, pos) => `
          <div class="story-page">
            <span class="page-number">Page ${pos + 1}</span>
            <span class="page-text">${r.scrambled[idx]}</span>
            <button class="remove-btn" data-pos="${pos}" title="Remove">×</button>
          </div>`).join('');
    currentStage.querySelectorAll('.sentence-chip').forEach(c => {
      c.classList.toggle('used', placed.includes(Number(c.dataset.idx)));
    });
    const checkBtn = currentStage.querySelector('#check-btn');
    if (checkBtn) checkBtn.disabled = placed.length !== r.sentences.length;
  }

  function addToStory(idx) {
    if (locked || Number.isNaN(idx) || placed.includes(idx)) return;
    placed.push(idx);
    hideHint();
    renderPhase1();
  }

  function removeFromStory(pos) {
    if (locked) return;
    placed.splice(pos, 1);
    hideHint();
    renderPhase1();
  }

  function checkOrder() {
    if (locked) return;
    const r = gameData[levelIndex];
    if (placed.length !== r.sentences.length) return;
    const pages = [...currentStage.querySelectorAll('.story-page')];
    const book = currentStage.querySelector('.story-book');
    let allRight = true;
    placed.forEach((idx, pos) => {
      const ok = r.scrambled[idx] === r.sentences[pos];
      if (!ok) allRight = false;
      pages[pos].classList.toggle('correct', ok);
      pages[pos].classList.toggle('incorrect', !ok);
    });
    if (allRight) {
      hideHint();
      completeLevel(book);
    } else {
      markMistake();
      shake(book);
      showHint(r.hint);
    }
  }

  // --- Phase 2: typed blanks ---
  function updateTypedButton() {
    const r = gameData[levelIndex];
    const checkBtn = currentStage.querySelector('#check-btn');
    const inputs = [...currentStage.querySelectorAll('.story-blank')];
    if (!checkBtn || r.phase !== 2) return;
    checkBtn.disabled = inputs.some(inp => !inp.value.trim());
  }

  function checkBlanks() {
    if (locked) return;
    const r = gameData[levelIndex];
    const inputs = [...currentStage.querySelectorAll('.story-blank')];
    if (inputs.some(inp => !inp.value.trim())) return;   // empty is not a mistake

    let wrong = false;
    let firstClue = null;
    inputs.forEach((inp, i) => {
      const ok = matchesAny(inp.value, r.blanks[i].answers);
      inp.classList.toggle('correct', ok);
      inp.classList.toggle('incorrect', !ok);
      inp.readOnly = ok;
      if (!ok) {
        wrong = true;
        if (firstClue === null) firstClue = r.blanks[i].clue;
      }
    });

    if (wrong) {
      markMistake();
      shake(inputs.find(inp => inp.classList.contains('incorrect')));
      showHint(firstClue);
    } else {
      hideHint();
      completeLevel(currentStage.querySelector('.typing-story'));
    }
  }

  // --- Phase 3: written story ---
  function checkWriting() {
    if (locked) return;
    const r = gameData[levelIndex];
    const textarea = currentStage.querySelector('.story-textarea');
    const text = textarea.value.toLowerCase();
    if (!text.trim()) { shake(textarea); return; }   // empty is not a mistake
    const hasKeywords = r.requiredKeywords.every(kw => text.includes(kw));
    const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;
    const hasThreeSentences = text.split(/[.!?]/).filter(s => s.trim().length > 10).length >= 3;
    if (hasKeywords && wordCount >= 20 && hasThreeSentences) {
      completeLevel(textarea);
    } else {
      markMistake();
      shake(textarea);
    }
  }

  // --- Drag and click (delegated once; the stage element persists between levels) ---
  currentStage.addEventListener('click', e => {
    if (locked) return;
    const r = gameData[levelIndex];
    if (r.phase !== 1) return;
    const remove = e.target.closest('.remove-btn');
    if (remove) { removeFromStory(Number(remove.dataset.pos)); return; }
    const chip = e.target.closest('.sentence-chip');
    if (chip && !chip.classList.contains('used')) addToStory(Number(chip.dataset.idx));
  });

  currentStage.addEventListener('dragstart', e => {
    const chip = e.target.closest('.sentence-chip');
    if (chip) e.dataTransfer.setData('text/plain', chip.dataset.idx);
  });

  currentStage.addEventListener('dragover', e => {
    const pages = e.target.closest('#story-pages');
    if (pages) { e.preventDefault(); pages.classList.add('drag-over'); }
  });

  currentStage.addEventListener('dragleave', e => {
    const pages = e.target.closest('#story-pages');
    if (pages) pages.classList.remove('drag-over');
  });

  currentStage.addEventListener('drop', e => {
    const pages = e.target.closest('#story-pages');
    if (!pages) return;
    e.preventDefault();
    pages.classList.remove('drag-over');
    addToStory(Number(e.dataTransfer.getData('text/plain')));
  });

  // --- Rendering ---
  function renderLevel(stage) {
    const r = gameData[levelIndex];
    locked = false;
    placed = [];
    tracker()?.setCurrentRound(levelIndex + 1);

    const phaseName = r.phase === 1 ? "Phase 1: Build the Story"
      : r.phase === 2 ? "Phase 2: Complete the Story"
      : "Phase 3: Write Your Story";

    let contentHTML = '';
    if (r.phase === 1) {
      contentHTML = `
        <div class="story-book">
          <div class="book-pages" id="story-pages"></div>
        </div>
        <div class="sentence-bank">
          ${r.scrambled.map((s, i) => `<div class="sentence-chip" draggable="true" data-idx="${i}">${s}</div>`).join('')}
        </div>
        <div class="story-hint" id="story-hint"></div>
        <button class="game-btn success" id="check-btn" disabled>Check Story Order</button>`;
    } else if (r.phase === 2) {
      let html = '<div class="typing-story">';
      r.textParts.forEach((part, i) => {
        html += `<span class="story-text">${part}</span>`;
        if (i < r.blanks.length) {
          html += `<span class="blank-wrap"><input type="text" class="story-blank" data-index="${i}" placeholder="?" autocomplete="off"><span class="gemoji blank-hint">${r.blanks[i].hint}</span></span>`;
        }
      });
      html += '</div><div class="story-hint" id="story-hint"></div><button class="game-btn success" id="check-btn" disabled>Check Story</button>';
      contentHTML = html;
    } else {
      contentHTML = `
        <div class="story-book">
          <textarea class="story-textarea" placeholder="Write your story here...&#10;First,...&#10;Then,...&#10;Finally,..." rows="8"></textarea>
        </div>
        <div class="word-bank-container">
          <div class="wb-title">Word Bank:</div>
          <div class="wb-chips">
            ${r.wordBank.map(w => `<span class="wb-chip">${w}</span>`).join('')}
          </div>
        </div>
        <button class="game-btn success" id="check-btn" style="margin-top:15px;">Finish Story</button>`;
    }

    stage.innerHTML = `
      <style>
        .sb-wrap { display:flex; flex-direction:column; align-items:center; gap:15px; padding:20px; width:100%; user-select:none; -webkit-user-select:none; }
        .sb-top { display:flex; justify-content:space-between; align-items:center; width:100%; max-width:650px; }
        .phase-badge { font-size:0.8rem; font-weight:800; text-transform:uppercase; letter-spacing:0.1em; color:var(--primary-blue); }
        .header-right { display:flex; align-items:center; gap:12px; }
        .round-badge { font-size:0.9rem; color:var(--text-muted); font-weight:600; }
        .listen-btn { background:var(--primary-blue); border:none; border-radius:50%; width:40px; height:40px; cursor:pointer; color:white; font-size:1.2rem; transition:var(--transition); }
        .listen-btn:hover { transform:scale(1.1); background:#357ABD; }
        .visual-clues { display:flex; gap:15px; padding:15px; background:white; border-radius:12px; box-shadow:0 2px 8px rgba(0,0,0,0.06); }
        .clue-emoji { font-size:2.5rem; animation:bounce 2s infinite; }
        @keyframes bounce { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-5px); } }
        .story-book { width:min(650px, 95%); background:linear-gradient(to right, #fff9f0 0%, #fff 50%, #fff9f0 100%); border:3px solid #E2E8F0; border-radius:20px; padding:30px; box-shadow:0 8px 30px rgba(0,0,0,0.1); position:relative; min-height:200px; }
        .book-pages { min-height:150px; display:flex; flex-direction:column; gap:12px; border-radius:12px; transition:var(--transition); }
        .book-pages.drag-over { background:#F0FFF4; }
        .empty-pages { text-align:center; color:#A0AEC0; font-style:italic; padding:40px; border:3px dashed #CBD5E0; border-radius:12px; background:rgba(255,255,255,0.5); }
        .story-page { background:white; border:2px solid #E2E8F0; border-radius:12px; padding:15px 20px; display:flex; align-items:center; gap:15px; box-shadow:0 2px 6px rgba(0,0,0,0.04); }
        .story-page.correct { border-color:var(--primary-green); background:#F0FFF4; }
        .story-page.incorrect { border-color:#E53E3E; background:#FFF5F5; }
        .page-number { font-size:0.8rem; font-weight:700; color:var(--primary-blue); background:#EBF8FF; padding:4px 10px; border-radius:20px; white-space:nowrap; }
        .page-text { flex:1; font-size:1.05rem; color:var(--text-dark); font-weight:600; }
        .remove-btn { background:#FED7D7; border:none; color:#C53030; width:28px; height:28px; border-radius:50%; cursor:pointer; font-size:1.2rem; line-height:1; }
        .remove-btn:hover { background:#F56565; color:white; }
        .sentence-bank { display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-top:15px; padding:15px; background:#F7FAFC; border-radius:12px; }
        .sentence-chip { padding:12px 18px; background:white; border:2px solid var(--primary-blue); color:var(--primary-blue); border-radius:12px; font-weight:600; cursor:pointer; transition:var(--transition); max-width:280px; text-align:center; }
        .sentence-chip:hover { background:var(--primary-blue); color:white; transform:translateY(-3px); }
        .sentence-chip.used { opacity:0.3; pointer-events:none; }
        .typing-story { font-size:1.15rem; line-height:2.6; color:var(--text-dark); background:white; border-radius:16px; padding:24px; width:min(650px, 95%); box-shadow:0 4px 12px rgba(0,0,0,0.04); }
        .story-text { font-weight:600; }
        .blank-wrap { display:inline-flex; flex-direction:column; align-items:center; margin:0 4px; vertical-align:middle; }
        .story-blank { width:120px; padding:6px 10px; border:none; border-bottom:3px solid var(--primary-blue); background:rgba(74,144,226,0.1); font-size:1.05rem; font-weight:700; text-align:center; color:var(--text-dark); outline:none; border-radius:6px 6px 0 0; }
        .story-blank:focus { border-bottom-color:var(--primary-green); background:rgba(72,187,120,0.1); }
        .story-blank.correct { border-bottom-color:var(--primary-green); background:rgba(72,187,120,0.2); }
        .story-blank.incorrect { border-bottom-color:#E53E3E; background:rgba(229,62,62,0.2); }
        .blank-hint { font-size:1.2rem; margin-top:2px; }
        .story-hint { width:min(650px, 95%); min-height:0; box-sizing:border-box; padding:0 14px; border-radius:12px; border:2px dashed #F6AD55; background:#FFFBEB; color:#744210; font-weight:700; font-size:1rem; line-height:1.5; text-align:center; opacity:0; max-height:0; overflow:hidden; transition:opacity 0.3s ease, max-height 0.3s ease, padding 0.3s ease; }
        .story-hint.show { opacity:1; max-height:200px; padding:12px 14px; }
        .story-textarea { width:100%; padding:20px; border:2px solid #E2E8F0; border-radius:12px; font-size:1.1rem; font-family:inherit; resize:vertical; outline:none; transition:var(--transition); background:white; line-height:1.8; user-select:text; -webkit-user-select:text; }
        .story-textarea:focus { border-color:var(--primary-blue); box-shadow:0 0 0 4px rgba(74,144,226,0.1); }
        .word-bank-container { margin-top:15px; padding:15px; background:#F7FAFC; border-radius:12px; }
        .wb-title { font-size:0.85rem; font-weight:700; color:var(--text-muted); margin-bottom:8px; }
        .wb-chips { display:flex; flex-wrap:wrap; gap:6px; }
        .wb-chip { font-size:0.85rem; padding:6px 12px; background:white; border:1px solid #CBD5E0; border-radius:20px; color:var(--text-dark); }
        .shake { animation:shake 0.4s ease-in-out; }
        @keyframes shake { 0%,100% { transform:translateX(0); } 25% { transform:translateX(-8px); } 75% { transform:translateX(8px); } }
        .game-btn:disabled { opacity:0.5; cursor:not-allowed; }
      </style>
      <div class="sb-wrap">
        <div class="sb-top">
          <div class="phase-badge">${phaseName}</div>
          <div class="header-right">
            <span class="round-badge">Level ${levelIndex + 1} / ${TOTAL}</span>
            <button class="listen-btn gemoji" title="Listen">🔊</button>
          </div>
        </div>
        <div class="visual-clues">
          ${r.panels.map(p => `<span class="clue-emoji">${p}</span>`).join('')}
        </div>
        ${contentHTML}
      </div>
    `;

    stage.querySelector('.listen-btn').onclick = () => say(r.instruction);

    const checkBtn = stage.querySelector('#check-btn');
    if (r.phase === 1) {
      renderPhase1();
      checkBtn.addEventListener('click', checkOrder);
    } else if (r.phase === 2) {
      checkBtn.addEventListener('click', checkBlanks);
      stage.querySelectorAll('.story-blank').forEach(inp => {
        inp.addEventListener('input', updateTypedButton);
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') checkBlanks(); });
      });
      updateTypedButton();
      setTimeout(() => { const first = stage.querySelector('.story-blank'); if (first) first.focus(); }, 100);
    } else {
      checkBtn.addEventListener('click', checkWriting);
      const textarea = stage.querySelector('.story-textarea');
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
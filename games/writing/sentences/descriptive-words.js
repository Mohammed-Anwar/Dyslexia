// Writing > Sentences > Descriptive words (drag & drop with pictures)
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);

  // ===================== DATABASE =====================
  // One object per level (15 levels, 3 phases)
  // phase         : 1 = one adjective blank, 2 = two adjective blanks, 3 = find and fix the wrong word
  // image         : key into IMAGES (emoji picture)
  // instruction   : shown on screen AND spoken with TTS
  // sentenceParts : text pieces of the sentence
  // blanks        : [{ correct, after }] -> a blank appears after sentenceParts[after]
  //                 (phase 3 uses one blank that appears where the wrong word was trashed)
  // options       : word cards shown in the pool (the correct word is always included)
  // wrongWord     : (phase 3) the word that must be trashed
  const gameData = [
    { phase: 1, image: "active-boy-playing", instruction: "Drag the word that describes the boy into the blank.",
      sentenceParts: ["The", "boy plays."], blanks: [{ correct: "active", after: 0 }],
      options: ["active", "sleepy", "hungry"] },
    { phase: 1, image: "fast-dog-running", instruction: "Drag the word that describes the dog into the blank.",
      sentenceParts: ["The", "dog runs."], blanks: [{ correct: "fast", after: 0 }],
      options: ["fast", "slow", "tiny"] },
    { phase: 1, image: "happy-girl-singing", instruction: "Drag the word that describes the girl into the blank.",
      sentenceParts: ["The", "girl sings."], blanks: [{ correct: "happy", after: 0 }],
      options: ["happy", "sad", "shy"] },
    { phase: 1, image: "healthy-food-plate", instruction: "Drag the word that describes the food into the blank.",
      sentenceParts: ["I like to eat", "food."], blanks: [{ correct: "healthy", after: 0 }],
      options: ["healthy", "bad", "sweet"] },
    { phase: 1, image: "strong-camel-desert", instruction: "Drag the word that describes the camel into the blank.",
      sentenceParts: ["The", "camel lives in the desert."], blanks: [{ correct: "strong", after: 0 }],
      options: ["strong", "weak", "small"] },

    { phase: 2, image: "active-farmer-food", instruction: "Drag a word into each blank to describe the farmer and the food.",
      sentenceParts: ["The", "farmer grows", "food."],
      blanks: [{ correct: "active", after: 0 }, { correct: "healthy", after: 1 }],
      options: ["active", "healthy", "lazy", "bad"] },
    { phase: 2, image: "tall-boy-red-ball", instruction: "Drag a word into each blank to describe the boy and the ball.",
      sentenceParts: ["The", "boy has a", "ball."],
      blanks: [{ correct: "tall", after: 0 }, { correct: "red", after: 1 }],
      options: ["tall", "red", "short", "slow"] },
    { phase: 2, image: "hungry-pelican-small-fish", instruction: "Drag a word into each blank to describe the pelican and the fish.",
      sentenceParts: ["A", "pelican eats a", "fish."],
      blanks: [{ correct: "hungry", after: 0 }, { correct: "small", after: 1 }],
      options: ["hungry", "small", "dry", "big"] },
    { phase: 2, image: "strong-camel-long-legs", instruction: "Drag a word into each blank to describe the camel and its legs.",
      sentenceParts: ["The", "camel has", "legs."],
      blanks: [{ correct: "strong", after: 0 }, { correct: "long", after: 1 }],
      options: ["strong", "long", "weak", "short"] },
    { phase: 2, image: "beautiful-flower-green-leaves", instruction: "Drag a word into each blank to describe the flower and its leaves.",
      sentenceParts: ["Look at the", "flower with", "leaves."],
      blanks: [{ correct: "beautiful", after: 0 }, { correct: "green", after: 1 }],
      options: ["beautiful", "green", "ugly", "fast"] },

    { phase: 3, image: "fennec-fox-big-ears", instruction: "Find the wrong word. Drag it to the trash, then put the right word in the empty box.",
      sentenceParts: ["The fennec fox has", "ears."], wrongWord: "small",
      blanks: [{ correct: "big" }], options: ["big", "tiny", "short"] },
    { phase: 3, image: "cold-juice-glass", instruction: "Some word is wrong. Trash it, then fix the sentence.",
      sentenceParts: ["I like to drink", "juice."], wrongWord: "hot",
      blanks: [{ correct: "cold" }], options: ["cold", "dry", "bad"] },
    { phase: 3, image: "strong-camel-carrying", instruction: "Find the word that does not fit. Trash it, then fix the sentence.",
      sentenceParts: ["The", "camel carries heavy things."], wrongWord: "weak",
      blanks: [{ correct: "strong" }], options: ["strong", "lazy", "fast"] },
    { phase: 3, image: "fast-rabbit-winning", instruction: "Find the wrong word. Trash it and put the right word in its place.",
      sentenceParts: ["The", "rabbit wins the race."], wrongWord: "slow",
      blanks: [{ correct: "fast" }], options: ["fast", "tall", "sad"] },
    { phase: 3, image: "dangerous-snake-attacking", instruction: "Find the wrong word. Trash it, then fix the sentence.",
      sentenceParts: ["The", "snake bites the animal."], wrongWord: "helpful",
      blanks: [{ correct: "dangerous" }], options: ["dangerous", "kind", "active"] }
  ];

  // Picture placeholders (replace with real images later)
  const IMAGES = {
    "active-boy-playing": "🏃",
    "fast-dog-running": "🐕",
    "happy-girl-singing": "🎤",
    "healthy-food-plate": "🍽️",
    "strong-camel-desert": "🐪",
    "active-farmer-food": "👨‍🌾",
    "tall-boy-red-ball": "🏀",
    "hungry-pelican-small-fish": {
      src: "Static/Icons/pelican-small-fish.png",
      fallback: "🦢🐠"
    },
    "strong-camel-long-legs": "🐫",
    "beautiful-flower-green-leaves": "🌼",
    "fennec-fox-big-ears": "🦊",
    "cold-juice-glass": "🧃",
    "strong-camel-carrying": "🐪",
    "fast-rabbit-winning": "🐇",
    "dangerous-snake-attacking": "🐍"
  };

  let levelIndex = 0;
  let score = 0;
  // Mistakes: one slot per level. Never shown in the UI.
  let mistakes = gameData.map(() => 0);
  window.getGameStats = () => ({ score, mistakes: [...mistakes] });

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: stage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: gameData.length,
    gameVersion: Number(stage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  let drag = null; // the card currently being dragged

  function speak(text) {
    if (window.GameHub && typeof window.GameHub.speak === 'function') window.GameHub.speak(text, 'en-US');
  }

  function addScore(points) {
    score += points;
    const el = document.getElementById('dw-score');
    if (el) el.textContent = score;
  }

  function mistake() {
    mistakes[levelIndex]++;
    tracker()?.mistake(levelIndex + 1);
    window.GameHub.playSound('wrong');
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      window.GameHub.showComplete("Descriptive Master!", `You've mastered describing with adjectives! Score: ${score}`);
    } else {
      tracker()?.flush();
      levelIndex++;
      renderLevel();
    }
  }
  // Returns the HTML for a picture key.
  // A plain string is an emoji; an object with src is an image file.
  function pictureHTML(key) {
    const v = IMAGES[key];
    if (!v) return "❔";
    if (typeof v === "string") return v;
    return `<img src="${v.src}" alt="${key}"
              style="max-width:100%; max-height:170px; object-fit:contain;"
              onerror="this.parentNode.textContent='${v.fallback}'">`;
  }

  function renderLevel() {
    const r = gameData[levelIndex];
    tracker()?.setCurrentRound(levelIndex + 1);

    stage.innerHTML = `
      <style>
        .dw-wrap { display:flex; flex-direction:column; align-items:center; gap:20px; padding:20px; width:100%; height:100%; user-select:none; -webkit-user-select:none; }
        .dw-header { color:var(--text-muted); font-weight:700; }
        .dw-instr { display:flex; align-items:center; gap:10px; font-weight:700; color:var(--text-dark); font-size:1.05rem; text-align:center; }
        .listen-btn { background:white; border:2px solid var(--primary-blue); border-radius:50%; width:40px; height:40px; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:1.1rem; flex-shrink:0; transition:var(--transition); }
        .listen-btn:hover { background:var(--primary-blue); color:white; }
        .dw-image-container { width:100%; max-width:500px; height:200px; background:linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius:20px; display:flex; align-items:center; justify-content:center; font-size:100px; box-shadow:0 10px 30px rgba(0,0,0,0.15); }
        .dw-sentence { width:min(600px, 95%); padding:25px; background:white; border-radius:16px; box-shadow:0 4px 12px rgba(0,0,0,0.08); display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:10px; font-size:1.5rem; font-weight:700; color:var(--text-dark); min-height:80px; }
        .dw-blank { min-width:120px; height:50px; border:3px dashed var(--primary-blue); border-radius:12px; background:rgba(74,144,226,0.1); display:flex; align-items:center; justify-content:center; transition:all 0.3s ease; }
        .dw-blank.filled { border-style:solid; border-color:var(--primary-green); background:var(--primary-green); color:white; animation:popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .dw-wrong-word { padding:8px 16px; background:#FED7D7; color:#E53E3E; border-radius:8px; border:2px solid #E53E3E; cursor:grab; touch-action:none; animation:pulse 2s infinite; }
        @keyframes pulse { 0%, 100% { transform:scale(1); } 50% { transform:scale(1.05); } }
        .dw-trash { width:100px; height:100px; border:3px dashed #E53E3E; border-radius:16px; display:flex; flex-direction:column; align-items:center; justify-content:center; background:rgba(229,62,62,0.1); color:#E53E3E; font-weight:700; }
        .dw-pool { display:flex; gap:15px; flex-wrap:wrap; justify-content:center; max-width:600px; padding:20px; background:var(--card-bg); border-radius:16px; min-height:80px; }
        .dw-card { padding:14px 28px; border-radius:14px; background:white; border:3px solid var(--primary-green); color:var(--primary-green); font-weight:800; font-size:1.2rem; cursor:grab; touch-action:none; box-shadow:0 4px 6px rgba(0,0,0,0.05); }
        .dw-card.dragging, .dw-wrong-word.dragging { cursor:grabbing; box-shadow:0 8px 15px rgba(0,0,0,0.15); }
        @keyframes popIn { 0% { transform:scale(0.8); opacity:0; } 100% { transform:scale(1); opacity:1; } }
        @keyframes shake { 0%, 100% { transform:translateX(0); } 25% { transform:translateX(-8px); } 75% { transform:translateX(8px); } }
        .dw-card.shake { animation:shake 0.4s ease-in-out; border-color:#E53E3E; color:#E53E3E; }
      </style>
      <div class="dw-wrap">
        <div class="dw-header">Round ${levelIndex + 1} / ${gameData.length} · Phase ${r.phase} · ⭐ <span id="dw-score">${score}</span></div>
        <div class="dw-instr">
          <span>${r.instruction}</span>
          <button class="listen-btn" id="dw-listen" title="Listen">🔊</button>
        </div>
        <div class="dw-image-container gemoji">${pictureHTML(r.image)}</div>
        <div class="dw-sentence" id="dw-sentence"></div>
        ${r.phase === 3 ? '<div class="dw-trash" id="dw-trash">🗑️<br><small>Trash</small></div>' : ''}
        <div class="dw-pool" id="dw-pool"></div>
      </div>
    `;

    document.getElementById('dw-listen').addEventListener('click', () => speak(r.instruction));

    buildSentence(r);
    buildPool(r);
    speak(r.instruction);
  }

  function textSpan(text) {
    const span = document.createElement('span');
    span.textContent = text + " ";
    return span;
  }

  function makeBlank(correct) {
    const blank = document.createElement('div');
    blank.className = 'dw-blank';
    blank.dataset.correct = correct;
    return blank;
  }

  function buildSentence(r) {
    const box = document.getElementById('dw-sentence');

    r.sentenceParts.forEach((part, i) => {
      box.appendChild(textSpan(part));

      if (r.phase === 3) {
        // Phase 3: the wrong word sits right after the first part
        if (i === 0) {
          const wrong = document.createElement('span');
          wrong.className = 'dw-wrong-word';
          wrong.textContent = r.wrongWord;
          wrong.dataset.wrong = '1';
          wrong.addEventListener('pointerdown', onPointerDown);
          box.appendChild(wrong);
        }
      } else {
        r.blanks.forEach(b => {
          if (b.after === i) box.appendChild(makeBlank(b.correct));
        });
      }
    });
  }

  function buildPool(r) {
    const pool = document.getElementById('dw-pool');
    [...r.options].reverse().forEach(word => { // fixed order, no randomness
      const card = document.createElement('div');
      card.className = 'dw-card';
      card.textContent = word;
      card.dataset.word = word;
      card.addEventListener('pointerdown', onPointerDown);
      pool.appendChild(card);
    });
  }

  // ---------- Drag & drop (pointer events: mouse, touch and pen) ----------
  function onPointerDown(e) {
    const card = e.currentTarget;
    if (drag) return;
    e.preventDefault();

    const rect = card.getBoundingClientRect();
    const home = card.parentElement;
    const next = card.nextSibling;

    Object.assign(card.style, {
      position: 'fixed', left: rect.left + 'px', top: rect.top + 'px',
      width: rect.width + 'px', zIndex: '1000', margin: '0'
    });
    card.classList.add('dragging');
    document.body.appendChild(card);       // move first, then capture
    card.setPointerCapture(e.pointerId);

    drag = { card, home, next, id: e.pointerId, dx: e.clientX - rect.left, dy: e.clientY - rect.top };
    card.addEventListener('pointermove', onPointerMove);
    card.addEventListener('pointerup', onPointerUp);
    card.addEventListener('pointercancel', onPointerUp);
  }

  function onPointerMove(e) {
    if (!drag) return;
    drag.card.style.left = (e.clientX - drag.dx) + 'px';
    drag.card.style.top = (e.clientY - drag.dy) + 'px';
  }

  function onPointerUp(e) {
    if (!drag) return;
    const { card, home, next, id } = drag;
    drag = null;

    card.removeEventListener('pointermove', onPointerMove);
    card.removeEventListener('pointerup', onPointerUp);
    card.removeEventListener('pointercancel', onPointerUp);
    try { card.releasePointerCapture(id); } catch (_) { /* already released */ }

    card.style.visibility = 'hidden';
    const below = document.elementFromPoint(e.clientX, e.clientY);
    card.style.visibility = '';

    const r = gameData[levelIndex];
    const trash = below ? below.closest('#dw-trash') : null;
    const blank = below ? below.closest('.dw-blank') : null;

    // --- The wrong word (phase 3) ---
    if (card.dataset.wrong === '1') {
      if (trash) {
        window.GameHub.playSound('correct');
        addScore(10);
        card.remove();
        // Put the empty blank exactly where the wrong word was
        const emptyBlank = makeBlank(r.blanks[0].correct);
        home.insertBefore(emptyBlank, next && next.parentNode === home ? next : null);
        return;
      }
      return sendBack(card, home, next, false); // dropped elsewhere: just returns
    }

    // --- Any other word dropped on the trash is a mistake ---
    if (trash) {
      mistake();
      return sendBack(card, home, next, true);
    }

    // --- Word dropped on a blank ---
    if (blank && !blank.classList.contains('filled')) {
      if (card.dataset.word === blank.dataset.correct) {
        window.GameHub.playSound('correct');
        window.GameHub.triggerVFX(e.clientX, e.clientY);
        addScore(10);
        blank.classList.add('filled');
        blank.textContent = card.dataset.word;
        card.remove();
        checkWin();
      } else {
        mistake();
        sendBack(card, home, next, true);
      }
      return;
    }

    // Dropped in empty space: just returns, not a mistake
    sendBack(card, home, next, false);
  }

  function sendBack(card, home, next, shake) {
    card.style.cssText = '';
    card.classList.remove('dragging');
    home.insertBefore(card, next && next.parentNode === home ? next : null);
    if (shake) {
      card.classList.add('shake');
      setTimeout(() => card.classList.remove('shake'), 400);
    }
  }

  function checkWin() {
    const r = gameData[levelIndex];
    const filled = document.querySelectorAll('#dw-sentence .dw-blank.filled').length;
    if (filled === r.blanks.length) setTimeout(nextRound, 800);
  }

  renderLevel();
  window.nextRound = nextRound;
};
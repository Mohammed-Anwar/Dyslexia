/**
Game 8: Word Magnets (Sentence Building) - Progressive Scaffolding
Filename: scrambled-words.js
Logic: Snap words onto a rail to build a 4-word sentence.
Progression: Color-coded -> Neutral colors -> Distractor word included.
Dyslexia Focus: Syntactic structure, grammar internalization, and cognitive inhibition.

Scoring: 10 points per round, minus 2 per mistake (never below 0).
Mistake: dropping a word on a slot that is not its place (a distractor dropped on any slot counts).
Dropping outside the rail is not a mistake (the word goes back).
Word order in the pool is random on purpose (this is the "scrambled" feature).
*/
(function() {
const GAME_ID = 'scrambled-words';
const MAX_POINTS = 10;
const PENALTY = 2;

let levelIndex = 0;
let score = 0;
let correctlyPlaced = 0;
let currentStage = null;
let levelLocked = false;
let pendingTimer = null;

const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

 const gameData = [
     {
         phase: 1, phaseName: "Visual Support",
         sentence: "The cat jumps high",
         targetLength: 4,
         hasColors: true,
         instruction: "Snap the words to the rail. Use the colors to help you!",
         words: [
             { text: "The", type: "other", order: 0 },
             { text: "cat", type: "noun", order: 1 },
             { text: "jumps", type: "verb", order: 2 },
             { text: "high", type: "other", order: 3 }
         ]
     },
     {
         phase: 1, phaseName: "Visual Support",
         sentence: "Big dogs bark loudly",
         targetLength: 4,
         hasColors: true,
         instruction: "Snap the words to the rail. Use the colors to help you!",
         words: [
             { text: "Big", type: "other", order: 0 },
             { text: "dogs", type: "noun", order: 1 },
             { text: "bark", type: "verb", order: 2 },
             { text: "loudly", type: "other", order: 3 }
         ]
     },
     {
         phase: 1, phaseName: "Visual Support",
         sentence: "Birds fly in sky",
         targetLength: 4,
         hasColors: true,
         instruction: "Snap the words to the rail. Use the colors to help you!",
         words: [
             { text: "Birds", type: "noun", order: 0 },
             { text: "fly", type: "verb", order: 1 },
             { text: "in", type: "other", order: 2 },
             { text: "sky", type: "noun", order: 3 }
         ]
     },
     {
         phase: 2, phaseName: "Syntax Focus",
         sentence: "She reads a book",
         targetLength: 4,
         hasColors: false,
         instruction: "Colors are gone! Read the words and build the sentence logically.",
         words: [
             { text: "She", type: "noun", order: 0 },
             { text: "reads", type: "verb", order: 1 },
             { text: "a", type: "other", order: 2 },
             { text: "book", type: "noun", order: 3 }
         ]
     },
     {
         phase: 2, phaseName: "Syntax Focus",
         sentence: "The sun is hot",
         targetLength: 4,
         hasColors: false,
         instruction: "Colors are gone! Read the words and build the sentence logically.",
         words: [
             { text: "The", type: "other", order: 0 },
             { text: "sun", type: "noun", order: 1 },
             { text: "is", type: "verb", order: 2 },
             { text: "hot", type: "other", order: 3 }
         ]
     },
     {
         phase: 2, phaseName: "Syntax Focus",
         sentence: "We play in park",
         targetLength: 4,
         hasColors: false,
         instruction: "Colors are gone! Read the words and build the sentence logically.",
         words: [
             { text: "We", type: "noun", order: 0 },
             { text: "play", type: "verb", order: 1 },
             { text: "in", type: "other", order: 2 },
             { text: "park", type: "noun", order: 3 }
         ]
     },
     {
         phase: 3, phaseName: "Critical Thinking",
         sentence: "The cat drinks milk",
         targetLength: 4,
         hasColors: false,
         instruction: "Build the 4-word sentence. ONE word is a trick and doesn't belong!",
         words: [
             { text: "The", type: "other", order: 0 },
             { text: "cat", type: "noun", order: 1 },
             { text: "drinks", type: "verb", order: 2 },
             { text: "milk", type: "noun", order: 3 },
             { text: "cheese", type: "noun", order: -1 }
         ]
     },
     {
         phase: 3, phaseName: "Critical Thinking",
         sentence: "I eat red apple",
         targetLength: 4,
         hasColors: false,
         instruction: "Build the 4-word sentence. ONE word is a trick and doesn't belong!",
         words: [
             { text: "I", type: "noun", order: 0 },
             { text: "eat", type: "verb", order: 1 },
             { text: "red", type: "other", order: 2 },
             { text: "apple", type: "noun", order: 3 },
             { text: "blue", type: "other", order: -1 }
         ]
     },
     {
         phase: 3, phaseName: "Critical Thinking",
         sentence: "He runs very fast",
         targetLength: 4,
         hasColors: false,
         instruction: "Build the 4-word sentence. ONE word is a trick and doesn't belong!",
         words: [
             { text: "He", type: "noun", order: 0 },
             { text: "runs", type: "verb", order: 1 },
             { text: "very", type: "other", order: 2 },
             { text: "fast", type: "other", order: 3 },
             { text: "turtle", type: "other", order: -1 }
         ]
     }
 ];

// mistakes[level] = wrong-slot drops in that round. Hidden from the UI, read by the tracker.
let mistakes = gameData.map(() => 0);
let completed = gameData.map(() => false);

function sfx(type) { if (window.GameHub) window.GameHub.playSound(type); }
function vfx(x, y) { if (window.GameHub && x !== undefined) window.GameHub.triggerVFX(x, y); }
function speak(text) { if (window.GameHub) window.GameHub.speak(text, 'en-US'); }
function levelPoints() { return Math.max(0, MAX_POINTS - PENALTY * mistakes[levelIndex]); }
function updateScoreUI() { const el = document.getElementById('score-val'); if (el) el.textContent = score; }
function reportStats(finished) {
    window.dispatchEvent(new CustomEvent('game:stats', { detail: { game: GAME_ID, score, mistakes: [...mistakes], finished } }));
}
window.getGameStats = () => ({ game: GAME_ID, score, mistakes: [...mistakes] });

function inside(el, x, y) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
}

// Pointer-based drag using the CSS `translate` property (no layout reflow while dragging).
function makeDraggable(el, onDrop) {
    let startX = 0, startY = 0, dx = 0, dy = 0, dragging = false;
    el.style.touchAction = 'none';
    el.resetPosition = () => { dx = 0; dy = 0; el.style.translate = ''; el.style.zIndex = ''; };
    el.addEventListener('pointerdown', (e) => {
        if (levelLocked || el.dataset.done === '1') return;
        e.preventDefault();
        dragging = true;
        startX = e.clientX - dx;
        startY = e.clientY - dy;
        el.setPointerCapture(e.pointerId);
        el.style.zIndex = '1000';
    });
    el.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        dx = e.clientX - startX;
        dy = e.clientY - startY;
        el.style.translate = `${dx}px ${dy}px`;
    });
    const finish = (e, cancelled) => {
        if (!dragging) return;
        dragging = false;
        if (cancelled) { el.resetPosition(); return; }
        onDrop(e.clientX, e.clientY, el);
    };
    el.addEventListener('pointerup', (e) => finish(e, false));
    el.addEventListener('pointercancel', (e) => finish(e, true));
}

 window.initGame = function(containerId) {
     currentStage = document.getElementById(containerId);
     if (!currentStage) return;
     clearTimeout(pendingTimer);
     levelIndex = 0;
     score = 0;
     mistakes = gameData.map(() => 0);
     completed = gameData.map(() => false);
     tracker()?.start({
       gameCode: currentStage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
       roundCount: gameData.length,
       gameVersion: Number(currentStage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
     });
     renderLevel(currentStage);
 };

 function renderLevel(stage) {
     const data = gameData[levelIndex];
     if (!data) return;
     tracker()?.setCurrentRound(levelIndex + 1);
     correctlyPlaced = 0;
     levelLocked = completed[levelIndex];
     const badgeColor = data.phase === 1 ? "#48BB78" : (data.phase === 2 ? "#4299E1" : "#ED8936");
     const legendHTML = data.hasColors ? `
         <div class="legend">
             <span class="legend-item"><span class="dot noun"></span>Noun</span>
             <span class="legend-item"><span class="dot verb"></span>Verb</span>
             <span class="legend-item"><span class="dot other"></span>Other</span>
         </div>` : '<div class="legend-item" style="color:#718096; font-style:italic;">No color hints this time!</div>';

     stage.innerHTML = `
         <style>
             .sentence-container { display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 20px; font-family: 'Segoe UI', 'Comic Sans MS', 'OpenDyslexic', system-ui, sans-serif; max-width: 800px; margin: 0 auto; color: #2D3748; }
             .game-header { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 12px 20px; background: #EDF2F7; border-radius: 12px; gap: 12px; flex-wrap: wrap; }
             .level-badge { background: ${badgeColor}; color: white; padding: 6px 14px; border-radius: 20px; font-size: 0.9rem; font-weight: bold; letter-spacing: 0.05em; }
             .legend { display: flex; gap: 15px; }
             .legend-item { display: flex; align-items: center; gap: 6px; font-size: 0.9rem; font-weight: 600; }
             .dot { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
             .dot.noun { background: #4299E1; }
             .dot.verb { background: #F6AD55; }
             .dot.other { background: #718096; }
             .magnetic-rail { display: flex; flex-wrap: wrap; gap: 12px; padding: 25px; background: #F7FAFC; border: 3px dashed #CBD5E0; border-radius: 16px; min-height: 100px; width: 100%; justify-content: center; align-items: center; box-sizing: border-box; }
             .word-slot { width: 110px; height: 65px; border-bottom: 4px solid #E2E8F0; display: flex; align-items: center; justify-content: center; transition: all 0.3s ease; position: relative; }
             .word-slot::before { content: attr(data-slot-num); position: absolute; top: -25px; font-size: 0.85rem; color: #A0AEC0; font-weight: bold; }
             .word-slot.drag-over { background: #EBF8FF; border-bottom-color: #4299E1; }
             .magnet-pool { display: flex; flex-wrap: wrap; gap: 15px; margin-top: 30px; justify-content: center; padding: 25px; background: #EDF2F7; border-radius: 16px; width: 100%; box-sizing: border-box; min-height: 100px; }
             .magnet { padding: 12px 20px; background: white; border: 2px solid #E2E8F0; border-radius: 10px; font-size: 1.15rem; font-weight: 700; cursor: grab; box-shadow: 0 4px 6px rgba(0,0,0,0.05); touch-action: none; z-index: 10; user-select: none; letter-spacing: 0.03em; }
             .magnet:active { cursor: grabbing; }
             .magnet.noun { border-bottom: 5px solid #4299E1; }
             .magnet.verb { border-bottom: 5px solid #F6AD55; }
             .magnet.other { border-bottom: 5px solid #718096; }
             .magnet.neutral { border-bottom: 5px solid #A0AEC0; }
             .magnet.correct { cursor: default; box-shadow: 0 0 0 3px rgba(72, 187, 120, 0.3); border-color: #48BB78 !important; background: #F0FFF4; }
             .listen-btn { background: #4299E1; color: white; border: none; border-radius: 20px; padding: 6px 14px; font-weight: bold; cursor: pointer; font-size: 0.95rem; }
             .listen-btn:active { transform: scale(0.96); }
         </style>
         <div class="sentence-container">
             <div class="game-header">
                 <span class="level-badge">${data.phaseName} (Round ${levelIndex + 1}/${gameData.length})</span>
                 ${legendHTML}
                 <button id="listen-btn" class="listen-btn">🔊 Listen</button>
                 <div style="font-weight: 800; color: #2B6CB0;">Score: <b id="score-val">${score}</b></div>
             </div>

             <div class="magnetic-rail">
                 ${Array(data.targetLength).fill(0).map((_, i) => `
                     <div class="word-slot" id="slot-${i}" data-order="${i}" data-slot-num="${i + 1}"></div>
                 `).join('')}
             </div>
             <div class="magnet-pool" id="magnet-pool"></div>
         </div>
     `;

     document.getElementById('listen-btn').onclick = () => speak(data.instruction);

     const pool = document.getElementById('magnet-pool');
     // Random order on purpose: this game is the "scrambled" one
     const shuffledWords = [...data.words].sort(() => Math.random() - 0.5);
     shuffledWords.forEach(wData => {
         const magnet = document.createElement('div');
         const typeClass = data.hasColors ? wData.type : 'neutral';
         magnet.className = `magnet ${typeClass}`;
         magnet.innerText = wData.text;
         if (levelLocked && wData.order >= 0) {
             // Round already finished: show the word on its slot
             magnet.classList.add('correct');
             magnet.dataset.done = '1';
             document.getElementById(`slot-${wData.order}`).appendChild(magnet);
         } else {
             pool.appendChild(magnet);
             makeDraggable(magnet, (x, y, el) => onWordDrop(x, y, el, wData, data));
         }
     });

     speak(data.instruction);
 }

 function onWordDrop(x, y, el, wData, data) {
     let hit = -1;
     for (let i = 0; i < data.targetLength; i++) {
         if (inside(document.getElementById(`slot-${i}`), x, y)) { hit = i; break; }
     }
     if (hit === -1) { el.resetPosition(); return; }          // outside the rail: not a mistake
     if (wData.order === hit) snapToRail(el, hit, x, y, data);
     else handleWrongSnap(el);
 }

 function snapToRail(magnet, slotIndex, x, y, data) {
     magnet.resetPosition();
     magnet.dataset.done = '1';
     magnet.classList.add('correct');
     const slot = document.getElementById(`slot-${slotIndex}`);
     slot.innerHTML = '';
     slot.appendChild(magnet);
     correctlyPlaced++;
     sfx('correct');
     vfx(x, y);
     if (correctlyPlaced === data.targetLength) completeLevel();
 }

 function handleWrongSnap(magnet) {
     mistakes[levelIndex]++;
     tracker()?.mistake(levelIndex + 1);
     sfx('wrong');
     magnet.style.borderColor = "#F56565";
     magnet.animate(
         [{ translate: '0px 0px' }, { translate: '-8px 0px' }, { translate: '8px 0px' }, { translate: '-4px 0px' }, { translate: '0px 0px' }],
         { duration: 400 }
     );
     setTimeout(() => {
         magnet.resetPosition();
         magnet.style.borderColor = "";
     }, 400);
 }

 function completeLevel() {
     levelLocked = true;
     completed[levelIndex] = true;
     score += levelPoints();
     updateScoreUI();
     reportStats(false);
     pendingTimer = setTimeout(nextRound, 1200);
 }

 function nextRound() {
     clearTimeout(pendingTimer);
     const isLast = levelIndex >= gameData.length - 1;
     if (isLast) tracker()?.finish(); else tracker()?.flush();
     levelIndex++;
     if (levelIndex >= gameData.length) {
         reportStats(true);
         if (window.GameHub?.showComplete) {
             window.GameHub.showComplete("Sentence Architect!", `You built all sentences! Final Score: ${score}`);
         } else {
             alert(`Sentence Architect! You built all sentences! Final Score: ${score}`);
         }
     } else {
         renderLevel(currentStage);
     }
 }

 function previousRound() {
     if (levelIndex > 0) {
         clearTimeout(pendingTimer);
         levelIndex--;
         renderLevel(currentStage);
     }
 }
 window.nextRound = nextRound;
 window.previousRound = previousRound;
})();
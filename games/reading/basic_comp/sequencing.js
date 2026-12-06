/**
Game: Story Slides (Sequencing Events) - 15-Level Scaffolding Progression
Filename: sequencing.js
Logic: Drag panels into chronological order with progressive difficulty.
Dyslexia Focus: Visual sequencing -> Transition word recognition -> Pure reading comprehension.

Scoring: 10 points per round, minus 2 per mistake (never below 0).
Mistake: dropping a panel on a slot that is not its place in the story.
Dropping outside the slots is not a mistake (the panel goes back).
Panels are shown in a fixed (not random) order that is set in the level data.
*/
(function() {
const GAME_ID = 'sequencing';
const MAX_POINTS = 10;
const PENALTY = 2;

let levelIndex = 0;
let score = 0;
let correctlyPlaced = 0;
let currentStage = null;
let levelLocked = false;
let pendingTimer = null;

const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

 // "panels" are listed in the order they appear in the pool (not in story order).
 // "order" is the correct slot (0 = first).
 const gameData = [
     { phase: 1, phaseName: "Visual Support", storyTitle: "Growing a Flower", instruction: "Look at the pictures and drag them into the correct order (1 to 4).", panels: [ { order: 2, icon: "☀️", text: "Sun shines" }, { order: 0, icon: "🌱", text: "Plant seed" }, { order: 3, icon: "🌻", text: "Flower blooms" }, { order: 1, icon: "💧", text: "Water it" } ] },
     { phase: 1, phaseName: "Visual Support", storyTitle: "Baking a Cake", instruction: "Look at the pictures and drag them into the correct order (1 to 4).", panels: [ { order: 3, icon: "🍴", text: "Eat a slice" }, { order: 1, icon: "🔥", text: "Bake in oven" }, { order: 0, icon: "🥣", text: "Mix batter" }, { order: 2, icon: "🍰", text: "Add frosting" } ] },
     { phase: 1, phaseName: "Visual Support", storyTitle: "Building a Snowman", instruction: "Look at the pictures and drag them into the correct order (1 to 4).", panels: [ { order: 2, icon: "🧣", text: "Put on scarf" }, { order: 0, icon: "❄️", text: "Roll snow" }, { order: 3, icon: "☃️", text: "Finished!" }, { order: 1, icon: "🥕", text: "Add nose" } ] },
     { phase: 1, phaseName: "Visual Support", storyTitle: "Brushing Teeth", instruction: "Look at the pictures and drag them into the correct order (1 to 4).", panels: [ { order: 1, icon: "👄", text: "Brush teeth" }, { order: 3, icon: "😁", text: "Bright smile" }, { order: 0, icon: "🪥", text: "Put paste on brush" }, { order: 2, icon: "🚰", text: "Rinse mouth" } ] },
     { phase: 1, phaseName: "Visual Support", storyTitle: "Catching a Bus", instruction: "Look at the pictures and drag them into the correct order (1 to 4).", panels: [ { order: 3, icon: "🎫", text: "Show ticket" }, { order: 2, icon: "🚌", text: "Bus arrives" }, { order: 0, icon: "🎒", text: "Pack backpack" }, { order: 1, icon: "🚶", text: "Walk to stop" } ] },
     { phase: 2, phaseName: "Transition Words", storyTitle: "Going to school", instruction: "Read the sentences. Look for clue words like First, Next, Then, Last!", panels: [ { order: 2, text: "Then, eat your breakfast." }, { order: 0, text: "First, wake up from bed." }, { order: 3, text: "Last, go to school." }, { order: 1, text: "Next, wash your face." } ] },
     { phase: 2, phaseName: "Transition Words", storyTitle: "Making a sandwich", instruction: "Read the sentences. Look for clue words like First, Next, Then, Last!", panels: [ { order: 1, text: "Next, put cheese on the bread." }, { order: 3, text: "Last, eat the sandwich." }, { order: 0, text: "First, get two pieces of bread." }, { order: 2, text: "Then, put the pieces together." } ] },
     { phase: 2, phaseName: "Transition Words", storyTitle: "Washing hands", instruction: "Read the sentences. Look for clue words like First, Next, Then, Last!", panels: [ { order: 3, text: "Last, dry your hands with a towel." }, { order: 1, text: "Next, use some soap." }, { order: 2, text: "Then, rub your hands well." }, { order: 0, text: "First, turn on the water." } ] },
     { phase: 2, phaseName: "Transition Words", storyTitle: "Doing Homework", instruction: "Read the sentences. Look for clue words like First, Next, Then, Last!", panels: [ { order: 2, text: "Then, solve the exercises." }, { order: 3, text: "Last, close your book." }, { order: 0, text: "First, open your book." }, { order: 1, text: "Next, read the lesson." } ] },
     { phase: 2, phaseName: "Transition Words", storyTitle: "Getting Ready for Bed", instruction: "Read the sentences. Look for clue words like First, Next, Then, Last!", panels: [ { order: 1, text: "Next, brush your teeth." }, { order: 0, text: "First, put on your pajamas." }, { order: 3, text: "Last, turn off the light." }, { order: 2, text: "Then, read a short story." } ] },
     { phase: 3, phaseName: "Reading Comprehension", storyTitle: "A rainy day", instruction: "Read carefully! There are no clue words. What happens first, and what happens next?", panels: [ { order: 2, text: "The boy opens his umbrella." }, { order: 0, text: "Dark clouds fill the sky." }, { order: 3, text: "He walks safely in the rain." }, { order: 1, text: "It starts to rain hard." } ] },
     { phase: 3, phaseName: "Reading Comprehension", storyTitle: "Baking a cake", instruction: "Read carefully! There are no clue words. What happens first, and what happens next?", panels: [ { order: 3, text: "Take out the baked cake." }, { order: 0, text: "Mix flour, eggs, and milk." }, { order: 2, text: "Put the pan in the hot oven." }, { order: 1, text: "Pour the mix into a pan." } ] },
     { phase: 3, phaseName: "Reading Comprehension", storyTitle: "A lost puppy", instruction: "Read carefully! There are no clue words. What happens first, and what happens next?", panels: [ { order: 1, text: "I looked under the porch." }, { order: 3, text: "I gave it food and water." }, { order: 0, text: "I heard a small whimper." }, { order: 2, text: "I found a scared puppy." } ] },
     { phase: 3, phaseName: "Reading Comprehension", storyTitle: "Riding a bicycle", instruction: "Read carefully! There are no clue words. What happens first, and what happens next?", panels: [ { order: 2, text: "Pedal forward on the path." }, { order: 1, text: "Get on the bicycle seat." }, { order: 3, text: "Stop at the red light." }, { order: 0, text: "Put on a safe helmet." } ] },
     { phase: 3, phaseName: "Reading Comprehension", storyTitle: "Making a cup of tea", instruction: "Read carefully! There are no clue words. What happens first, and what happens next?", panels: [ { order: 0, text: "Boil water in a kettle." }, { order: 2, text: "Pour the hot water." }, { order: 1, text: "Put a tea bag in a cup." }, { order: 3, text: "Add sugar and stir well." } ] }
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

 function formatText(text) {
     const transitionWords = ["First", "Next", "Then", "Last"];
     for (let word of transitionWords) {
         if (text.startsWith(word + ",")) {
             return `<span class="transition-word">${word},</span>${text.substring(word.length + 1)}`;
         }
     }
     return text;
 }

 function renderLevel(stage) {
     const data = gameData[levelIndex];
     if (!data) return;
     tracker()?.setCurrentRound(levelIndex + 1);
     correctlyPlaced = 0;
     levelLocked = completed[levelIndex];
     const n = data.panels.length;
     const badgeColor = data.phase === 1 ? "#48BB78" : (data.phase === 2 ? "#4299E1" : "#ED8936");

     stage.innerHTML = `
         <style>
             .story-container { display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 20px; font-family: 'Segoe UI', 'Comic Sans MS', 'OpenDyslexic', system-ui, sans-serif; max-width: 800px; margin: 0 auto; }
             .game-header { display: flex; justify-content: space-between; width: 100%; font-weight: bold; color: #2D3748; background: #EDF2F7; padding: 12px 20px; border-radius: 12px; align-items: center; }
             .level-badge { background: ${badgeColor}; color: white; padding: 6px 14px; border-radius: 20px; font-size: 0.9rem; letter-spacing: 0.05em; }
             .story-title { font-size: 1.8rem; color: #2D3748; margin: 5px 0; text-align: center; }
             .drop-zones { display: flex; gap: 15px; margin-top: 10px; flex-wrap: wrap; justify-content: center; }
             .slot { width: 160px; min-height: 150px; border: 3px dashed #CBD5E0; border-radius: 15px; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 35px; background: #F7FAFC; position: relative; transition: all 0.3s ease; }
             .slot.drag-over { background: #EBF8FF; border-color: #4299E1; transform: scale(1.02); }
             .slot-number { position: absolute; top: 8px; left: 12px; font-size: 1.1rem; color: #A0AEC0; font-weight: 800; }
             .panel-pool { display: flex; gap: 15px; margin-top: 30px; padding: 25px; background: #EDF2F7; border-radius: 20px; min-height: 170px; width: 100%; justify-content: center; flex-wrap: wrap; box-sizing: border-box; }
             .panel { width: 150px; min-height: 130px; background: white; border: 2px solid #E2E8F0; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 12px; cursor: grab; box-shadow: 0 4px 6px rgba(0,0,0,0.05); touch-action: none; text-align: center; font-size: 1.05rem; line-height: 1.5; letter-spacing: 0.03em; color: #2D3748; word-wrap: break-word; }
             .panel:active { cursor: grabbing; }
             .panel-icon { font-size: 3rem; margin-bottom: 8px; }
             .panel.correct { border-color: #48BB78; background: #F0FFF4; cursor: default; box-shadow: 0 0 0 3px rgba(72, 187, 120, 0.3); }
             .transition-word { color: #2B6CB0; font-weight: 800; text-decoration: underline; text-decoration-color: #90CDF4; text-underline-offset: 4px; }
             .listen-btn { background: #4299E1; color: white; border: none; border-radius: 20px; padding: 6px 14px; font-weight: bold; cursor: pointer; font-size: 0.95rem; }
             .listen-btn:active { transform: scale(0.96); }
         </style>
         <div class="story-container">
             <div class="game-header">
                 <span class="level-badge">${data.phaseName} (Round ${levelIndex + 1}/${gameData.length})</span>
                 <button id="listen-btn" class="listen-btn">🔊 Listen</button>
                 <span style="font-weight: 800; color: #2B6CB0;">Score: <b id="score-val">${score}</b></span>
             </div>
             <h2 class="story-title">${data.storyTitle}</h2>
             <div class="drop-zones">
                 ${Array.from({ length: n }, (_, i) => `<div class="slot" id="slot-${i}" data-order="${i}"><span class="slot-number">${i + 1}</span></div>`).join('')}
             </div>
             <div class="panel-pool" id="panel-pool"></div>
         </div>
     `;

     document.getElementById('listen-btn').onclick = () => speak(data.instruction);

     const pool = document.getElementById('panel-pool');
     data.panels.forEach((pData) => {
         const panel = document.createElement('div');
         panel.className = 'panel';
         panel.dataset.order = pData.order;
         panel.title = pData.text;
         panel.innerHTML = pData.icon
             ? `<div class="panel-icon">${pData.icon}</div><div class="panel-text">${pData.text}</div>`
             : `<div class="panel-text">${formatText(pData.text)}</div>`;
         if (levelLocked) {
             // Round already finished: show the panel in its slot
             panel.classList.add('correct');
             panel.dataset.done = '1';
         }
         pool.appendChild(panel);
         makeDraggable(panel, (x, y, el) => onPanelDrop(x, y, el, pData, n));
     });

     speak(data.instruction);
 }

 function onPanelDrop(x, y, el, pData, n) {
     let hit = -1;
     for (let i = 0; i < n; i++) {
         if (inside(document.getElementById(`slot-${i}`), x, y)) { hit = i; break; }
     }
     if (hit === -1) { el.resetPosition(); return; }        // dropped outside: not a mistake
     if (pData.order === hit) snapToSlot(el, hit, x, y, n);
     else handleWrongOrder(el);
 }

 function snapToSlot(panel, slotIndex, x, y, n) {
     panel.resetPosition();
     panel.dataset.done = '1';
     panel.classList.add('correct');
     const slot = document.getElementById(`slot-${slotIndex}`);
     slot.innerHTML = '';
     slot.appendChild(panel);
     correctlyPlaced++;
     sfx('correct');
     vfx(x, y);
     if (correctlyPlaced === n) completeLevel();
 }

 function handleWrongOrder(panel) {
     mistakes[levelIndex]++;
     tracker()?.mistake(levelIndex + 1);
     sfx('wrong');
     panel.style.borderColor = "#F56565";
     panel.style.background = "#FFF5F5";
     panel.animate(
         [{ translate: '0px 0px' }, { translate: '-8px 0px' }, { translate: '8px 0px' }, { translate: '-4px 0px' }, { translate: '0px 0px' }],
         { duration: 350 }
     );
     setTimeout(() => {
         panel.resetPosition();
         panel.style.borderColor = "";
         panel.style.background = "";
     }, 350);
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
             window.GameHub.showComplete("Master Storyteller!", `You've sequenced all ${gameData.length} stories! Final Score: ${score}`);
         } else {
             alert(`Master Storyteller! You've sequenced all ${gameData.length} stories! Final Score: ${score}`);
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
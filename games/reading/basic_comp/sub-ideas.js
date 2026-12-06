/**
Game: Tree & Branches (General Idea vs. Sub-details)
Filename: sub-ideas.js
Logic: Drag specific details (leaves/cards) to the correct main idea (tree trunk).
Dyslexia Focus: Organizational processing, hierarchical classification, and reading comprehension.

Scoring: 10 points per round, minus 2 per mistake (never below 0).
Mistake: dropping an item on a trunk it does not belong to.
Dropping outside any trunk is not a mistake (the item goes back).
*/
(function() {
const GAME_ID = 'sub-ideas';
const MAX_POINTS = 10;
const PENALTY = 2;

let levelIndex = 0;
let score = 0;
let itemsPlaced = 0;
let currentStage = null;
let levelLocked = false;
let pendingTimer = null;

const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

const gameData = [
 { type: "visual", trunks: [ { id: "ocean", label: "Ocean", icon: "🌊", color: "#BEE3F8" }, { id: "desert", label: "Desert", icon: "🏜️", color: "#FEEBC8" } ], items: [ { id: "l1", content: "🦈", belongsTo: "ocean" }, { id: "l2", content: "🌵", belongsTo: "desert" }, { id: "l3", content: "🐋", belongsTo: "ocean" }, { id: "l4", content: "🐪", belongsTo: "desert" }, { id: "l5", content: "🪸", belongsTo: "ocean" }, { id: "l6", content: "⏳", belongsTo: "desert" } ], instruction: "Sort the pictures to the right environment." },
 { type: "visual", trunks: [ { id: "sky", label: "Sky", icon: "☁️", color: "#E0F2FE" }, { id: "garden", label: "Garden", icon: "🏡", color: "#DCFCE7" } ], items: [ { id: "l1", content: "☁️", belongsTo: "sky" }, { id: "l2", content: "🌻", belongsTo: "garden" }, { id: "l3", content: "☀️", belongsTo: "sky" }, { id: "l4", content: "🪴", belongsTo: "garden" }, { id: "l5", content: "🐦", belongsTo: "sky" }, { id: "l6", content: "🪱", belongsTo: "garden" } ], instruction: "Where do these things belong?" },
 { type: "text", trunks: [ { id: "bird", label: "A Bird", icon: "🐦", color: "#FEFCBF" }, { id: "fish", label: "A Fish", icon: "🐟", color: "#BEE3F8" } ], items: [ { id: "l1", content: "has wings", belongsTo: "bird" }, { id: "l2", content: "swims in water", belongsTo: "fish" }, { id: "l3", content: "flies in the sky", belongsTo: "bird" }, { id: "l4", content: "has gills", belongsTo: "fish" } ], instruction: "Read the clues and sort them to the correct animal." },
 { type: "text", trunks: [ { id: "dog", label: "A Dog", icon: "🐶", color: "#EDF2F7" }, { id: "lion", label: "A Lion", icon: "🦁", color: "#FEEBC8" } ], items: [ { id: "l1", content: "lives in a house", belongsTo: "dog" }, { id: "l2", content: "lives in the jungle", belongsTo: "lion" }, { id: "l3", content: "plays with kids", belongsTo: "dog" }, { id: "l4", content: "hunts for meat", belongsTo: "lion" } ], instruction: "Pets vs. Wild: Where do these facts belong?" },
 { type: "text", trunks: [ { id: "day", label: "Day time", icon: "☀️", color: "#FEFCBF" }, { id: "night", label: "Night time", icon: "🌙", color: "#E9D8FD" } ], items: [ { id: "l1", content: "see the sun", belongsTo: "day" }, { id: "l2", content: "see the moon", belongsTo: "night" }, { id: "l3", content: "go to school", belongsTo: "day" }, { id: "l4", content: "go to sleep", belongsTo: "night" } ], instruction: "Day vs. Night: Sort the activities and sights." },
 { type: "text", trunks: [ { id: "summer", label: "Summer", icon: "🏖️", color: "#C6F6D5" }, { id: "winter", label: "Winter", icon: "⛄", color: "#E2E8F0" } ], items: [ { id: "l1", content: "it is very hot", belongsTo: "summer" }, { id: "l2", content: "it is very cold", belongsTo: "winter" }, { id: "l3", content: "go to the beach", belongsTo: "summer" }, { id: "l4", content: "wear a heavy coat", belongsTo: "winter" } ], instruction: "Summer vs. Winter: Sort the weather and activities." },
 { type: "text", trunks: [ { id: "healthy", label: "Healthy Food", icon: "🍎", color: "#FC8181" }, { id: "junk", label: "Junk Food", icon: "🍔", color: "#FBD38D" } ], items: [ { id: "l1", content: "gives you good energy", belongsTo: "healthy" }, { id: "l2", content: "has lots of vitamins", belongsTo: "healthy" }, { id: "l3", content: "has too much sugar", belongsTo: "junk" }, { id: "l4", content: "bad for your teeth", belongsTo: "junk" } ], instruction: "Sort the food facts." },
 { type: "text", trunks: [ { id: "car", label: "A Car", icon: "🚗", color: "#FEB2B2" }, { id: "plane", label: "A Plane", icon: "✈️", color: "#90CDF4" } ], items: [ { id: "l1", content: "drives on roads", belongsTo: "car" }, { id: "l2", content: "flies in the clouds", belongsTo: "plane" }, { id: "l3", content: "has four tires", belongsTo: "car" }, { id: "l4", content: "needs a pilot", belongsTo: "plane" } ], instruction: "Vehicles: How do they move?" },
 { type: "text", trunks: [ { id: "teacher", label: "Teacher", icon: "👩‍🏫", color: "#FBB6CE" }, { id: "doctor", label: "Doctor", icon: "👨‍⚕️", color: "#9AE6B4" } ], items: [ { id: "l1", content: "works in a school", belongsTo: "teacher" }, { id: "l2", content: "helps sick people", belongsTo: "doctor" }, { id: "l3", content: "uses a whiteboard", belongsTo: "teacher" }, { id: "l4", content: "gives medicine", belongsTo: "doctor" } ], instruction: "Jobs: Who does what?" },
 { type: "text", trunks: [ { id: "kitchen", label: "Kitchen", icon: "🍳", color: "#FEEBC8" }, { id: "bedroom", label: "Bedroom", icon: "🛏️", color: "#E9D8FD" } ], items: [ { id: "l1", content: "cook food here", belongsTo: "kitchen" }, { id: "l2", content: "sleep in a bed", belongsTo: "bedroom" }, { id: "l3", content: "keep milk in the fridge", belongsTo: "kitchen" }, { id: "l4", content: "put clothes in a closet", belongsTo: "bedroom" } ], instruction: "Rooms: What happens in each room?" },
 { type: "text", trunks: [ { id: "head", label: "On your head", icon: "🧢", color: "#90CDF4" }, { id: "feet", label: "On your feet", icon: "👟", color: "#EDF2F7" } ], items: [ { id: "l1", content: "wear it in the sun", belongsTo: "head" }, { id: "l2", content: "wear them with socks", belongsTo: "feet" }, { id: "l3", content: "protects your hair", belongsTo: "head" }, { id: "l4", content: "keeps your toes warm", belongsTo: "feet" } ], instruction: "Clothes: Where do you wear them?" },
 { type: "text", trunks: [ { id: "phone", label: "Phone", icon: "📱", color: "#CBD5E0" }, { id: "tv", label: "TV", icon: "📺", color: "#E2E8F0" } ], items: [ { id: "l1", content: "fits in your pocket", belongsTo: "phone" }, { id: "l2", content: "big screen on the wall", belongsTo: "tv" }, { id: "l3", content: "used to make calls", belongsTo: "phone" }, { id: "l4", content: "watch movies with family", belongsTo: "tv" } ], instruction: "Technology: TV or Phone?" },
 { type: "text", trunks: [ { id: "living", label: "Living", icon: "🌳", color: "#C6F6D5" }, { id: "nonliving", label: "Non-Living", icon: "🪨", color: "#A0AEC0" } ], items: [ { id: "l1", content: "needs water to grow", belongsTo: "living" }, { id: "l2", content: "stays the same size", belongsTo: "nonliving" }, { id: "l3", content: "breathes air", belongsTo: "living" }, { id: "l4", content: "does not eat", belongsTo: "nonliving" } ], instruction: "Science: Living vs. Non-Living things." },
 { type: "text", trunks: [ { id: "farm", label: "Farm Animals", icon: "🐄", color: "#FEFCBF" }, { id: "forest", label: "Forest Animals", icon: "🐻", color: "#C6F6D5" } ], items: [ { id: "l1", content: "gives us milk", belongsTo: "farm" }, { id: "l2", content: "sleeps in a cave", belongsTo: "forest" }, { id: "l3", content: "lives in a barn", belongsTo: "farm" }, { id: "l4", content: "eats wild berries", belongsTo: "forest" } ], instruction: "Habitats: Farm or Forest?" },
 { type: "text", trunks: [ { id: "happy", label: "Happy", icon: "😄", color: "#FAF089" }, { id: "sad", label: "Sad", icon: "😢", color: "#90CDF4" } ], items: [ { id: "l1", content: "you smile and laugh", belongsTo: "happy" }, { id: "l2", content: "you drop tears", belongsTo: "sad" }, { id: "l3", content: "you feel very good", belongsTo: "happy" }, { id: "l4", content: "you need a warm hug", belongsTo: "sad" } ], instruction: "Emotions: How do you feel?" }
];

// mistakes[level] = wrong-trunk drops in that round. Hidden from the UI, read by the tracker.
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

// Pointer-based drag. Moves the element with the CSS `translate` property only,
// so the layout never reflows while dragging. Works with mouse, touch and pen.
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
     itemsPlaced = 0;
     levelLocked = completed[levelIndex];

     stage.innerHTML = `
         <style>
             .tree-game-container { display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 20px; font-family: 'Segoe UI', system-ui, sans-serif; max-width: 800px; margin: 0 auto; user-select: none; }
             .header { display: flex; justify-content: space-between; align-items: center; width: 100%; font-weight: bold; color: #4A5568; font-size: 1.1rem; }
             .trunks-area { display: flex; gap: 40px; margin-top: 20px; width: 100%; justify-content: center; }
             .trunk { width: 200px; height: 220px; border: 3px dashed #CBD5E0; border-radius: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative; transition: all 0.3s; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
             .trunk-icon { font-size: 4rem; margin-bottom: 15px; }
             .items-area { display: flex; flex-wrap: wrap; gap: 20px; justify-content: center; padding: 25px; background: #F7FAFC; border: 2px solid #EDF2F7; border-radius: 20px; min-height: 120px; width: 100%; max-width: 700px; }
             .item-icon { width: 80px; height: 80px; background: #F0FFF4; border: 2px solid #C6F6D5; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; cursor: grab; box-shadow: 0 4px 6px rgba(0,0,0,0.05); touch-action: none; position: relative; }
             .item-icon .item-content { transform: rotate(45deg); font-size: 2.5rem; display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; }
             .item-text { padding: 15px 25px; background: white; border: 2px solid #E2E8F0; border-radius: 20px 20px 20px 5px; font-size: 1.1rem; font-weight: bold; color: #2D3748 !important; cursor: grab; box-shadow: 0 4px 6px rgba(0,0,0,0.05); touch-action: none; text-align: center; position: relative; }
             .draggable-item:active { cursor: grabbing; }
             .draggable-item.placed { display: none !important; }
             .draggable-item.wrong { animation: shakeAndReturn 0.5s ease; }
             @keyframes shakeAndReturn {
                 0%, 100% { transform: rotate(0deg); }
                 25% { transform: translateX(-10px) rotate(-6deg); }
                 75% { transform: translateX(10px) rotate(6deg); }
             }
             .listen-btn { background: #4299E1; color: white; border: none; border-radius: 20px; padding: 6px 14px; font-weight: bold; cursor: pointer; font-size: 0.95rem; }
             .listen-btn:active { transform: scale(0.96); }
         </style>
         <div class="tree-game-container">
             <div class="header">
                 <span title="${data.instruction}">Round: ${levelIndex + 1} / ${gameData.length}</span>
                 <button id="listen-btn" class="listen-btn">🔊 Listen</button>
                 <span>Score: <b id="score-val">${score}</b></span>
             </div>
             <div class="trunks-area" id="trunks-area">
                 ${data.trunks.map(t => `<div class="trunk gemoji" id="trunk-${t.id}" data-id="${t.id}" style="background-color: ${t.color}"><div class="trunk-icon gemoji">${t.icon}</div></div>`).join('')}
             </div>
             <div class="items-area" id="items-area"></div>
         </div>
     `;

     document.getElementById('listen-btn').onclick = () => speak(data.instruction);

     const itemsArea = document.getElementById('items-area');
     data.items.forEach((itemData) => {
         const itemEl = document.createElement('div');
         itemEl.className = `draggable-item ${data.type === 'visual' ? 'item-icon' : 'item-text'}`;
         itemEl.id = itemData.id;
         if (data.type === 'visual') {
             itemEl.innerHTML = `<div class="item-content gemoji">${itemData.content}</div>`;
         } else {
             itemEl.innerText = itemData.content;
         }
         itemsArea.appendChild(itemEl);
         makeDraggable(itemEl, (x, y, el) => onItemDrop(x, y, el, itemData, data));
     });

     speak(data.instruction);
 }

 function onItemDrop(x, y, el, itemData, data) {
     const hit = data.trunks.find(t => inside(document.getElementById(`trunk-${t.id}`), x, y));
     if (!hit) { el.resetPosition(); return; }                 // dropped outside: not a mistake
     const trunkEl = document.getElementById(`trunk-${hit.id}`);
     if (itemData.belongsTo === hit.id) handleMatch(el, trunkEl, x, y, data);
     else handleMismatch(el);
 }

 function handleMatch(itemEl, trunkEl, x, y, data) {
     itemEl.resetPosition();
     itemEl.dataset.done = '1';
     itemEl.classList.add('placed');
     itemsPlaced++;
     sfx('correct');
     vfx(x, y);

     trunkEl.style.transform = "scale(1.05)";
     trunkEl.style.borderColor = "#48BB78";
     setTimeout(() => {
         trunkEl.style.transform = "scale(1)";
         trunkEl.style.borderColor = "#CBD5E0";
     }, 200);

     if (itemsPlaced === data.items.length) completeLevel();
 }

 function handleMismatch(itemEl) {
     mistakes[levelIndex]++;
     tracker()?.mistake(levelIndex + 1);
     sfx('wrong');
     itemEl.classList.add('wrong');
     itemEl.style.borderColor = "#F56565";
     itemEl.style.background = "#FFF5F5";
     setTimeout(() => {
         itemEl.resetPosition();
         itemEl.classList.remove('wrong');
         itemEl.style.borderColor = "";
         itemEl.style.background = "";
     }, 500);
 }

 function completeLevel() {
     levelLocked = true;
     completed[levelIndex] = true;
     score += levelPoints();
     updateScoreUI();
     reportStats(false);
     pendingTimer = setTimeout(nextRound, 1000);
 }

 function nextRound() {
     clearTimeout(pendingTimer);
     const isLast = levelIndex >= gameData.length - 1;
     if (isLast) tracker()?.finish(); else tracker()?.flush();
     levelIndex++;
     if (levelIndex >= gameData.length) {
         reportStats(true);
         if (window.GameHub?.showComplete) {
             window.GameHub.showComplete("Master Organizer!", `You've correctly categorized all details. Final Score: ${score}`);
         } else {
             alert(`Master Organizer! You've correctly categorized all details. Final Score: ${score}`);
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
/**
Game: The Umbrella (Identifying the Main Idea)
Filename: main-idea.js
Logic: Select the 'main idea' image or word that covers the supporting details/clues.
Dyslexia Focus: Synthesizing information, identifying hierarchy, and reducing reading load via TTS.

Scoring: 10 points per round, minus 2 per mistake (never below 0).
Mistake: tapping an option that is not the main idea.
*/
(function() {
const GAME_ID = 'main-idea';
const MAX_POINTS = 10;
const PENALTY = 2;

let levelIndex = 0;
let score = 0;
let currentStage = null;
let levelLocked = false;
let pendingTimer = null;

const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

 const gameData = [
     { type: "visual", details: ["🍎", "🍌", "🍇"], options: [ { icon: "🍎", label: "Just an Apple", isMain: false }, { icon: "🧺", label: "Fruit", isMain: true }, { icon: "🥦", label: "Vegetables", isMain: false } ], instruction: "Look at the Apple, Banana, and Grapes. Which 'Umbrella' covers them all?" },
     { type: "visual", details: ["🐶", "🐱", "🐹"], options: [ { icon: "🐾", label: "Pets", isMain: true }, { icon: "🦁", label: "Wild Animals", isMain: false }, { icon: "🦴", label: "Dog Toys", isMain: false } ], instruction: "Which category fits these three animals?" },
     { type: "visual", details: ["🚗", "🚲", "✈️"], options: [ { icon: "🛠️", label: "Tools", isMain: false }, { icon: "⛽", label: "Gas", isMain: false }, { icon: "🚦", label: "Transportation", isMain: true } ], instruction: "Car, Bike, Plane... What is the big idea?" },
     { type: "text", clues: [ "It has four legs.", "It eats grass.", "It gives us milk." ], options: [ { icon: "🐄", label: "A cow", isMain: true }, { icon: "🐦", label: "A bird", isMain: false }, { icon: "🐍", label: "A snake", isMain: false } ], instruction: "Read the clues or listen to them. What is the umbrella idea?" },
     { type: "text", clues: [ "You see desks.", "You read books.", "You listen to a teacher." ], options: [ { icon: "🏫", label: "A school", isMain: true }, { icon: "🏞️", label: "A park", isMain: false }, { icon: "🛏️", label: "A bedroom", isMain: false } ], instruction: "Where are you?" },
     { type: "text", clues: [ "The sun is very hot.", "You go to the beach.", "You eat ice cream." ], options: [ { icon: "☀️", label: "Summer", isMain: true }, { icon: "⛄", label: "Winter", isMain: false }, { icon: "🌙", label: "Night", isMain: false } ], instruction: "What time of year is it?" },
     { type: "text", clues: [ "It has many pages.", "It has pictures.", "You read it before bed." ], options: [ { icon: "📖", label: "A book", isMain: true }, { icon: "📺", label: "A TV", isMain: false }, { icon: "🪑", label: "A chair", isMain: false } ], instruction: "What object is this?" },
     { type: "text", clues: [ "He wears a white coat.", "He works in a hospital.", "He helps sick people." ], options: [ { icon: "👨‍⚕️", label: "A doctor", isMain: true }, { icon: "🧑‍🌾", label: "A farmer", isMain: false }, { icon: "👨‍✈️", label: "A pilot", isMain: false } ], instruction: "Who is this person?" }
 ];

// mistakes[level] = wrong option taps in that round. Hidden from the UI, read by the tracker.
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

// Used by the clue "listen" buttons
window.speakText = function(text) { speak(text); };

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
     levelLocked = completed[levelIndex];

     let detailsContent = '';
     if (data.type === "visual") {
         detailsContent = `<div class="details-row">${data.details.map(d => `<div class="detail-item">${d}</div>`).join('')}</div>`;
     } else if (data.type === "text") {
         detailsContent = `<div class="clues-container">${data.clues.map((clue, index) => `<div class="clue-box"><span class="clue-number">${index + 1}.</span><span class="clue-text">${clue}</span><button class="tts-button" onclick="window.speakText('${clue.replace(/'/g, "\\'")}')" aria-label="Listen to clue">🔊</button></div>`).join('')}</div>`;
     }

     stage.innerHTML = `
         <style>
             .umbrella-container { display: flex; flex-direction: column; align-items: center; gap: 35px; padding: 30px 20px; font-family: 'Segoe UI', system-ui, sans-serif; }
             .header-stats { display: flex; justify-content: space-between; align-items: center; width: 100%; max-width: 500px; font-weight: bold; color: #4A5568; margin-bottom: 10px; }
             .details-row { display: flex; gap: 20px; background: #F7FAFC; padding: 25px; border-radius: 20px; border: 2px solid #EDF2F7; margin: 15px 0; }
             .detail-item { font-size: 4rem; background: white; width: 100px; height: 100px; display: flex; align-items: center; justify-content: center; border-radius: 15px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
             .clues-container { display: flex; flex-direction: column; gap: 15px; width: 100%; max-width: 500px; margin: 15px 0; }
             .clue-box { display: flex; align-items: center; background: #F7FAFC; padding: 15px 20px; border-radius: 12px; border: 2px solid #E2E8F0; box-shadow: 0 2px 4px rgba(0,0,0,0.02); }
             .clue-number { font-weight: bold; color: #4A5568; margin-right: 15px; font-size: 1.2rem; }
             .clue-text { flex-grow: 1; font-size: 1.1rem; color: #2D3748; font-weight: 500; }
             .tts-button { background: #EDF2F7; border: none; border-radius: 50%; width: 45px; height: 45px; font-size: 1.2rem; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
             .tts-button:hover { background: #E2E8F0; transform: scale(1.05); }
             .tts-button:active { transform: scale(0.95); }
             .options-container { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; margin-top: 15px; }
             .option-card { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 20px 15px; background: white; border: 3px solid #E2E8F0; border-radius: 20px; cursor: pointer; transition: all 0.2s; width: 130px; }
             .option-card:hover { transform: translateY(-5px); border-color: #4299E1; box-shadow: 0 10px 15px rgba(0,0,0,0.1); }
             .option-card.correct { background: #C6F6D5; border-color: #48BB78; }
             .option-card.wrong { background: #FED7D7; border-color: #F56565; }
             .option-icon { font-size: 3rem; }
             .option-label { font-weight: bold; color: #4A5568; font-size: 0.95rem; text-align: center; }
             .listen-btn { background: #4299E1; color: white; border: none; border-radius: 20px; padding: 6px 14px; font-weight: bold; cursor: pointer; font-size: 0.95rem; }
             .listen-btn:active { transform: scale(0.96); }
         </style>
         <div class="umbrella-container">
             <div class="header-stats">
                 <span title="${data.instruction}">Round: ${levelIndex + 1} / ${gameData.length}</span>
                 <button id="listen-btn" class="listen-btn">🔊 Listen</button>
                 <span>Score: <b id="score-val">${score}</b></span>
             </div>
             ${detailsContent}
             <div class="options-container" id="options"></div>
         </div>
     `;

     document.getElementById('listen-btn').onclick = () => speak(data.instruction);

     const optionsDiv = document.getElementById('options');
     data.options.forEach(opt => {
         const card = document.createElement('div');
         card.className = 'option-card';
         card.innerHTML = `<div class="option-icon">${opt.icon}</div><div class="option-label">${opt.label}</div>`;
         card.onclick = (e) => {
             if (levelLocked) return;
             if (opt.isMain) {
                 levelLocked = true;
                 completed[levelIndex] = true;
                 card.classList.add('correct');
                 score += levelPoints();
                 updateScoreUI();
                 reportStats(false);
                 sfx('correct');
                 vfx(e.clientX, e.clientY);
                 pendingTimer = setTimeout(nextRound, 1500);
             } else {
                 mistakes[levelIndex]++;
                 tracker()?.mistake(levelIndex + 1);
                 sfx('wrong');
                 card.classList.add('wrong');
                 setTimeout(() => card.classList.remove('wrong'), 500);
             }
         };
         optionsDiv.appendChild(card);
     });

     speak(data.instruction);
 }

 function nextRound() {
     clearTimeout(pendingTimer);
     const isLast = levelIndex >= gameData.length - 1;
     if (isLast) tracker()?.finish(); else tracker()?.flush();
     levelIndex++;
     if (levelIndex >= gameData.length) {
         reportStats(true);
         if (window.GameHub?.showComplete) {
             window.GameHub.showComplete("The Big Picture!", `Final Score: ${score}. You're a Main Idea Master!`);
         } else {
             alert(`The Big Picture! Final Score: ${score}. You're a Main Idea Master!`);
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
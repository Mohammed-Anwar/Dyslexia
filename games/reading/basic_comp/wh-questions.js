/**
Game: Text Hunter (Answering Wh-questions)
Filename: wh-questions.js
Logic: Read short sentences and tap the word that answers the question.
Dyslexia Focus: Scanning for specific information, focus, and reducing impulsivity.

Scoring: 10 points per round, minus 2 per mistake (never below 0).
Mistake: tapping a word that is not the answer.
*/
(function() {
const GAME_ID = 'wh-questions';
const MAX_POINTS = 10;
const PENALTY = 2;

let levelIndex = 0;
let score = 0;
let currentStage = null;
let levelLocked = false;
let pendingTimer = null;

const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

const gameData = [
     { sentences: "The cat sat on the mat.", question: "Where did the cat sit?", target: "mat", instruction: "Find the place (WHERE)." },
     { sentences: "Ben went to the big park.", question: "Who went to the park?", target: "Ben", instruction: "Find the person (WHO)." },
     { sentences: "Sarah ate a red apple.", question: "What color is the apple?", target: "red", instruction: "Find the color word." },
     { sentences: "The frog jumped into the pond.", question: "Where did the frog jump?", target: "pond", instruction: "Find the location (WHERE)." },
     { sentences: "The monkey is eating a banana.", question: "What is the monkey eating?", target: "banana", instruction: "Find the food (WHAT)." },
     { sentences: "The brown bear sleeps in the cave. It feels very tired.", question: "What color is the bear?", target: "brown", instruction: "Look for a color." },
     { sentences: "The brown bear sleeps in the cave. It feels very tired.", question: "How does the bear feel?", target: "tired", instruction: "Find the feeling word." },
     { sentences: "The brown bear sleeps in the cave. It feels very tired.", question: "Where does it sleep?", target: "cave", instruction: "Find the place (WHERE)." },
     { sentences: "Emma is reading a funny book in the library. She is laughing.", question: "Where is Emma?", target: "library", instruction: "Find the place (WHERE)." },
     { sentences: "Emma is reading a funny book in the library. She is laughing.", question: "What kind of book is it?", target: "funny", instruction: "Find the describing word." },
     { sentences: "Emma is reading a funny book in the library. She is laughing.", question: "Who is reading?", target: "Emma", instruction: "Find the name (WHO)." },
     { sentences: "Tom found a shiny coin. He put it in his pocket.", question: "What did Tom find?", target: "coin", instruction: "Find the object (WHAT)." },
     { sentences: "Tom found a shiny coin. He put it in his pocket.", question: "Where did he put it?", target: "pocket", instruction: "Find the place (WHERE)." },
     { sentences: "The fast car drives on the highway. The driver is careful.", question: "How is the driver?", target: "careful", instruction: "Find how he acts." },
     { sentences: "The fast car drives on the highway. The driver is careful.", question: "Where does the car drive?", target: "highway", instruction: "Find the place (WHERE)." },
     { sentences: "The dog is in the yard. The cat is on the mat.", question: "Where is the CAT?", target: "mat", instruction: "Read carefully! Find where the CAT is." },
     { sentences: "The red bag is on the desk. The blue bag is on the bed.", question: "Where is the BLUE bag?", target: "bed", instruction: "Find where the BLUE bag is." },
     { sentences: "The red bag is on the desk. The blue bag is on the bed.", question: "Which bag is on the DESK?", target: "red", instruction: "Focus! Find the color of the bag on the DESK." },
     { sentences: "Ali plays football. Omar plays tennis.", question: "Who plays tennis?", target: "Omar", instruction: "Focus! Find who plays TENNIS." },
     { sentences: "Mom is eating pizza in the kitchen. Dad is eating cake in the garden.", question: "What is Dad eating?", target: "cake", instruction: "Read carefully! Find what DAD is eating." }
];

// mistakes[level] = wrong taps in that round. Hidden from the UI, read by the tracker.
let mistakes = gameData.map(() => 0);
// completed[level] = true once answered correctly (prevents re-scoring when navigating back)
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
     const words = data.sentences.split(' ');
     levelLocked = completed[levelIndex];

     stage.innerHTML = `
         <style>
             .hunter-container { display: flex; flex-direction: column; align-items: center; gap: 25px; padding: 20px; font-family: 'Open Sans', system-ui, sans-serif; max-width: 600px; margin: 0 auto; }
             .question-box { background: #EBF8FF; border: 2px solid #4299E1; padding: 20px; border-radius: 15px; text-align: center; width: 100%; }
             .question-text { font-size: 1.5rem; font-weight: bold; color: #2B6CB0; margin-bottom: 10px; }
             .text-display { background: white; padding: 30px; border-radius: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); line-height: 2; font-size: 1.4rem; display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; border: 1px solid #E2E8F0; }
             .word-token { padding: 2px 6px; border-radius: 4px; cursor: pointer; transition: all 0.2s; color: #2D3748; user-select: none; }
             .word-token:hover { background: #EDF2F7; color: #2B6CB0; }
             .word-token.correct { background: #C6F6D5; color: #22543D; font-weight: bold; transform: scale(1.1); }
             .word-token.wrong { background: #FED7D7; color: #742A2A; text-decoration: line-through; }
             .status-bar { display: flex; justify-content: space-between; align-items: center; width: 100%; color: #718096; font-weight: bold; }
             .listen-btn { background: #4299E1; color: white; border: none; border-radius: 20px; padding: 6px 14px; font-weight: bold; cursor: pointer; font-size: 0.95rem; }
             .listen-btn:active { transform: scale(0.96); }
         </style>
         <div class="hunter-container">
             <div class="status-bar">
                 <span>Round: ${levelIndex + 1} / ${gameData.length}</span>
                 <button id="listen-btn" class="listen-btn">🔊 Listen</button>
                 <span>Score: <b id="score-val">${score}</b></span>
             </div>
             <div class="question-box">
                 <div class="question-text">${data.question}</div>
             </div>
             <div class="text-display" id="text-display"></div>
         </div>
     `;

     document.getElementById('listen-btn').onclick = () => speak(data.instruction);

     const display = document.getElementById('text-display');
     words.forEach((word) => {
         const span = document.createElement('span');
         span.className = 'word-token';
         span.innerText = word;
         const cleanWord = word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
         if (levelLocked && cleanWord.toLowerCase() === data.target.toLowerCase()) span.classList.add('correct');
         span.onclick = (e) => {
             if (levelLocked || span.classList.contains('correct')) return;
             if (cleanWord.toLowerCase() === data.target.toLowerCase()) {
                 levelLocked = true;
                 completed[levelIndex] = true;
                 span.classList.add('correct');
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
                 span.classList.add('wrong');
                 setTimeout(() => span.classList.remove('wrong'), 500);
             }
         };
         display.appendChild(span);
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
             window.GameHub.showComplete("Elite Hunter!", `You answered every question! Final Score: ${score}`);
         } else {
             alert(`Elite Hunter! You answered every question! Final Score: ${score}`);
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
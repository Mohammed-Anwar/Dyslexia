/**
 * Game: Portal Sort (Reality vs. Fantasy)
 * Filename: realityfantasy.js
 * Logic: Identify if a scenario is Real World (Door) or Fantasy (Magic Portal).
 * Dyslexia Focus: Separating literal and figurative concepts.
 *
 * Scoring: 10 points for a correct card on the first try, 5 points if the card needed mistakes, 0 if skipped.
 * Mistakes: a wrong portal (door / magic portal) chosen for a card. Stored per level in `mistakes` (never shown in the UI).
 */

(function() {
    let levelIndex = 0;
    let currentStage = null;
    let score = 0;
    let answered = false;        // true once the current card is solved (blocks double answers)
    let advanceTimer = null;

    const POINTS_FIRST_TRY = 10;
    const POINTS_AFTER_MISTAKE = 5;
    let trackingFinished = false;  // finish() and the completion popup run only once per session
    const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

    const gameData = [
        {
            scenario: "A dragon breathing fire to cook breakfast.",
            isReality: false,
            icon: "🐉",
            hint: "Have you ever seen a real dragon at the zoo?",
            explanation: "That's Fantasy! Dragons are magical creatures from stories.",
            instruction: "Read the card about the dragon. Is it real world or magic portal?"
        },
        {
            scenario: "A dog barking at the mail carrier.",
            isReality: true,
            icon: "🐕",
            hint: "Does this happen in our world?",
            explanation: "That's Reality! Dogs bark at things in real life.",
            instruction: "Read the card about the dog. Is it real world or magic portal?"
        },
        {
            scenario: "A car flying through the clouds like a bird.",
            isReality: false,
            icon: "🚗",
            hint: "Do cars have wings and feathers?",
            explanation: "That's Fantasy! Cars drive on roads in the real world.",
            instruction: "Read the card about the car. Is it real world or magic portal?"
        },
        {
            scenario: "An apple falling from a tree to the ground.",
            isReality: true,
            icon: "🍎",
            hint: "Is this how nature works?",
            explanation: "That's Reality! Gravity makes things fall down.",
            instruction: "Read the card about the apple. Is it real world or magic portal?"
        },
        {
            scenario: "A talking cat that wears a hat and monocle.",
            isReality: false,
            icon: "🐈",
            hint: "Can cats speak human languages?",
            explanation: "That's Fantasy! Animals only talk in cartoons and books.",
            instruction: "Read the card about the talking cat. Is it real world or magic portal?"
        },
        {
            scenario: "Rain falling from the sky on a cloudy day.",
            isReality: true,
            icon: "🌧️",
            hint: "Does this happen outside your window?",
            explanation: "That's Reality! Rain is a part of our natural weather.",
            instruction: "Read the card about the rain. Is it real world or magic portal?"
        },
        {
            scenario: "A boy finding a golden lamp with a genie inside.",
            isReality: false,
            icon: "🧞",
            hint: "Are genies real or made up?",
            explanation: "That's Fantasy! Genies are part of fairy tales.",
            instruction: "Read the card about the golden lamp. Is it real world or magic portal?"
        }
    ];

    // Mistakes per level: index = level, value = wrong portals on that level (not shown in the UI)
    let mistakes = new Array(gameData.length).fill(0);

    function resetGame() {
        clearTimeout(advanceTimer);
        advanceTimer = null;
        levelIndex = 0;
        score = 0;
        answered = false;
        mistakes = new Array(gameData.length).fill(0);
        trackingFinished = false;
    }

    function speakInstruction() {
        if (window.GameHub && gameData[levelIndex]) {
            window.GameHub.speak(gameData[levelIndex].instruction);
        }
    }

    function finishGame() {
        if (trackingFinished) return;
        trackingFinished = true;
        tracker()?.finish();
        const max = gameData.length * POINTS_FIRST_TRY;
        if (window.GameHub?.showComplete) {
            window.GameHub.showComplete("Portal Master!", `Final Score: ${score} out of ${max}. You know the difference between what's real and what's magic!`);
        }
    }

    function advance() {
        if (levelIndex >= gameData.length - 1) {
            levelIndex = gameData.length;
            finishGame();
            return;
        }
        tracker()?.flush();
        levelIndex++;
        answered = false;
        renderLevel(currentStage);
    }

    window.initGame = function(containerId) {
        currentStage = document.getElementById(containerId);
        if (!currentStage) return;
        resetGame();
        tracker()?.start({
            gameCode: currentStage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
            roundCount: gameData.length,
            gameVersion: Number(currentStage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
        });
        if (window.GameHub) window.GameHub.addTool('🔊 Listen', speakInstruction);
        renderLevel(currentStage);
    };

    // Header "Next" button (skipping a card gives 0 points for it)
    function nextRound() {
        clearTimeout(advanceTimer);
        advanceTimer = null;
        advance();
    }

    function renderLevel(stage) {
        tracker()?.setCurrentRound(levelIndex + 1);
        const data = gameData[levelIndex];

        stage.innerHTML = `
            <style>
                .portal-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 20px;
                    padding: 20px;
                    font-family: 'Segoe UI', system-ui, sans-serif;
                    max-width: 700px;
                    margin: 0 auto;
                }
                .header-stats {
                    display: flex;
                    justify-content: space-between;
                    width: 100%;
                    font-weight: bold;
                    color: #4A5568;
                }
                .card-to-sort {
                    background: white;
                    border: 4px solid #E2E8F0;
                    padding: 20px;
                    border-radius: 20px;
                    text-align: center;
                    width: 250px;
                    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
                    z-index: 10;
                    transition: transform 0.3s ease;
                }
                .card-icon { font-size: 4rem; margin-bottom: 10px; }
                .card-text { font-size: 1.1rem; font-weight: 600; color: #2D3748; line-height: 1.4; }

                .portals-row {
                    display: flex;
                    justify-content: space-between;
                    width: 100%;
                    gap: 40px;
                    margin-top: 20px;
                }
                .portal-zone {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 15px;
                    padding: 20px;
                    border-radius: 30px;
                    cursor: pointer;
                    transition: all 0.2s;
                    border: 4px dashed transparent;
                }

                /* Reality Door Styling */
                .reality-door {
                    background: #F0FFF4;
                    border-color: #9AE6B4;
                }
                .reality-door:hover {
                    background: #C6F6D5;
                    transform: translateY(-5px);
                }
                .door-graphic {
                    font-size: 5rem;
                    filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1));
                }

                /* Fantasy Portal Styling */
                .fantasy-portal {
                    background: #FAF5FF;
                    border-color: #D6BCFA;
                }
                .fantasy-portal:hover {
                    background: #E9D8FD;
                    transform: translateY(-5px);
                }
                .portal-graphic {
                    font-size: 5rem;
                    animation: spin 10s linear infinite;
                    filter: drop-shadow(0 0 10px #B794F4);
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                .portal-label {
                    font-weight: 800;
                    font-size: 1.2rem;
                    text-transform: uppercase;
                }

                .feedback-msg {
                    min-height: 60px;
                    text-align: center;
                    font-weight: 600;
                    font-size: 1.1rem;
                    margin-top: 10px;
                }

                .wrong-shake {
                    animation: shake 0.5s;
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-10px); }
                    75% { transform: translateX(10px); }
                }
            </style>

            <div class="portal-container">
                <div class="header-stats">
                    <span>Level: ${levelIndex + 1} / ${gameData.length}</span>
                    <span>Score: <b id="score-value">${score}</b></span>
                </div>

                <div class="card-to-sort" id="mainCard">
                    <div class="card-icon gemoji">${data.icon}</div>
                    <div class="card-text">${data.scenario}</div>
                </div>

                <div class="portals-row">
                    <div class="portal-zone reality-door" id="doorBtn">
                        <div class="door-graphic gemoji">🚪</div>
                        <div class="portal-label" style="color: #2F855A;">Real World</div>
                    </div>

                    <div class="portal-zone fantasy-portal" id="portalBtn">
                        <div class="portal-graphic gemoji">🌀</div>
                        <div class="portal-label" style="color: #6B46C1;">Magic Portal</div>
                    </div>
                </div>

                <div id="feedback" class="feedback-msg"></div>
            </div>
        `;

        const doorBtn = document.getElementById('doorBtn');
        const portalBtn = document.getElementById('portalBtn');
        const mainCard = document.getElementById('mainCard');
        const feedback = document.getElementById('feedback');

        const handleChoice = (isRealitySelected, e) => {
            if (answered) return;
            const isCorrect = isRealitySelected === data.isReality;

            if (isCorrect) {
                answered = true;
                const earned = mistakes[levelIndex] === 0 ? POINTS_FIRST_TRY : POINTS_AFTER_MISTAKE;
                score += earned;
                document.getElementById('score-value').textContent = score;

                feedback.style.color = "#2F855A";
                feedback.innerHTML = `✨ ${data.explanation}`;
                mainCard.style.transform = isRealitySelected ? "translateX(-150px) scale(0) rotate(-20deg)" : "translateX(150px) scale(0) rotate(20deg)";
                mainCard.style.opacity = "0";

                if (window.GameHub) {
                    window.GameHub.playSound('correct');
                    window.GameHub.triggerVFX(e.clientX, e.clientY);
                }

                advanceTimer = setTimeout(() => { advanceTimer = null; advance(); }, 2000);
            } else {
                mistakes[levelIndex]++;
                tracker()?.mistake(levelIndex + 1);
                mainCard.classList.add('wrong-shake');
                feedback.style.color = "#C53030";
                feedback.innerHTML = `Wait! ${data.hint}`;

                if (window.GameHub) window.GameHub.playSound('wrong');

                setTimeout(() => mainCard.classList.remove('wrong-shake'), 500);
            }
        };

        doorBtn.onclick = (e) => handleChoice(true, e);
        portalBtn.onclick = (e) => handleChoice(false, e);

        speakInstruction();
    }

    window.nextRound = nextRound;
    window.getGameResults = () => ({
        score,
        maxScore: gameData.length * POINTS_FIRST_TRY,
        mistakes: [...mistakes]
    });
})();

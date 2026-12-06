/**
 * Game: The Intruder (Identifying Sentences that Do Not Belong)
 * Filename: belonging-phrases.js
 * Logic: Read a short passage and identify the "intruder" sentence that doesn't fit the topic.
 * Dyslexia Focus: Sustained attention and topical cohesion.
 *
 * Scoring: 10 points for finding the intruder on the first try, 5 points if the passage needed mistakes, 0 if skipped.
 * Mistakes: each tap on a sentence that belongs to the topic. Stored per level in `mistakes` (never shown in the UI).
 * Randomness: the order of the sentences inside a passage is shuffled; the order of the passages is fixed.
 */

(function() {
    let levelIndex = 0;
    let currentStage = null;
    let score = 0;
    let answered = false;        // true once the intruder is found (blocks double answers)
    let advanceTimer = null;

    const POINTS_FIRST_TRY = 10;
    const POINTS_AFTER_MISTAKE = 5;
    let trackingFinished = false;  // finish() and the completion popup run only once per session
    const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

    const gameData = [
        {
            topic: "Baking Cookies",
            sentences: [
                { text: "First, mix the sugar and butter in a large bowl.", belongs: true },
                { text: "Then, add the chocolate chips to the dough.", belongs: true },
                { text: "Most bicycles have two wheels and a chain.", belongs: false },
                { text: "Finally, bake the cookies in the oven for ten minutes.", belongs: true }
            ],
            hint: "One sentence is talking about transportation instead of food!",
            explanation: "The bicycle sentence doesn't fit! We are talking about baking cookies.",
            instruction: "Read the passage about baking cookies. Tap the sentence that does not belong."
        },
        {
            topic: "The Ocean",
            sentences: [
                { text: "Dolphins are mammals that live in the sea.", belongs: true },
                { text: "The water is very salty and blue.", belongs: true },
                { text: "Giant whales can swim for many miles.", belongs: true },
                { text: "I need to buy new batteries for my flashlight.", belongs: false }
            ],
            hint: "Which sentence has nothing to do with the sea?",
            explanation: "Batteries don't belong in a story about the ocean!",
            instruction: "Read the passage about the ocean. Tap the sentence that does not belong."
        },
        {
            topic: "Playing Soccer",
            sentences: [
                { text: "The players ran across the green field.", belongs: true },
                { text: "The goalie blocked the ball from entering the net.", belongs: true },
                { text: "Penguins are birds that cannot fly.", belongs: false },
                { text: "The referee blew the whistle to start the game.", belongs: true }
            ],
            hint: "Is there an animal hiding in this sports story?",
            explanation: "Penguins are cool, but they aren't part of a soccer game!",
            instruction: "Read the passage about playing soccer. Tap the sentence that does not belong."
        },
        {
            topic: "Brushing Your Teeth",
            sentences: [
                { text: "Put a small squeeze of toothpaste on the brush.", belongs: true },
                { text: "Squirrels love to hide acorns in the ground.", belongs: false },
                { text: "Brush in small circles for two minutes.", belongs: true },
                { text: "Rinse your mouth with water when you are finished.", belongs: true }
            ],
            hint: "Does a squirrel help you clean your teeth?",
            explanation: "The squirrel sentence is the intruder!",
            instruction: "Read the passage about brushing your teeth. Tap the sentence that does not belong."
        },
        {
            topic: "Outer Space",
            sentences: [
                { text: "Astronauts wear special suits to breathe.", belongs: true },
                { text: "The moon orbits around the Earth.", belongs: true },
                { text: "The library is a quiet place to read books.", belongs: false },
                { text: "Stars are massive balls of burning gas.", belongs: true }
            ],
            hint: "Find the sentence that belongs in a building, not in space.",
            explanation: "The library is on Earth, not in outer space!",
            instruction: "Read the passage about outer space. Tap the sentence that does not belong."
        }
    ];

    // Mistakes per level: index = level, value = wrong taps on that level (not shown in the UI)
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
            window.GameHub.showComplete("Topical Expert!", `Score: ${score} out of ${max}. You're great at finding the intruder!`);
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

    // Header "Next" button (skipping a passage gives 0 points for it)
    function nextRound() {
        clearTimeout(advanceTimer);
        advanceTimer = null;
        advance();
    }

    // Fisher-Yates shuffle (used only to mix the sentences inside one passage)
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function renderLevel(stage) {
        tracker()?.setCurrentRound(levelIndex + 1);
        const data = gameData[levelIndex];
        const shuffledSentences = shuffleArray([...data.sentences]);

        stage.innerHTML = `
            <style>
                .intruder-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 20px;
                    padding: 20px;
                    font-family: 'Segoe UI', system-ui, sans-serif;
                    max-width: 650px;
                    margin: 0 auto;
                }
                .header-stats {
                    display: flex;
                    justify-content: space-between;
                    width: 100%;
                    font-weight: bold;
                    color: #4A5568;
                }
                .topic-header {
                    background: #2D3748;
                    color: white;
                    padding: 10px 25px;
                    border-radius: 50px;
                    font-size: 1.2rem;
                    font-weight: bold;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                }
                .passage-box {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    width: 100%;
                }
                .sentence-card {
                    background: white;
                    border: 3px solid #E2E8F0;
                    padding: 18px 25px;
                    border-radius: 15px;
                    cursor: pointer;
                    transition: all 0.2s;
                    font-size: 1.15rem;
                    color: #2D3748;
                    line-height: 1.5;
                    display: flex;
                    align-items: center;
                    gap: 15px;
                }
                .sentence-card:hover {
                    border-color: #A0AEC0;
                    background: #F7FAFC;
                    transform: translateX(5px);
                }
                .sentence-card.correct {
                    background: #C6F6D5;
                    border-color: #48BB78;
                    color: #22543D;
                }
                .sentence-card.wrong {
                    background: #FED7D7;
                    border-color: #F56565;
                    color: #742A2A;
                }
                .intruder-icon {
                    font-size: 1.5rem;
                    min-width: 30px;
                }
                .feedback-area {
                    min-height: 50px;
                    text-align: center;
                    font-weight: 600;
                    font-size: 1.1rem;
                    padding: 10px;
                    border-radius: 10px;
                }
            </style>

            <div class="intruder-container">
                <div class="header-stats">
                    <span>Passage: ${levelIndex + 1} / ${gameData.length}</span>
                    <span>Score: <b id="score-value">${score}</b></span>
                </div>

                <div class="topic-header">Topic: ${data.topic}</div>

                <div class="passage-box" id="passage">
                    ${shuffledSentences.map(s => `
                        <div class="sentence-card" data-belongs="${s.belongs}">
                            <span class="intruder-icon">🔍</span>
                            <span>${s.text}</span>
                        </div>
                    `).join('')}
                </div>

                <div id="feedback" class="feedback-area"></div>
            </div>
        `;

        const passage = document.getElementById('passage');
        const feedback = document.getElementById('feedback');

        passage.querySelectorAll('.sentence-card').forEach(card => {
            card.addEventListener('click', () => {
                if (answered) return;
                const belongs = card.dataset.belongs === 'true';

                if (belongs) {
                    // Tapped a sentence that DOES belong: a mistake
                    mistakes[levelIndex]++;
                    tracker()?.mistake(levelIndex + 1);
                    card.classList.add('wrong');
                    feedback.style.color = "#C53030";
                    feedback.innerHTML = `Wait, that sentence fits the topic! ${data.hint}`;

                    if (window.GameHub) window.GameHub.playSound('wrong');

                    setTimeout(() => card.classList.remove('wrong'), 1000);
                } else {
                    // Correctly identified the intruder
                    answered = true;
                    const earned = mistakes[levelIndex] === 0 ? POINTS_FIRST_TRY : POINTS_AFTER_MISTAKE;
                    score += earned;
                    document.getElementById('score-value').textContent = score;

                    card.classList.add('correct');
                    card.querySelector('.intruder-icon').innerText = "🚫";
                    feedback.style.color = "#2F855A";
                    feedback.innerHTML = `Great catch! ${data.explanation}`;

                    passage.style.pointerEvents = 'none';

                    if (window.GameHub) {
                        window.GameHub.playSound('correct');
                        const rect = card.getBoundingClientRect();
                        window.GameHub.triggerVFX(rect.left + rect.width / 2, rect.top + rect.height / 2);
                    }

                    advanceTimer = setTimeout(() => { advanceTimer = null; advance(); }, 2500);
                }
            });
        });

        speakInstruction();
    }

    window.nextRound = nextRound;
    window.getGameResults = () => ({
        score,
        maxScore: gameData.length * POINTS_FIRST_TRY,
        mistakes: [...mistakes]
    });
})();

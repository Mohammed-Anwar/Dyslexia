/**
 * Game: The Intruder (Identifying Sentences that Do Not Belong)
 * Filename: belonging-phrases.js
 * Logic: Read a short passage and identify the "intruder" sentence that doesn't fit the topic.
 * Dyslexia Focus: Sustained attention, topical cohesion, and semantic (meaning-based) reading.
 *
 * Levels (6 passages, 3 tiers):
 *   Starter  : the intruder is clearly from another world (e.g. batteries in an ocean story).
 *   Explorer : the intruder is near the topic but does not serve its idea; one level uses a
 *              word that means something different (lexical trap: "wave").
 *   Master   : a short paragraph whose sentences must stay in order; the intruder breaks the
 *              thread. Sentences are NOT shuffled on these levels.
 *
 * Scoring: 10 points for finding the intruder on the first try, 5 points if the passage needed mistakes, 0 if skipped.
 * Mistakes: each tap on a sentence that belongs to the topic. Stored per level in `mistakes` (never shown in the UI).
 * Audio: the instruction, the topic, and the explanation can each be heard via the 🔊 buttons.
 * Randomness: the order of sentences is shuffled on Starter and Explorer levels only.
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

    const INSTRUCTION_SENTENCES = "Tap the sentence that does NOT belong to the topic!";
    const INSTRUCTION_PARAGRAPH = "Read the sentences in order. Tap the sentence that breaks the order!";

    const gameData = [
        // ---------- STARTER ----------
        {
            tier: "Starter",
            topic: "The Ocean",
            ordered: false,
            instruction: INSTRUCTION_SENTENCES,
            sentences: [
                { text: "Dolphins are mammals that live in the sea.", belongs: true },
                { text: "The water is very salty and blue.", belongs: true },
                { text: "Giant whales can swim for many miles.", belongs: true },
                { text: "I need to buy new batteries for my flashlight.", belongs: false }
            ],
            hint: "Which sentence has nothing to do with the sea?",
            explanation: "Flashlight batteries aren't part of the ocean!"
        },
        {
            tier: "Starter",
            topic: "Baking Cookies",
            ordered: false,
            instruction: INSTRUCTION_SENTENCES,
            sentences: [
                { text: "First, mix the sugar and butter in a large bowl.", belongs: true },
                { text: "Then, add the chocolate chips to the dough.", belongs: true },
                { text: "Most bicycles have two wheels and a chain.", belongs: false },
                { text: "Finally, bake the cookies in the oven for ten minutes.", belongs: true }
            ],
            hint: "One sentence is talking about transportation instead of food!",
            explanation: "A bicycle is not an ingredient or a step in baking."
        },

        // ---------- EXPLORER ----------
        {
            tier: "Explorer",
            topic: "Sea Animals",
            ordered: false,
            instruction: INSTRUCTION_SENTENCES,
            sentences: [
                { text: "Sea turtles swim long distances to find food.", belongs: true },
                { text: "Octopuses can change their color to hide from predators.", belongs: true },
                { text: "Building sandcastles on the beach is a fun summer activity.", belongs: false },
                { text: "Some sharks have rows of sharp teeth.", belongs: true }
            ],
            hint: "The beach is near the sea, but is this sentence about sea animals?",
            explanation: "Sandcastles are close to the sea, but this sentence doesn't tell us about sea animals!"
        },
        {
            tier: "Explorer",
            topic: "Ocean Waves",
            ordered: false,
            instruction: INSTRUCTION_SENTENCES,
            sentences: [
                { text: "Ocean waves are made by wind blowing across the water.", belongs: true },
                { text: "Surfers ride the waves at the beach on sunny days.", belongs: true },
                { text: "Maya gave a friendly wave to her grandmother across the room.", belongs: false },
                { text: "Scientists study how waves carry energy across the sea.", belongs: true }
            ],
            hint: "One sentence uses the word 'wave' in a different way. Look closely!",
            explanation: "In that sentence, 'wave' means moving your hand, not a wave in the sea."
        },

        // ---------- MASTER (paragraphs: order matters) ----------
        {
            tier: "Master",
            topic: "Making a Sandwich",
            ordered: true,
            instruction: INSTRUCTION_PARAGRAPH,
            sentences: [
                { text: "First, take two slices of bread from the bag.", belongs: true },
                { text: "Next, spread a layer of peanut butter on one slice.", belongs: true },
                { text: "The bus to the city stopped at the station this morning.", belongs: false },
                { text: "Then, add a few slices of banana and close the sandwich.", belongs: true }
            ],
            hint: "Read the steps again. Which sentence jumps away from making the sandwich?",
            explanation: "The bus sentence breaks the steps of making a sandwich!"
        },
        {
            tier: "Master",
            topic: "Planting a Seed",
            ordered: true,
            instruction: INSTRUCTION_PARAGRAPH,
            sentences: [
                { text: "First, dig a small hole in the soil.", belongs: true },
                { text: "Place the seed inside and cover it gently.", belongs: true },
                { text: "Penguins waddle across the ice in Antarctica.", belongs: false },
                { text: "Water the soil every morning and evening.", belongs: true }
            ],
            hint: "Follow the story from the first step to the last. Which sentence doesn't continue it?",
            explanation: "The penguin sentence jumps away from planting a seed, so it breaks the story."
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

    function speak(text) {
        if (window.GameHub && text) window.GameHub.speak(text);
    }

    function speakInstruction() {
        if (gameData[levelIndex]) speak(gameData[levelIndex].instruction);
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

    // Fisher-Yates shuffle (used only to mix sentences on non-paragraph levels)
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // Escapes text placed inside an HTML attribute (for the replay buttons)
    function attr(text) {
        return String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    }

    function renderLevel(stage) {
        tracker()?.setCurrentRound(levelIndex + 1);
        const data = gameData[levelIndex];
        const sentences = data.ordered ? [...data.sentences] : shuffleArray([...data.sentences]);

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
                    align-items: center;
                    width: 100%;
                    font-weight: bold;
                    color: #4A5568;
                    gap: 10px;
                }
                .tier-badge {
                    background: #EDF2F7;
                    color: #4A5568;
                    padding: 4px 14px;
                    border-radius: 20px;
                    font-size: 0.85rem;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }
                .topic-row {
                    display: flex;
                    align-items: center;
                    gap: 10px;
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
                .speak-topic-btn {
                    width: 46px;
                    height: 46px;
                    border-radius: 50%;
                    border: none;
                    background: #4A90E2;
                    color: white;
                    font-size: 1.3rem;
                    cursor: pointer;
                    box-shadow: 0 3px 0 #2b6cb0;
                }
                .speak-topic-btn:active { transform: translateY(2px); box-shadow: none; }
                .instruction-line {
                    font-size: 1.2rem;
                    font-weight: 700;
                    color: #2D3748;
                    text-align: center;
                    background: #FFFBEB;
                    border: 2px dashed #F6AD55;
                    border-radius: 14px;
                    padding: 12px 18px;
                    width: 100%;
                    line-height: 1.5;
                }
                .passage-box {
                    display: flex;
                    flex-direction: column;
                    gap: 14px;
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
                    line-height: 1.6;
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
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 8px;
                }
                .replay-btn {
                    border: none;
                    background: #EDF2F7;
                    border-radius: 50%;
                    width: 38px;
                    height: 38px;
                    cursor: pointer;
                    font-size: 1.1rem;
                }
            </style>

            <div class="intruder-container">
                <div class="header-stats">
                    <span>Passage: ${levelIndex + 1} / ${gameData.length}</span>
                    <span class="tier-badge">${data.tier}</span>
                    <span>Score: <b id="score-value">${score}</b></span>
                </div>

                <div class="topic-row">
                    <div class="topic-header">Topic: ${data.topic}</div>
                    <button class="speak-btn speak-topic-btn" id="speak-topic" title="Listen to the topic">🔊</button>
                </div>

                <div class="instruction-line">${data.instruction}</div>

                <div class="passage-box" id="passage">
                    ${sentences.map(s => `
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

        document.getElementById('speak-topic').addEventListener('click', () => {
            speak(`Topic: ${data.topic}`);
        });

        // Shows a feedback message with a replay button that speaks the same text
        function showFeedback(color, text) {
            feedback.style.color = color;
            feedback.innerHTML = `
                <span>${text}</span>
                <button class="replay-btn speak-btn" data-say="${attr(text)}" title="Listen">🔊</button>
            `;
            feedback.querySelector('.replay-btn').addEventListener('click', e => {
                speak(e.currentTarget.dataset.say);
            });
        }

        passage.querySelectorAll('.sentence-card').forEach(card => {
            card.addEventListener('click', () => {
                if (answered) return;
                const belongs = card.dataset.belongs === 'true';

                if (belongs) {
                    // Tapped a sentence that DOES belong: a mistake
                    mistakes[levelIndex]++;
                    tracker()?.mistake(levelIndex + 1);
                    card.classList.add('wrong');
                    showFeedback("#C53030", `Wait, that sentence fits the topic! ${data.hint}`);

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
                    showFeedback("#2F855A", `Great catch! ${data.explanation}`);

                    passage.style.pointerEvents = 'none';

                    if (window.GameHub) {
                        window.GameHub.playSound('correct');
                        const rect = card.getBoundingClientRect();
                        window.GameHub.triggerVFX(rect.left + rect.width / 2, rect.top + rect.height / 2);
                    }

                    // Read the short explanation aloud so the child hears why it was the intruder
                    speak(data.explanation);

                    advanceTimer = setTimeout(() => { advanceTimer = null; advance(); }, 3000);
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
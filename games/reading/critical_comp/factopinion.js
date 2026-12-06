/**
 * Game: Proof Lens (Fact vs. Opinion)
 * Filename: factopinion.js
 * Logic: Identify if a statement is a Fact (Camera/Visible) or an Opinion (Heart/Feelings).
 * Dyslexia Focus: Developing critical discernment and logical categorization.
 *
 * Scoring: 10 points for a correct card on the first try, 5 points if the card needed mistakes, 0 if skipped.
 * Mistakes: a wrong Fact/Opinion tap on a card. Stored per level in `mistakes` (never shown in the UI).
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

    // تم تحديث البيانات بناءً على المستويات التربوية المحددة
    const gameData = [
        // --- الأساسي: الحيوانات ---
        {
            statement: "Cats have a long tail.",
            isFact: true,
            hint: "Can we look at a cat and see its tail?",
            explanation: "That's a Fact! We can see and measure the tail.",
            instruction: "Read the sentence about cats and their tails. Is it a fact or an opinion?"
        },
        {
            statement: "Cats are the best pets.",
            isFact: false,
            hint: "Does everyone agree? What about dog lovers?",
            explanation: "That's an Opinion! Some people prefer dogs or birds.",
            instruction: "Read the sentence about cats as pets. Is it a fact or an opinion?"
        },
        // --- الأساسي: الطعام ---
        {
            statement: "Ice cream is cold.",
            isFact: true,
            hint: "Can we test this with a thermometer?",
            explanation: "That's a Fact! A thermometer will show it is cold.",
            instruction: "Read the sentence about ice cream being cold. Is it a fact or an opinion?"
        },
        {
            statement: "Ice cream is yummy.",
            isFact: false,
            hint: "Does everyone like the same flavors?",
            explanation: "That's an Opinion! Someone might not like sweet things.",
            instruction: "Read the sentence about ice cream tasting yummy. Is it a fact or an opinion?"
        },
        // --- الأساسي: المدرسة ---
        {
            statement: "We read books at school.",
            isFact: true,
            hint: "Can we take a picture of students reading?",
            explanation: "That's a Fact! We can prove it by looking at a classroom.",
            instruction: "Read the sentence about reading books at school. Is it a fact or an opinion?"
        },
        {
            statement: "Reading is very hard.",
            isFact: false,
            hint: "Is it hard for everyone, or just a feeling?",
            explanation: "That's an Opinion! Some people might find it easy.",
            instruction: "Read the sentence about reading being hard. Is it a fact or an opinion?"
        },
        // --- المتقدم: الترفيه ---
        {
            statement: "The movie is two hours long.",
            isFact: true,
            hint: "Can we measure this with a clock?",
            explanation: "That's a Fact! We can time the movie exactly.",
            instruction: "Read the sentence about how long a movie is. Is it a fact or an opinion?"
        },
        {
            statement: "The movie is very funny.",
            isFact: false,
            hint: "Will everyone laugh at the same jokes?",
            explanation: "That's an Opinion! Humor is a personal feeling.",
            instruction: "Read the sentence about a funny movie. Is it a fact or an opinion?"
        },
        // --- المتقدم: الطقس والفصول ---
        {
            statement: "The sun is yellow.",
            isFact: true,
            hint: "Can we look and see the color?",
            explanation: "That's a Fact! We can observe its color with our eyes.",
            instruction: "Read the sentence about the color of the sun. Is it a fact or an opinion?"
        },
        {
            statement: "Summer is the best season.",
            isFact: false,
            hint: "Do some people like snow better?",
            explanation: "That's an Opinion! People have different favorite seasons.",
            instruction: "Read the sentence about the best season. Is it a fact or an opinion?"
        },
        // --- المتقدم: الألعاب والرياضة ---
        {
            statement: "A basketball is round.",
            isFact: true,
            hint: "Can we see and touch its shape?",
            explanation: "That's a Fact! We can prove its shape is round.",
            instruction: "Read the sentence about the shape of a basketball. Is it a fact or an opinion?"
        },
        {
            statement: "Basketball is a fun game.",
            isFact: false,
            hint: "Does everyone like playing sports?",
            explanation: "That's an Opinion! Some people might prefer drawing or reading.",
            instruction: "Read the sentence about basketball being a fun game. Is it a fact or an opinion?"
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
            window.GameHub.showComplete("Sharp Eye!", `You scored ${score} out of ${max}. You're a Proof Lens Expert!`);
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
                .lens-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 25px;
                    padding: 20px;
                    font-family: 'Segoe UI', system-ui, sans-serif;
                    max-width: 600px;
                    margin: 0 auto;
                }
                .header-stats {
                    display: flex;
                    justify-content: space-between;
                    width: 100%;
                    font-weight: bold;
                    color: #4A5568;
                }
                .statement-box {
                    background: white;
                    border: 4px solid #EDF2F7;
                    padding: 30px;
                    border-radius: 20px;
                    text-align: center;
                    font-size: 1.5rem;
                    color: #2D3748;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.05);
                    width: 100%;
                    min-height: 100px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .options-row {
                    display: flex;
                    gap: 30px;
                    width: 100%;
                    justify-content: center;
                }
                .lens-card {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 15px;
                    padding: 25px;
                    background: white;
                    border: 4px solid #E2E8F0;
                    border-radius: 25px;
                    cursor: pointer;
                    transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    width: 180px;
                }
                .lens-card:hover {
                    transform: scale(1.05);
                    border-color: #63B3ED;
                }
                .lens-card.fact-btn:hover { border-color: #4299E1; background: #EBF8FF; }
                .lens-card.opinion-btn:hover { border-color: #F687B3; background: #FFF5F7; }

                .lens-card.correct { background: #C6F6D5; border-color: #48BB78; }
                .lens-card.wrong { background: #FED7D7; border-color: #F56565; }

                .lens-icon { font-size: 4rem; }
                .lens-label { font-weight: 800; font-size: 1.2rem; text-transform: uppercase; letter-spacing: 1px; }

                .feedback-overlay {
                    margin-top: 10px;
                    padding: 10px 20px;
                    border-radius: 10px;
                    display: none;
                    text-align: center;
                    font-weight: 500;
                }
            </style>

            <div class="lens-container">
                <div class="header-stats">
                    <span>Card: ${levelIndex + 1} / ${gameData.length}</span>
                    <span>Score: <b id="score-value">${score}</b></span>
                </div>
                <div class="statement-box" id="statement">
                    "${data.statement}"
                </div>

                <div class="options-row" id="options">
                    <div class="lens-card fact-btn" id="factBtn">
                        <div class="lens-icon">📷</div>
                        <div class="lens-label" style="color: #3182CE;">Fact</div>
                    </div>
                    <div class="lens-card opinion-btn" id="opinionBtn">
                        <div class="lens-icon">❤️</div>
                        <div class="lens-label" style="color: #D53F8C;">Opinion</div>
                    </div>
                </div>

                <div id="feedback" class="feedback-overlay"></div>
            </div>
        `;

        const factBtn = document.getElementById('factBtn');
        const opinionBtn = document.getElementById('opinionBtn');
        const feedback = document.getElementById('feedback');
        const optionsRow = document.getElementById('options');

        const handleChoice = (isFactSelected, e) => {
            if (answered) return;
            const isCorrect = isFactSelected === data.isFact;
            const selectedCard = isFactSelected ? factBtn : opinionBtn;

            if (isCorrect) {
                answered = true;
                const earned = mistakes[levelIndex] === 0 ? POINTS_FIRST_TRY : POINTS_AFTER_MISTAKE;
                score += earned;
                document.getElementById('score-value').textContent = score;

                selectedCard.classList.add('correct');
                optionsRow.style.pointerEvents = 'none';
                feedback.style.display = 'block';
                feedback.style.color = '#2F855A';
                feedback.innerHTML = `✨ ${data.explanation}`;

                if (window.GameHub) {
                    window.GameHub.playSound('correct');
                    window.GameHub.triggerVFX(e.clientX, e.clientY);
                }

                advanceTimer = setTimeout(() => { advanceTimer = null; advance(); }, 2500);
            } else {
                mistakes[levelIndex]++;
                tracker()?.mistake(levelIndex + 1);
                selectedCard.classList.add('wrong');
                feedback.style.display = 'block';
                feedback.style.color = '#C53030';
                feedback.innerHTML = `Try again! Hint: ${data.hint}`;

                if (window.GameHub) window.GameHub.playSound('wrong');

                // The card stays open so the child can try the other answer
                setTimeout(() => selectedCard.classList.remove('wrong'), 1000);
            }
        };

        factBtn.onclick = (e) => handleChoice(true, e);
        opinionBtn.onclick = (e) => handleChoice(false, e);

        speakInstruction();
    }

    window.nextRound = nextRound;
    window.getGameResults = () => ({
        score,
        maxScore: gameData.length * POINTS_FIRST_TRY,
        mistakes: [...mistakes]
    });
})();

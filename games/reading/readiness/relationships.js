/**
Game 5: relationships (categorization)
Filename: games/relationships.js
15 levels, fixed order: 3 sets of 5 levels.
MISTAKE: any drop that is not the correct bucket (including releasing outside both buckets).
SCORE: 10 points per level, minus 2 per mistake on that level (never below 0).
Mistakes are tracked in `mistakes` (one slot per level) and never shown in the UI.

Variety rules (re-shuffled on every game start):
- No item repeats within the game.
- Within each set, every level uses a different question wording.
*/
(function () {
    'use strict';

    const totalLevels = 15;
    const POINTS_PER_LEVEL = 10;
    const POINTS_LOST_PER_MISTAKE = 2;

    let levelIndex = 0;
    let score = 0;
    let mistakes = [];
    let stage = null;
    let token = 0;
    let solved = false;
    let speechText = '';
    let deck = [];                 // one prepared { prompt, item, set } per level
    const tracker = () => (window.GameHub && window.GameHub.tracking) || null;

    const gameData = [
        {
            categoryA: { name: "Hot", icon: "🔥", color: "#FEEBC8" },
            categoryB: { name: "Cold", icon: "❄️", color: "#E0F2FE" },
            items: [
                { icon: "☀️", belongsTo: "Hot" }, { icon: "☕", belongsTo: "Hot" },
                { icon: "🍦", belongsTo: "Cold" }, { icon: "🧊", belongsTo: "Cold" },
                { icon: "🌋", belongsTo: "Hot" }, { icon: "⛄", belongsTo: "Cold" }
            ]
        },
        {
            categoryA: { name: "Big", icon: "🐘", color: "#E2E8F0" },
            categoryB: { name: "Small", icon: "🐜", color: "#F7FAFC" },
            items: [
                { icon: "🐳", belongsTo: "Big" }, { icon: "🐭", belongsTo: "Small" },
                { icon: "🏢", belongsTo: "Big" }, { icon: "🐝", belongsTo: "Small" },
                { icon: "🚢", belongsTo: "Big" }, { icon: "🐞", belongsTo: "Small" }
            ]
        },
        {
            categoryA: { name: "Fly", icon: "☁️", color: "#EBF8FF" },
            categoryB: { name: "Swim", icon: "🌊", color: "#E0F2F1" },
            items: [
                { icon: "🦅", belongsTo: "Fly" }, { icon: "🐠", belongsTo: "Swim" },
                { icon: "🚁", belongsTo: "Fly" }, { icon: "🦈", belongsTo: "Swim" },
                { icon: "🦋", belongsTo: "Fly" }, { icon: "🐙", belongsTo: "Swim" }
            ]
        }
    ];

    // Question wordings. Each set uses 5 different ones, so no two levels in a set read the same.
    const QUESTION_TEMPLATES = [
        (a, b) => `Where does this belong: ${a} or ${b}?`,
        (a, b) => `Which box fits this: ${a} or ${b}?`,
        (a, b) => `Put it in the right box: ${a} or ${b}?`,
        (a, b) => `Is this ${a} or ${b}?`,
        (a, b) => `Choose the correct group: ${a} or ${b}?`
    ];

    function shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    // Builds all 15 levels up front: unique items and unique question wordings.
    function buildDeck() {
        const result = [];
        gameData.forEach((set, setIdx) => {
            const items = shuffle(set.items).slice(0, 5);
            const templates = shuffle(QUESTION_TEMPLATES).slice(0, 5);
            for (let i = 0; i < 5; i++) {
                const A = set.categoryA, B = set.categoryB;
                result.push({
                    set,
                    item: items[i],
                    prompt: templates[i](A.name, B.name)
                });
            }
        });
        return result;
    }

    window.initGame = function (containerId) {
        stage = document.getElementById(containerId);
        if (!stage) return;
        levelIndex = 0;
        score = 0;
        mistakes = Array(totalLevels).fill(0);
        deck = buildDeck();
        tracker()?.start({
            gameCode: stage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
            roundCount: totalLevels,
            gameVersion: Number(stage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
        });
        addListenButton();
        renderLevel();
    };

    window.GameStats = {
        mistakes: () => mistakes.slice(),
        score: () => score
    };

    function addListenButton() {
        if (window.GameHub && typeof window.GameHub.addTool === 'function') {
            window.GameHub.addTool('🔊 Listen', () => speakAgain());
        }
    }

    function speakAgain() {
        if (window.GameHub && speechText) window.GameHub.speak(speechText);
    }

    // Smooth pointer-based drag: moves are batched per animation frame,
    // the tile is lifted above its neighbours, and hover feedback is provided
    // through onMove. Returns { reset } so the caller can send the tile back.
    function makeDrag(el, handlers) {
        el.style.touchAction = 'none';
        el.style.userSelect = 'none';
        el.style.webkitUserSelect = 'none';
        el.style.cursor = 'grab';
        el.style.willChange = 'transform';

        let activePointer = null;
        let startX = 0, startY = 0;
        let dx = 0, dy = 0;
        let frame = 0;

        const paint = () => {
            frame = 0;
            el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        };

        const reset = () => {
            dx = 0; dy = 0;
            el.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)';
            el.style.transform = 'translate3d(0px, 0px, 0)';
            setTimeout(() => { el.style.transition = ''; }, 320);
        };

        el.addEventListener('pointerdown', e => {
            if (activePointer !== null) return;               // ignore a second finger
            if (e.button !== undefined && e.button !== 0) return;
            e.preventDefault();
            activePointer = e.pointerId;
            startX = e.clientX - dx;
            startY = e.clientY - dy;
            el.setPointerCapture(e.pointerId);
            el.style.zIndex = '1000';
            el.style.position = 'relative';
            el.style.cursor = 'grabbing';
            el.style.transition = 'none';
            el.classList.add('dragging');
        });

        el.addEventListener('pointermove', e => {
            if (e.pointerId !== activePointer) return;
            dx = e.clientX - startX;
            dy = e.clientY - startY;
            if (!frame) frame = requestAnimationFrame(paint);
            if (handlers.onMove) handlers.onMove(e.clientX, e.clientY);
        });

        const finish = e => {
            if (e.pointerId !== activePointer) return;
            activePointer = null;
            if (frame) { cancelAnimationFrame(frame); frame = 0; }
            el.releasePointerCapture?.(e.pointerId);
            el.style.cursor = 'grab';
            el.style.zIndex = '';
            el.classList.remove('dragging');

            if (e.type === 'pointercancel') {
                if (handlers.onCancel) handlers.onCancel();
                reset();
                return;
            }
            const ok = handlers.onDrop(e.clientX, e.clientY, el);
            if (!ok) reset();
        };

        el.addEventListener('pointerup', finish);
        el.addEventListener('pointercancel', finish);

        return { reset };
    }

    function renderLevel() {
        token++;
        solved = false;
        const my = token;
        tracker()?.setCurrentRound(levelIndex + 1);

        const level = deck[levelIndex];
        const { set, item, prompt } = level;
        const A = set.categoryA, B = set.categoryB;
        speechText = prompt;

        stage.innerHTML = `
            <style>
                .game-wrapper { display: flex; flex-direction: column; align-items: center; gap: 20px; width: 100%; max-width: 500px; margin: 0 auto; padding: 10px; font-family: system-ui, -apple-system, sans-serif; animation: fadeIn 0.5s ease; user-select: none; -webkit-user-select: none; }
                .level-indicator { font-size: 14px; font-weight: bold; color: #718096; background: #EDF2F7; padding: 4px 12px; border-radius: 20px; }
                .instruction-text { font-size: 1.3rem; color: #2D3748; font-weight: 700; text-align: center; }
                .buckets-container { display: flex; justify-content: space-between; width: 100%; gap: 20px; margin-top: 10px; }
                .bucket { flex: 1; height: 150px; border: 3px dashed #CBD5E0; border-radius: 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative;
                          transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease; }
                .bucket.hover { border-color: #4A90E2; border-style: solid; box-shadow: 0 0 0 6px rgba(74,144,226,0.15); transform: scale(1.04); }
                .bucket-icon { font-size: 40px; margin-bottom: 5px; }
                .bucket-label { font-weight: bold; color: #4A5568; }
                .item-source { width: 120px; height: 120px; background: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border: 4px solid #EDF2F7; margin: 20px 0; }
                .draggable-item { font-size: 60px; cursor: grab; touch-action: none; position: relative; z-index: 100; }
                .draggable-item.dragging { filter: drop-shadow(0 12px 14px rgba(0,0,0,0.25)); }
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            </style>
            <div class="game-wrapper">
                <div class="level-indicator">Level ${levelIndex + 1} / ${totalLevels}</div>
                <div class="instruction-text">${prompt}</div>
                <div class="item-source">
                    <div id="drag-item" class="draggable-item" data-belongs="${item.belongsTo}">${item.icon}</div>
                </div>
                <div class="buckets-container">
                    <div class="bucket" id="bucket-A" data-name="${A.name}" style="background: ${A.color}">
                        <div class="bucket-icon">${A.icon}</div>
                        <div class="bucket-label">${A.name}</div>
                    </div>
                    <div class="bucket" id="bucket-B" data-name="${B.name}" style="background: ${B.color}">
                        <div class="bucket-icon">${B.icon}</div>
                        <div class="bucket-label">${B.name}</div>
                    </div>
                </div>
            </div>
        `;

        speakAgain();

        const dragEl = document.getElementById('drag-item');
        const bucketA = document.getElementById('bucket-A');
        const bucketB = document.getElementById('bucket-B');

        const hit = (b, x, y) => {
            const r = b.getBoundingClientRect();
            return x > r.left && x < r.right && y > r.top && y < r.bottom;
        };
        const targetAt = (x, y) => hit(bucketA, x, y) ? bucketA : (hit(bucketB, x, y) ? bucketB : null);
        const clearHover = () => { bucketA.classList.remove('hover'); bucketB.classList.remove('hover'); };

        const drag = makeDrag(dragEl, {
            onMove: (x, y) => {
                if (my !== token || solved) return;
                const t = targetAt(x, y);
                bucketA.classList.toggle('hover', t === bucketA);
                bucketB.classList.toggle('hover', t === bucketB);
            },
            onCancel: clearHover,
            onDrop: (x, y, el) => {
                clearHover();
                if (my !== token || solved) return false;
                const target = targetAt(x, y);
                if (target && target.dataset.name === item.belongsTo) {
                    handleSuccess(el, target, x, y, my);
                    return true;
                }
                handleFailure();
                return false;
            }
        });
        // Expose reset for the failure path (kept on the element for clarity)
        dragEl._resetTile = drag.reset;
    }

    function handleSuccess(el, bucket, x, y, my) {
        solved = true;
        el.style.display = 'none';
        bucket.style.transform = 'scale(1.1)';
        bucket.style.borderColor = '#48BB78';

        score += Math.max(0, POINTS_PER_LEVEL - POINTS_LOST_PER_MISTAKE * mistakes[levelIndex]);

        if (window.GameHub) {
            window.GameHub.triggerVFX(x, y);
            window.GameHub.playSound('correct');
        }
        setTimeout(() => { if (my === token) nextRound(); }, 1000);
    }

    function handleFailure() {
        tracker()?.mistake(levelIndex + 1);
        mistakes[levelIndex]++;
        if (window.GameHub) window.GameHub.playSound('wrong');
    }

    function nextRound() {
        if (levelIndex < totalLevels - 1) {
            tracker()?.flush();
            levelIndex++;
            renderLevel();
        } else {
            token++;
            tracker()?.finish();
            if (window.GameHub && window.GameHub.showComplete) {
                window.GameHub.showComplete(
                    "Categorization Expert!",
                    `You sorted all the items! Score: ${score} / ${totalLevels * POINTS_PER_LEVEL}`
                );
            }
        }
    }

    function previousRound() {
        if (levelIndex > 0) {
            levelIndex--;
            renderLevel();
        }
    }

    window.nextRound = nextRound;
    window.previousRound = previousRound;
})();
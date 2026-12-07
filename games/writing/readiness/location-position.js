// Writing > Readiness > Location / Position
// 15 rounds in 3 levels (stages). Mistakes and score are tracked silently in window.GameResults.
window.initGame = function (stageId) {
  const stage = document.getElementById(stageId);

  // DATABASE: one entry per round
  // stage = level (1-3) | desc = spoken instruction | hl = highlighted word
  // drag = moving emoji | anchor = fixed emoji | mode = placement rule
  const gameData = [
    { stage: 1, desc: "Drag the apple to be ON the chair.", hl: "ON", drag: "🍎", anchor: "🪑", mode: "on" },
    { stage: 1, desc: "Drag the ball to be UNDER the chair.", hl: "UNDER", drag: "⚽", anchor: "🪑", mode: "under" },
    { stage: 1, desc: "Drag the toy to be INSIDE the box.", hl: "INSIDE", drag: "🧸", anchor: "📦", mode: "inside" },
    { stage: 1, desc: "Drag the cat to be NEXT TO the bed.", hl: "NEXT TO", drag: "🐱", anchor: "🛏️", mode: "next_to" },
    { stage: 1, desc: "Drag the bird to be OUTSIDE the cage.", hl: "OUTSIDE", drag: "🐦", anchor: "🛖", mode: "outside" },
    { stage: 2, desc: "Drag the ball to be BETWEEN the two boxes.", hl: "BETWEEN", drag: "🏀", anchor: "📦", mode: "between" },
    { stage: 2, desc: "Drag the dog to be BEHIND the tree.", hl: "BEHIND", drag: "🐶", anchor: "🌲", mode: "behind" },
    { stage: 2, desc: "Drag the car to be IN FRONT OF the house.", hl: "IN FRONT OF", drag: "🚗", anchor: "🏠", mode: "in_front" },
    { stage: 2, desc: "Drag the cloud to be ABOVE the sun.", hl: "ABOVE", drag: "☁️", anchor: "☀️", mode: "above" },
    { stage: 2, desc: "Drag the fish to be BELOW the boat.", hl: "BELOW", drag: "🐟", anchor: "⛵", mode: "below" },
    { stage: 3, desc: "Drag the star to the LEFT side.", hl: "LEFT", drag: "⭐", anchor: "", mode: "board_left" },
    { stage: 3, desc: "Drag the star to the RIGHT side.", hl: "RIGHT", drag: "⭐", anchor: "", mode: "board_right" },
    { stage: 3, desc: "Drag the stamp to the TOP LEFT corner.", hl: "TOP LEFT", drag: "🏷️", anchor: "", mode: "board_top_left" },
    { stage: 3, desc: "Drag the sticker to the BOTTOM RIGHT corner.", hl: "BOTTOM RIGHT", drag: "🎇", anchor: "", mode: "board_bottom_right" },
    { stage: 3, desc: "Drag the title to the CENTER.", hl: "CENTER", drag: "📝", anchor: "", mode: "board_center" }
  ];

  // One slot per level (stage). Never shown in the UI.
  const mistakes = new Array(gameData.length).fill(0);
  const POINTS_PER_LEVEL = 100, COST_PER_MISTAKE = 10;

  // Z-index values used for the "behind" round.
  // The tree must always stay above the dragged image, even while it is being dragged
  // (dragging raises the image to Z_DRAG). Z_TREE_BEHIND > Z_DRAG keeps the dog partly hidden.
  const Z_DRAG = 50;
  const Z_TREE_BEHIND = 100;

  let levelIndex = 0;

  const tracker = () => (window.GameHub && window.GameHub.tracking) || null;
  tracker()?.start({
    gameCode: stage.dataset.gameCode || window.GAME_CONTEXT?.gameCode,
    roundCount: gameData.length,
    gameVersion: Number(stage.dataset.gameVersion || window.GAME_CONTEXT?.gameVersion || 1)
  });

  stage.innerHTML = `
    <style>
      .lp-wrap { display:flex; flex-direction:column; align-items:center; gap:16px; width:100%; height:100%; padding:20px; font-family:sans-serif; user-select:none; -webkit-user-select:none; }
      .lp-header { display:flex; justify-content:space-between; align-items:center; width:min(560px,100%); }
      .lp-progress { font-weight:700; color:#64748b; margin:0; }
      .lp-speak-btn { background:none; border:none; font-size:1.8rem; cursor:pointer; padding:5px; border-radius:50%; transition:.2s; }
      .lp-speak-btn:hover { background:#e2e8f0; }
      .lp-instruction { font-size:1.3rem; font-weight:700; color:#1e293b; text-align:center; margin:0; }
      .lp-instruction b { color:#3b82f6; }
      .lp-arena { position:relative; width:min(560px,90%); height:360px; background:#F1F5F9; border:3px dashed #CBD5E0; border-radius:20px; flex-shrink:0; overflow:hidden; transition:all .5s ease; }
      .lp-board { background:#fff !important; border:4px solid #4a5568 !important; box-shadow:0 8px 16px rgba(0,0,0,.05); border-radius:8px !important; }
      .anchor-item { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); font-size:6rem; user-select:none; pointer-events:none; }
      .anchor-twin-left { left:25%; }
      .anchor-twin-right { left:75%; }
      .anchor-front { z-index:10; }
      .anchor-back { z-index:2; }
      .drag-front { z-index:15; }
      .drag-back { z-index:5; }
      .drag-item { position:absolute; top:16px; left:16px; width:64px; height:64px; border-radius:50%; background:#fff; box-shadow:0 4px 10px rgba(0,0,0,.15); font-size:2.5rem; display:flex; align-items:center; justify-content:center; cursor:grab; user-select:none; border:3px solid #e2e8f0; touch-action:none; }
    </style>
    <div class="lp-wrap">
      <div class="lp-header">
        <p class="lp-progress">Round <span id="lp-round">1</span> / ${gameData.length}</p>
        <button id="lp-speak-btn" class="lp-speak-btn" title="Listen again">🔊</button>
      </div>
      <p class="lp-instruction" id="lp-instruction-text"></p>
      <div class="lp-arena" id="lp-arena"></div>
    </div>`;

  const arena = document.getElementById("lp-arena");

  function say() {
    const r = gameData[levelIndex];
    if (r && window.GameHub) window.GameHub.speak(r.desc, 'en-US');
  }
  document.getElementById("lp-speak-btn").onclick = say;

  // Pointer-based drag (mouse + touch). Moves with transform; onDrop gets the item's centre.
  function makeDrag(el, onDrop) {
    let down = false, sx = 0, sy = 0, dx = 0, dy = 0;
    const baseZ = el.style.zIndex;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", e => {
      e.preventDefault();
      down = true;
      sx = e.clientX - dx; sy = e.clientY - dy;
      el.setPointerCapture(e.pointerId);
      el.style.zIndex = String(Z_DRAG);
    });
    el.addEventListener("pointermove", e => {
      if (!down) return;
      dx = e.clientX - sx; dy = e.clientY - sy;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    const up = e => {
      if (!down) return;
      down = false;
      try { el.releasePointerCapture(e.pointerId); } catch (_) {}
      const r = el.getBoundingClientRect();
      onDrop(r.left + r.width / 2, r.top + r.height / 2);
    };
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.resetPosition = () => { dx = 0; dy = 0; el.style.transform = ""; el.style.zIndex = baseZ; };
  }

  function checkPlacement(round, star) {
    const arenaRect = arena.getBoundingClientRect();
    const r = star.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;

    if (round.mode.startsWith("board_")) {
      const mX = arenaRect.left + arenaRect.width / 2;
      const mY = arenaRect.top + arenaRect.height / 2;
      switch (round.mode) {
        case "board_left": return cx < arenaRect.left + arenaRect.width * 0.4;
        case "board_right": return cx > arenaRect.right - arenaRect.width * 0.4;
        case "board_top_left": return cx < arenaRect.left + arenaRect.width * 0.4 && cy < arenaRect.top + arenaRect.height * 0.4;
        case "board_bottom_right": return cx > arenaRect.right - arenaRect.width * 0.4 && cy > arenaRect.bottom - arenaRect.height * 0.4;
        case "board_center": return Math.abs(cx - mX) < arenaRect.width * 0.25 && Math.abs(cy - mY) < arenaRect.height * 0.25;
      }
    }

    if (round.mode === "between") {
      const anchors = arena.querySelectorAll(".anchor-item");
      if (anchors.length !== 2) return false;
      const a1 = anchors[0].getBoundingClientRect(), a2 = anchors[1].getBoundingClientRect();
      const minX = Math.min(a1.right, a2.right), maxX = Math.max(a1.left, a2.left);
      return cx > minX && cx < maxX && Math.abs(cy - (a1.top + a1.height / 2)) < 80;
    }

    const main = document.getElementById("anchor-main");
    if (!main) return false;
    const aRect = main.getBoundingClientRect();
    const rx = cx - (aRect.left + aRect.width / 2);
    const ry = cy - (aRect.top + aRect.height / 2);

    switch (round.mode) {
      case "on": return Math.abs(rx) < aRect.width * 0.6 && ry < 20 && ry > -aRect.height;
      case "under": return Math.abs(rx) < aRect.width * 0.6 && ry > -20 && ry < aRect.height;
      case "inside": return Math.abs(rx) < aRect.width * 0.5 && Math.abs(ry) < aRect.height * 0.5;
      case "next_to": return Math.abs(ry) < aRect.height * 0.6 && Math.abs(rx) > aRect.width * 0.3 && Math.abs(rx) < aRect.width * 1.5;
      case "outside": return (Math.abs(rx) > aRect.width * 0.7 || Math.abs(ry) > aRect.height * 0.7) && cx > arenaRect.left && cx < arenaRect.right && cy > arenaRect.top && cy < arenaRect.bottom;
      case "behind":
      case "in_front": return Math.abs(rx) < aRect.width * 0.4 && Math.abs(ry) < aRect.height * 0.4;
      case "above": return Math.abs(rx) < aRect.width * 0.6 && ry < -aRect.height * 0.3;
      case "below": return Math.abs(rx) < aRect.width * 0.6 && ry > aRect.height * 0.3;
    }
    return false;
  }

  function setRound() {
    const round = gameData[levelIndex];
    tracker()?.setCurrentRound(levelIndex + 1);
    document.getElementById("lp-round").innerText = levelIndex + 1;
    document.getElementById("lp-instruction-text").innerHTML = round.desc.replace(round.hl, `<b>${round.hl}</b>`);

    let arenaHTML;
    if (round.mode.startsWith("board_")) {
      arena.className = "lp-arena lp-board";
      arenaHTML = `<div class="drag-item drag-front gemoji" id="lp-star">${round.drag}</div>`;
    } else if (round.mode === "between") {
      arena.className = "lp-arena";
      arenaHTML = `
        <div class="anchor-item anchor-twin-left anchor-back gemoji">${round.anchor}</div>
        <div class="anchor-item anchor-twin-right anchor-back gemoji">${round.anchor}</div>
        <div class="drag-item drag-front gemoji" id="lp-star">${round.drag}</div>`;
    } else if (round.mode === "behind") {
      // The tree sits above the dog at all times (inline z-index beats the dragging z-index),
      // so when the dog is dropped behind it, it appears partly hidden.
      arena.className = "lp-arena";
      arenaHTML = `
        <div class="anchor-item anchor-front gemoji" id="anchor-main" style="z-index:${Z_TREE_BEHIND};">${round.anchor}</div>
        <div class="drag-item drag-back gemoji" id="lp-star">${round.drag}</div>`;
    } else {
      arena.className = "lp-arena";
      arenaHTML = `
        <div class="anchor-item anchor-back gemoji" id="anchor-main">${round.anchor}</div>
        <div class="drag-item drag-front gemoji" id="lp-star">${round.drag}</div>`;
    }
    arena.innerHTML = arenaHTML;

    const star = document.getElementById("lp-star");
    makeDrag(star, (x, y) => {
      if (checkPlacement(round, star)) {
        window.GameHub.playSound("correct");
        window.GameHub.triggerVFX(x, y);
        nextRound();
      } else {
        mistakes[round.stage - 1]++;
        tracker()?.mistake(levelIndex + 1);
        window.GameHub.playSound("wrong");
        star.resetPosition();
      }
    });

    say();
  }

  function finish() {
    const levelScores = mistakes.map(m => Math.max(0, POINTS_PER_LEVEL - m * COST_PER_MISTAKE));
    window.GameResults = {
      mistakes: [...mistakes],
      levelScores,
      score: levelScores.reduce((a, b) => a + b, 0)
    };
  }

  function nextRound() {
    if (levelIndex >= gameData.length - 1) {
      tracker()?.finish();
      finish();
      setTimeout(() => window.GameHub.showComplete("Excellent!", "You're ready for writing!"), 400);
    } else {
      tracker()?.flush();
      levelIndex++;
      setTimeout(setRound, 500);
    }
  }

  setRound();
  window.nextRound = nextRound;
};
const board = document.getElementById("board");
const timeEl = document.getElementById("time");
const scoreEl = document.getElementById("score");
const comboEl = document.getElementById("combo");
const startBtn = document.getElementById("startBtn");
const overlay = document.getElementById("overlay");
const hammer = document.getElementById("hammer");
const yhEffect = document.getElementById("yhEffect");

const HOLE_COUNT = 9;
const ROUND_SECONDS = 30;
const MOLE_MIN_TIME = 600;
const MOLE_MAX_TIME = 1100;

const BONUS_CHANCE = 0.18;
const BOMB_CHANCE = 0.12;

let score = 0;
let combo = 0;
let timeLeft = ROUND_SECONDS;
let timerId = null;
let spawnId = null;
let isPlaying = false;

const holes = [];

function setupBoard() {
  board.innerHTML = "";
  holes.length = 0;
  for (let i = 0; i < HOLE_COUNT; i += 1) {
    const hole = document.createElement("div");
    hole.className = "hole";
    hole.dataset.index = i;
    board.appendChild(hole);
    holes.push(hole);
  }
}

function resetStats() {
  score = 0;
  combo = 0;
  timeLeft = ROUND_SECONDS;
  scoreEl.textContent = score;
  comboEl.textContent = combo;
  timeEl.textContent = timeLeft;
}

function setOverlay(show) {
  overlay.classList.toggle("show", show);
}

function randomHole() {
  const index = Math.floor(Math.random() * holes.length);
  return holes[index];
}

function clearMoles() {
  holes.forEach((hole) => {
    const mole = hole.querySelector(".mole");
    if (mole) mole.remove();
  });
}

function showComboEffect() {
  yhEffect.classList.remove("show");
  void yhEffect.offsetWidth;
  yhEffect.classList.add("show");
}

function registerMiss() {
  combo = 0;
  comboEl.textContent = combo;
}

function getMoleProfile() {
  const roll = Math.random();
  if (roll < BOMB_CHANCE) {
    return {
      type: "bomb",
      label: "陷阱",
      scoreDelta: -2,
      comboDelta: -combo,
      durationBoost: -80,
    };
  }

  if (roll < BOMB_CHANCE + BONUS_CHANCE) {
    return {
      type: "bonus",
      label: "晓琳+",
      scoreDelta: 3,
      comboDelta: 1,
      durationBoost: -120,
    };
  }

  return {
    type: "normal",
    label: "晓琳",
    scoreDelta: 1,
    comboDelta: 1,
    durationBoost: 0,
  };
}

function buildMoleContent(mole, label) {
  const name = document.createElement("div");
  name.className = "mole-label";
  name.textContent = label;
  mole.appendChild(name);

  const eyes = document.createElement("div");
  eyes.className = "mole-eyes";
  mole.appendChild(eyes);

  const nose = document.createElement("div");
  nose.className = "mole-nose";
  mole.appendChild(nose);

  const teeth = document.createElement("div");
  teeth.className = "mole-teeth";
  mole.appendChild(teeth);
}

function spawnMole() {
  if (!isPlaying) return;

  const hole = randomHole();
  if (hole.querySelector(".mole")) {
    spawnId = setTimeout(spawnMole, 120);
    return;
  }

  const profile = getMoleProfile();
  const mole = document.createElement("div");
  mole.className = `mole pop ${profile.type}`;
  buildMoleContent(mole, profile.label);
  hole.appendChild(mole);

  let alive = true;

  mole.addEventListener("click", (event) => {
    event.stopPropagation();
    if (!alive) return;
    alive = false;
    mole.classList.add("hit");

    score = Math.max(0, score + profile.scoreDelta);
    combo = Math.max(0, combo + profile.comboDelta);
    scoreEl.textContent = score;
    comboEl.textContent = combo;

    if (profile.type !== "bomb" && combo > 0 && combo % 3 === 0) {
      showComboEffect();
    }

    setTimeout(() => mole.remove(), 120);
  });

  const baseDuration = Math.floor(Math.random() * (MOLE_MAX_TIME - MOLE_MIN_TIME)) + MOLE_MIN_TIME;
  const duration = Math.max(380, baseDuration + profile.durationBoost);

  setTimeout(() => {
    if (!alive) return;
    alive = false;
    mole.remove();
    registerMiss();
  }, duration);

  spawnId = setTimeout(spawnMole, Math.max(200, duration - 150));
}

function startGame() {
  if (isPlaying) return;
  isPlaying = true;
  startBtn.textContent = "进行中";
  startBtn.disabled = true;
  overlay.querySelector(".hint").textContent = "点击晓琳得分，点空会断连击";
  resetStats();
  clearMoles();
  setOverlay(false);

  timerId = setInterval(() => {
    timeLeft -= 1;
    timeEl.textContent = timeLeft;
    if (timeLeft <= 0) endGame();
  }, 1000);

  spawnMole();
}

function endGame() {
  isPlaying = false;
  clearInterval(timerId);
  clearTimeout(spawnId);
  timerId = null;
  spawnId = null;
  clearMoles();
  startBtn.textContent = "再来一局";
  startBtn.disabled = false;
  setOverlay(true);
  overlay.querySelector(".hint").textContent = `结束！你的分数：${score}`;
}

board.addEventListener("click", () => {
  if (!isPlaying) return;
  registerMiss();
});

startBtn.addEventListener("click", startGame);

const gameSection = document.querySelector(".game");

gameSection.addEventListener("mousemove", (event) => {
  const rect = gameSection.getBoundingClientRect();
  hammer.style.left = `${event.clientX - rect.left}px`;
  hammer.style.top = `${event.clientY - rect.top}px`;
});

gameSection.addEventListener("mousedown", () => {
  hammer.classList.add("swing");
  setTimeout(() => hammer.classList.remove("swing"), 120);
});

gameSection.addEventListener("mouseleave", () => {
  hammer.style.left = "-999px";
  hammer.style.top = "-999px";
});

gameSection.addEventListener("touchstart", (event) => {
  const touch = event.touches[0];
  if (!touch) return;
  const rect = gameSection.getBoundingClientRect();
  hammer.style.left = `${touch.clientX - rect.left}px`;
  hammer.style.top = `${touch.clientY - rect.top}px`;
});

setupBoard();
setOverlay(true);

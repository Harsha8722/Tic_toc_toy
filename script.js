const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const restartBtn = document.getElementById("restart");
const resetBtn = document.getElementById("reset-scores");
const aiFirstCheckbox = document.getElementById("ai-first");
const modePvp = document.getElementById("mode-pvp");
const modePve = document.getElementById("mode-pve");
const winLine = document.getElementById("win-line");
const popup = document.getElementById("popup");

let board = Array(9).fill("");
let currentPlayer = "X";
let gameActive = true;
let isPvP = false;
let scores = { X: 0, O: 0, Draw: 0 };

const winPatterns = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function createBoard() {
  boardEl.innerHTML = "";
  board.forEach((_, i) => {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    cell.dataset.index = i;
    cell.addEventListener("click", handleClick);
    boardEl.appendChild(cell);
  });
  winLine.style.width = 0;
}

function handleClick(e) {
  const idx = e.target.dataset.index;
  if (!gameActive || board[idx] !== "") return;

  board[idx] = currentPlayer;
  e.target.textContent = currentPlayer;
  e.target.classList.add(currentPlayer === "X" ? "x" : "o");

  const winCombo = checkWinner(currentPlayer);
  if (winCombo) {
    highlightWinningCells(winCombo);
    showWinLine(winCombo);
    showPopup(currentPlayer === "X" ? "You Won!" : "AI Won!");
    scores[currentPlayer]++;
    updateScores();
    gameActive = false;
    return;
  }

  if (!board.includes("")) {
    showPopup("Draw!");
    scores.Draw++;
    updateScores();
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusEl.textContent = currentPlayer === "X" ? "Your turn (X)" : "AI turn (O)";
  if (!isPvP && currentPlayer === "O") setTimeout(aiMove, 400);
}

function checkWinner(p) {
  return winPatterns.find(combo => combo.every(i => board[i] === p));
}

function highlightWinningCells(combo) {
  const cells = document.querySelectorAll(".cell");
  combo.forEach(i => cells[i].classList.add("win"));
}

function showWinLine(combo) {
  const cells = document.querySelectorAll(".cell");
  const rect = boardEl.getBoundingClientRect();
  const start = cells[combo[0]].getBoundingClientRect();
  const end = cells[combo[2]].getBoundingClientRect();

  const x1 = start.left + start.width / 2 - rect.left;
  const y1 = start.top + start.height / 2 - rect.top;
  const x2 = end.left + end.width / 2 - rect.left;
  const y2 = end.top + end.height / 2 - rect.top;

  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

  winLine.style.top = `${y1}px`;
  winLine.style.left = `${x1}px`;
  winLine.style.transform = `rotate(${angle}deg)`;
  setTimeout(() => (winLine.style.width = `${length}px`), 50);
}

function showPopup(msg) {
  popup.textContent = msg;
  popup.classList.add("show");
  setTimeout(() => popup.classList.remove("show"), 2000);
}

function aiMove() {
  const best = minimax(board, "O").index;
  board[best] = "O";
  const cell = document.querySelectorAll(".cell")[best];
  cell.textContent = "O";
  cell.classList.add("o");

  const winCombo = checkWinner("O");
  if (winCombo) {
    highlightWinningCells(winCombo);
    showWinLine(winCombo);
    showPopup("AI Won!");
    scores.O++;
    updateScores();
    gameActive = false;
    return;
  }

  if (!board.includes("")) {
    showPopup("Draw!");
    scores.Draw++;
    updateScores();
    gameActive = false;
    return;
  }

  currentPlayer = "X";
  statusEl.textContent = "Your turn (X)";
}

function minimax(newBoard, player) {
  const avail = newBoard.map((v, i) => (v === "" ? i : null)).filter(v => v !== null);
  if (checkWinner("X")) return { score: -10 };
  if (checkWinner("O")) return { score: 10 };
  if (avail.length === 0) return { score: 0 };

  const moves = [];
  for (let i = 0; i < avail.length; i++) {
    const move = { index: avail[i] };
    newBoard[avail[i]] = player;
    move.score = player === "O" ? minimax(newBoard, "X").score : minimax(newBoard, "O").score;
    newBoard[avail[i]] = "";
    moves.push(move);
  }

  let bestMove;
  if (player === "O") {
    let bestScore = -Infinity;
    moves.forEach((m, i) => { if (m.score > bestScore) { bestScore = m.score; bestMove = i; } });
  } else {
    let bestScore = Infinity;
    moves.forEach((m, i) => { if (m.score < bestScore) { bestScore = m.score; bestMove = i; } });
  }
  return moves[bestMove];
}

function restartGame() {
  board = Array(9).fill("");
  gameActive = true;
  currentPlayer = aiFirstCheckbox.checked ? "O" : "X";
  createBoard();
  statusEl.textContent = currentPlayer === "X" ? "Your turn (X)" : "AI turn (O)";
  if (currentPlayer === "O" && !isPvP) setTimeout(aiMove, 400);
}

function resetScores() {
  scores = { X: 0, O: 0, Draw: 0 };
  updateScores();
}

function updateScores() {
  document.getElementById("score-x").textContent = `You/X: ${scores.X}`;
  document.getElementById("score-o").textContent = `AI/O: ${scores.O}`;
  document.getElementById("score-draw").textContent = `Draws: ${scores.Draw}`;
}

modePvp.addEventListener("change", () => { isPvP = true; restartGame(); });
modePve.addEventListener("change", () => { isPvP = false; restartGame(); });
restartBtn.addEventListener("click", restartGame);
resetBtn.addEventListener("click", resetScores);

createBoard();

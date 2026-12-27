const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let cells = Array(9).fill("");
let turn = "X";
let over = false;

function render() {
  boardEl.innerHTML = "";
  cells.forEach((mark, i) => {
    const btn = document.createElement("button");
    btn.className = "cell";
    btn.textContent = mark;
    btn.disabled = over || Boolean(mark);
    btn.addEventListener("click", () => {
      cells[i] = turn;
      if (wins.some((line) => line.every((idx) => cells[idx] === turn))) {
        statusEl.textContent = `${turn} wins!`;
        over = true;
      } else if (cells.every(Boolean)) {
        statusEl.textContent = "It's a draw!";
        over = true;
      } else {
        turn = turn === "X" ? "O" : "X";
        statusEl.textContent = `Turn: ${turn}`;
      }
      render();
    });
    boardEl.appendChild(btn);
  });
}

document.getElementById("reset").addEventListener("click", () => {
  cells = Array(9).fill("");
  turn = "X";
  over = false;
  statusEl.textContent = "Turn: X";
  render();
});

render();

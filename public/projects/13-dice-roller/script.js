const die1 = document.getElementById("die-1");
const die2 = document.getElementById("die-2");
const sumEl = document.getElementById("sum");
const modeBtn = document.getElementById("mode");
let twoDice = true;

function rollOnce() { return 1 + Math.floor(Math.random() * 6); }

document.getElementById("roll").addEventListener("click", () => {
  const a = rollOnce();
  const b = twoDice ? rollOnce() : 0;
  die1.textContent = a;
  if (twoDice) die2.textContent = b;
  sumEl.textContent = `Total: ${a + b}`;
});

modeBtn.addEventListener("click", () => {
  twoDice = !twoDice;
  die2.classList.toggle("hidden", !twoDice);
  modeBtn.textContent = twoDice ? "Use 1 Die" : "Use 2 Dice";
  sumEl.textContent = twoDice ? `Total: ${+die1.textContent + +die2.textContent}` : `Total: ${die1.textContent}`;
});

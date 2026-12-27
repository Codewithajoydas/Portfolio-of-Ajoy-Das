const coin = document.getElementById("coin");
const stats = document.getElementById("stats");
let heads = 0, tails = 0;

function update() { stats.textContent = `Heads: ${heads} · Tails: ${tails}`; }

document.getElementById("flip").addEventListener("click", () => {
  const isHeads = Math.random() < 0.5;
  if (isHeads) heads++; else tails++;
  coin.textContent = isHeads ? "HEADS" : "TAILS";
  update();
});

document.getElementById("reset").addEventListener("click", () => {
  heads = 0; tails = 0;
  coin.textContent = "?";
  update();
});

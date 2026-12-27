const choices = ["Rock", "Paper", "Scissors"];
const scoreEl = document.getElementById("score");
const resultEl = document.getElementById("result");
let playerScore = 0, cpuScore = 0;

document.querySelectorAll("button[data-pick]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const user = btn.dataset.pick;
    const cpu = choices[Math.floor(Math.random() * 3)];
    let outcome = "Draw!";
    if (
      (user === "Rock" && cpu === "Scissors") ||
      (user === "Paper" && cpu === "Rock") ||
      (user === "Scissors" && cpu === "Paper")
    ) {
      playerScore++;
      outcome = "You win!";
    } else if (user !== cpu) {
      cpuScore++;
      outcome = "CPU wins!";
    }
    scoreEl.textContent = `You ${playerScore} — ${cpuScore} CPU`;
    resultEl.textContent = `${user} vs ${cpu} → ${outcome}`;
  });
});

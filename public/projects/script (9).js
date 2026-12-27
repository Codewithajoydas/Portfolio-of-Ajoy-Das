let secret = 1 + Math.floor(Math.random() * 100);
let tries = 0;
const form = document.getElementById("form");
const guessInput = document.getElementById("guess");
const feedback = document.getElementById("feedback");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const n = Number(guessInput.value);
  tries++;
  if (n === secret) {
    feedback.textContent = `Spot on! ${secret} in ${tries} ${tries === 1 ? "try" : "tries"}.`;
  } else {
    feedback.textContent = n < secret ? `Too low (try #${tries}).` : `Too high (try #${tries}).`;
  }
  guessInput.select();
});

document.getElementById("new-game").addEventListener("click", () => {
  secret = 1 + Math.floor(Math.random() * 100);
  tries = 0;
  guessInput.value = "";
  feedback.textContent = "New number chosen. Good luck!";
});

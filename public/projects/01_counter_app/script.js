const countOutput = document.getElementById("count-value");
let count = 0;

function updateDisplay() {
  countOutput.textContent = count;
  countOutput.style.color = count < 0 ? "#c0392b" : count > 0 ? "#1e8449" : "#111";
}

document.getElementById("btn-inc").addEventListener("click", () => { count++; updateDisplay(); });
document.getElementById("btn-dec").addEventListener("click", () => { count--; updateDisplay(); });
document.getElementById("btn-reset").addEventListener("click", () => { count = 0; updateDisplay(); });

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp") { count++; updateDisplay(); }
  if (event.key === "ArrowDown") { count--; updateDisplay(); }
  if (event.key.toLowerCase() === "r") { count = 0; updateDisplay(); }
});

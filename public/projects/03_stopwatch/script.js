const readout = document.getElementById("readout");
const toggleBtn = document.getElementById("toggle-btn");
const lapBtn = document.getElementById("lap-btn");
const resetBtn = document.getElementById("reset-btn");
const lapsList = document.getElementById("laps");

let startTime = 0, elapsed = 0, intervalId = null, lapCount = 0;

function formatMs(ms) {
  const centi = Math.floor((ms % 1000) / 10);
  const secs = Math.floor(ms / 1000) % 60;
  const mins = Math.floor(ms / 60000);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(centi).padStart(2, "0")}`;
}

toggleBtn.addEventListener("click", () => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    toggleBtn.textContent = "Resume";
  } else {
    startTime = Date.now() - elapsed;
    intervalId = setInterval(() => {
      elapsed = Date.now() - startTime;
      readout.textContent = formatMs(elapsed);
    }, 30);
    toggleBtn.textContent = "Pause";
    lapBtn.disabled = false;
  }
});

lapBtn.addEventListener("click", () => {
  lapCount++;
  const item = document.createElement("li");
  item.innerHTML = `<span>Lap ${lapCount}</span><span>${formatMs(elapsed)}</span>`;
  lapsList.prepend(item);
});

resetBtn.addEventListener("click", () => {
  clearInterval(intervalId);
  intervalId = null;
  elapsed = 0;
  lapCount = 0;
  readout.textContent = "00:00.00";
  toggleBtn.textContent = "Start";
  lapBtn.disabled = true;
  lapsList.innerHTML = "";
});

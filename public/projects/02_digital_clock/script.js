const timeText = document.getElementById("time-text");
const dateText = document.getElementById("date-text");
const ampmLabel = document.getElementById("ampm");
const modeBtn = document.getElementById("mode-btn");
let use24Hour = true;

function renderClock() {
  const now = new Date();
  const formattedTime = now.toLocaleTimeString("en-US", {
    hour12: !use24Hour,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
  timeText.textContent = formattedTime.replace(/\s?(AM|PM)$/i, "");
  ampmLabel.textContent = use24Hour ? "24H" : (now.getHours() >= 12 ? "PM" : "AM");
  dateText.textContent = now.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
}

modeBtn.addEventListener("click", () => {
  use24Hour = !use24Hour;
  modeBtn.textContent = use24Hour ? "Switch to 12-Hour" : "Switch to 24-Hour";
  renderClock();
});

renderClock();
setInterval(renderClock, 1000);

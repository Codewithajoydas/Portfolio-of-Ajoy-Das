const display = document.getElementById("display");
const secsInput = document.getElementById("secs");
let timer = null;

function format(total) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

document.getElementById("start").addEventListener("click", () => {
  clearInterval(timer);
  let remaining = Math.max(1, Number(secsInput.value) || 60);
  display.textContent = format(remaining);
  timer = setInterval(() => {
    remaining--;
    display.textContent = remaining > 0 ? format(remaining) : "DONE";
    if (remaining <= 0) clearInterval(timer);
  }, 1000);
});

document.getElementById("stop").addEventListener("click", () => {
  clearInterval(timer);
  timer = null;
});

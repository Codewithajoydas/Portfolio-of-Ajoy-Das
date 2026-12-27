const swatch = document.getElementById("swatch");
const hexEl = document.getElementById("hex");
function makeHex() { return "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0").toUpperCase(); }
document.getElementById("gen").addEventListener("click", () => { const c = makeHex(); swatch.style.background = c; hexEl.textContent = c; });
document.getElementById("copy").addEventListener("click", () => navigator.clipboard?.writeText(hexEl.textContent));

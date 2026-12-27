const inp = document.getElementById("inp");
const out = document.getElementById("out");
function compute() {
  const v = inp.value;
  if (!v.trim()) { out.textContent = "Please enter a value."; return; }
  try { out.textContent = (()=>{const [p,r,t]=v.split(',').map(Number);return [p,r,t].some(isNaN)?'Use format: 10000, 8, 2':`SI: ${(p*r*t/100).toFixed(2)} | Total: ${(p+p*r*t/100).toFixed(2)}`})(); }
  catch (err) { out.textContent = "Invalid input."; }
}
document.getElementById("run").addEventListener("click", compute);
inp.addEventListener("keydown", (e) => { if (e.key === "Enter") compute(); });
document.getElementById("clr").addEventListener("click", () => { inp.value = ""; out.textContent = "Result will appear here."; });

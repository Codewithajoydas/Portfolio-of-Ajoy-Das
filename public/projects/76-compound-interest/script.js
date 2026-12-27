const inp = document.getElementById("inp");
const out = document.getElementById("out");
function compute() {
  const v = inp.value;
  if (!v.trim()) { out.textContent = "Please enter a value."; return; }
  try { out.textContent = (()=>{const [p,r,t]=v.split(',').map(Number);if([p,r,t].some(isNaN))return 'Use format: 10000, 8, 3';const tot=p*Math.pow(1+r/100,t);return `CI: ${(tot-p).toFixed(2)} | Total: ${tot.toFixed(2)}`})(); }
  catch (err) { out.textContent = "Invalid input."; }
}
document.getElementById("run").addEventListener("click", compute);
inp.addEventListener("keydown", (e) => { if (e.key === "Enter") compute(); });
document.getElementById("clr").addEventListener("click", () => { inp.value = ""; out.textContent = "Result will appear here."; });

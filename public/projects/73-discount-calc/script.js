const inp = document.getElementById("inp");
const out = document.getElementById("out");
function compute() {
  const v = inp.value;
  if (!v.trim()) { out.textContent = "Please enter a value."; return; }
  try { out.textContent = (()=>{const [p,d]=v.split(',').map(Number);return (isNaN(p)||isNaN(d))?'Use format: 1200, 20':`Final: ${(p*(1-d/100)).toFixed(2)} (Save ${(p*d/100).toFixed(2)})`})(); }
  catch (err) { out.textContent = "Invalid input."; }
}
document.getElementById("run").addEventListener("click", compute);
inp.addEventListener("keydown", (e) => { if (e.key === "Enter") compute(); });
document.getElementById("clr").addEventListener("click", () => { inp.value = ""; out.textContent = "Result will appear here."; });

const inp = document.getElementById("inp");
const out = document.getElementById("out");
function compute() {
  const v = inp.value;
  if (!v.trim()) { out.textContent = "Please enter a value."; return; }
  try { out.textContent = (()=>{const c={};v.toLowerCase().match(/\b\w+\b/g)?.forEach(w=>c[w]=(c[w]||0)+1);const s=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return s?`Top word: "${s[0]}" (${s[1]}x)`:'No words'})(); }
  catch (err) { out.textContent = "Invalid input."; }
}
document.getElementById("run").addEventListener("click", compute);
inp.addEventListener("keydown", (e) => { if (e.key === "Enter") compute(); });
document.getElementById("clr").addEventListener("click", () => { inp.value = ""; out.textContent = "Result will appear here."; });

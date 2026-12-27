const inp = document.getElementById("inp");
const out = document.getElementById("out");
function compute() {
  const v = inp.value;
  if (!v.trim()) { out.textContent = "Please enter a value."; return; }
  try { out.textContent = (()=>{const [w,h]=v.split(',').map(Number);if(!w||!h)return 'Use format: 1920, 1080';const g=(a,b)=>b?g(b,a%b):a;const d=g(w,h);return `${w/d}:${h/d}`})(); }
  catch (err) { out.textContent = "Invalid input."; }
}
document.getElementById("run").addEventListener("click", compute);
inp.addEventListener("keydown", (e) => { if (e.key === "Enter") compute(); });
document.getElementById("clr").addEventListener("click", () => { inp.value = ""; out.textContent = "Result will appear here."; });

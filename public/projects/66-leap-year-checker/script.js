const inp = document.getElementById("inp");
const out = document.getElementById("out");
function compute() {
  const v = inp.value;
  if (!v.trim()) { out.textContent = "Please enter a value."; return; }
  try { out.textContent = (()=>{const y=+v;return (y%4===0&&y%100!==0)||y%400===0?`${y} is a leap year`:`${y} is not a leap year`})(); }
  catch (err) { out.textContent = "Invalid input."; }
}
document.getElementById("run").addEventListener("click", compute);
inp.addEventListener("keydown", (e) => { if (e.key === "Enter") compute(); });
document.getElementById("clr").addEventListener("click", () => { inp.value = ""; out.textContent = "Result will appear here."; });

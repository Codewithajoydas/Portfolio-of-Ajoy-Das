const inp = document.getElementById("inp");
const out = document.getElementById("out");
function compute() {
  const v = inp.value;
  if (!v.trim()) { out.textContent = "Please enter a value."; return; }
  try { out.textContent = (()=>{const a=v.split(',').map(Number).filter(x=>!isNaN(x)).sort((x,y)=>x-y);if(!a.length)return 'Enter numbers';const mean=a.reduce((s,x)=>s+x,0)/a.length;const m=Math.floor(a.length/2);const med=a.length%2?a[m]:(a[m-1]+a[m])/2;return `Mean: ${mean.toFixed(2)} | Median: ${med}`})(); }
  catch (err) { out.textContent = "Invalid input."; }
}
document.getElementById("run").addEventListener("click", compute);
inp.addEventListener("keydown", (e) => { if (e.key === "Enter") compute(); });
document.getElementById("clr").addEventListener("click", () => { inp.value = ""; out.textContent = "Result will appear here."; });

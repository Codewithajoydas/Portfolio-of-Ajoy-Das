document.getElementById("calc").addEventListener("click", () => {
  const bill = +document.getElementById("bill").value || 0;
  const tip = bill * ((+document.getElementById("tip").value || 0) / 100);
  const people = Math.max(1, +document.getElementById("people").value || 1);
  document.getElementById("res").textContent = `Tip: $${tip.toFixed(2)} | Each pays: $${((bill + tip) / people).toFixed(2)}`;
});

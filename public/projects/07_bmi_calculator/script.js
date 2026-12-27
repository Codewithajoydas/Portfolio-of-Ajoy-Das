document.getElementById("calc").addEventListener("click", () => {
  const w = parseFloat(document.getElementById("w").value);
  const h = parseFloat(document.getElementById("h").value) / 100;
  if (!w || !h) return;
  const bmi = w / (h * h);
  const cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese";
  document.getElementById("out").textContent = `${bmi.toFixed(1)} — ${cat}`;
});

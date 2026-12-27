const c = document.getElementById("c"), f = document.getElementById("f"), k = document.getElementById("k");
c.addEventListener("input", () => { const v = parseFloat(c.value); if (isNaN(v)) return; f.value = (v * 9/5 + 32).toFixed(2); k.value = (v + 273.15).toFixed(2); });
f.addEventListener("input", () => { const v = parseFloat(f.value); if (isNaN(v)) return; const cv = (v - 32) * 5/9; c.value = cv.toFixed(2); k.value = (cv + 273.15).toFixed(2); });
k.addEventListener("input", () => { const v = parseFloat(k.value); if (isNaN(v)) return; const cv = v - 273.15; c.value = cv.toFixed(2); f.value = (cv * 9/5 + 32).toFixed(2); });

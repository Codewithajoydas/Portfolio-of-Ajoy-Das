const txt = document.getElementById("txt"), stats = document.getElementById("stats");
txt.addEventListener("input", () => {
  const s = txt.value;
  const words = s.trim() ? s.trim().split(/\s+/).length : 0;
  const sentences = s.trim() ? s.split(/[.!?]+/).filter(x => x.trim()).length : 0;
  stats.textContent = `${words} words · ${s.length} characters · ${sentences} sentences`;
});

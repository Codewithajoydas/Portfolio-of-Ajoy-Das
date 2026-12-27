const KEY = "lab_theme_v1";
const label = document.getElementById("label");
const btn = document.getElementById("toggle");

function apply(isDark) {
  document.body.classList.toggle("dark", isDark);
  label.textContent = `Current theme: ${isDark ? "Dark" : "Light"}`;
  btn.textContent = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
  localStorage.setItem(KEY, isDark ? "dark" : "light");
}

btn.addEventListener("click", () => apply(!document.body.classList.contains("dark")));
apply(localStorage.getItem(KEY) === "dark");

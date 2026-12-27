const form = document.getElementById("form");
const input = document.getElementById("text");
const out = document.getElementById("out");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const raw = input.value.trim();
  const cleaned = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!cleaned) {
    out.textContent = "Enter at least one letter or number.";
    return;
  }
  const reversed = cleaned.split("").reverse().join("");
  out.textContent = cleaned === reversed
    ? `"${raw}" is a palindrome.`
    : `"${raw}" is not a palindrome.`;
});

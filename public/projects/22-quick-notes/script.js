const KEY = "lab_quick_note_v1";
const note = document.getElementById("note");
const statusEl = document.getElementById("status");
let timeoutId = null;

note.value = localStorage.getItem(KEY) || "";

note.addEventListener("input", () => {
  statusEl.textContent = "Saving...";
  clearTimeout(timeoutId);
  timeoutId = setTimeout(() => {
    localStorage.setItem(KEY, note.value);
    statusEl.textContent = "Saved";
  }, 250);
});

document.getElementById("clear").addEventListener("click", () => {
  note.value = "";
  localStorage.removeItem(KEY);
  statusEl.textContent = "Cleared";
});

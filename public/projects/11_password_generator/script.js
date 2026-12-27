const len = document.getElementById("len"), lv = document.getElementById("lv"), out = document.getElementById("out");
const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*_-+";
len.addEventListener("input", () => lv.textContent = len.value);
document.getElementById("gen").addEventListener("click", () => { let p = ""; for (let i = 0; i < +len.value; i++) p += chars[Math.floor(Math.random() * chars.length)]; out.value = p; });
document.getElementById("copy").addEventListener("click", () => navigator.clipboard?.writeText(out.value));

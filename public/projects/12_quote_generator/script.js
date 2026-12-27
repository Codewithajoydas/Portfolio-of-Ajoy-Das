const quotes = [["Simplicity is the soul of efficiency.", "Austin Freeman"],["First, solve the problem. Then, write the code.", "John Johnson"],["Action is the foundational key to all success.", "Pablo Picasso"],["Well done is better than well said.", "Benjamin Franklin"]];
function show() { const [q, a] = quotes[Math.floor(Math.random() * quotes.length)]; document.getElementById("q").textContent = `“${q}”`; document.getElementById("a").textContent = `— ${a}`; }
document.getElementById("next").addEventListener("click", show); show();

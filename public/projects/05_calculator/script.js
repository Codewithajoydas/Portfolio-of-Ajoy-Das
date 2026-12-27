const screen = document.getElementById("screen");
const keypad = document.getElementById("keypad");
const buttons = ["7","8","9","/","4","5","6","*","1","2","3","-","0",".","=","+","C"];
let expression = "";

buttons.forEach((label) => {
  const btn = document.createElement("button");
  btn.textContent = label === "C" ? "Clear" : label;
  if (["/","*","-","+","="].includes(label)) btn.classList.add("op");
  if (label === "C") btn.classList.add("clear");

  btn.addEventListener("click", () => {
    if (label === "C") {
      expression = "";
      screen.textContent = "0";
      return;
    }
    if (label === "=") {
      try {
        const result = Function('"use strict"; return (' + expression + ')')();
        expression = String(Number.isFinite(result) ? Number(result.toFixed(8)) : "Error");
        screen.textContent = expression;
        if (expression === "Error") expression = "";
      } catch {
        screen.textContent = "Error";
        expression = "";
      }
      return;
    }
    expression += label;
    screen.textContent = expression;
  });

  keypad.appendChild(btn);
});

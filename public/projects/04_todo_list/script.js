const STORAGE_KEY = "plain_todo_items_v1";
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const leftCount = document.getElementById("left-count");

let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  list.innerHTML = "";
  todos.forEach((todo, index) => {
    const li = document.createElement("li");
    if (todo.done) li.classList.add("done");
    const span = document.createElement("span");
    span.textContent = todo.text;
    span.addEventListener("click", () => {
      todos[index].done = !todos[index].done;
      saveAndRender();
    });
    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "×";
    del.addEventListener("click", () => {
      todos.splice(index, 1);
      saveAndRender();
    });
    li.append(span, del);
    list.appendChild(li);
  });
  const remaining = todos.filter((t) => !t.done).length;
  leftCount.textContent = `${remaining} left`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ text, done: false });
  input.value = "";
  saveAndRender();
});

saveAndRender();

// TO-DO — состояние задач, фильтр, сохранение

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const error = document.getElementById("form-error");
const list = document.getElementById("tasks");
const empty = document.getElementById("empty");
const counter = document.getElementById("counter");
const clearDone = document.getElementById("clear-done");
const template = document.getElementById("task-template");

const STORAGE_KEY = "todo-tasks";

let tasks = load();
let filter = "all";

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(raw)) {
      return [];
    }
    return raw
      .filter((task) => task && typeof task.text === "string")
      .map((task) => ({ id: String(task.id ?? crypto.randomUUID()), text: task.text, done: Boolean(task.done) }));
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function visibleTasks() {
  if (filter === "active") {
    return tasks.filter((task) => !task.done);
  }
  if (filter === "done") {
    return tasks.filter((task) => task.done);
  }
  return tasks;
}

function updateCounter() {
  const active = tasks.filter((task) => !task.done).length;
  const done = tasks.length - active;

  if (tasks.length === 0) {
    counter.textContent = "Задач нет";
  } else {
    counter.textContent = `Активных: ${active} · Сделанных: ${done}`;
  }

  clearDone.disabled = done === 0;
}

function createTaskNode(task) {
  const node = template.content.firstElementChild.cloneNode(true);
  const checkbox = node.querySelector(".task__checkbox");
  const text = node.querySelector(".task__text");
  const remove = node.querySelector(".task__delete");

  node.dataset.id = task.id;
  text.textContent = task.text;
  checkbox.checked = task.done;
  node.classList.toggle("task--done", task.done);

  checkbox.addEventListener("change", () => {
    task.done = checkbox.checked;
    node.classList.toggle("task--done", task.done);
    save();
    render();
  });

  remove.addEventListener("click", () => {
    tasks = tasks.filter((item) => item.id !== task.id);
    save();
    render();
  });

  return node;
}

function render() {
  const visible = visibleTasks();
  list.replaceChildren(...visible.map(createTaskNode));

  const isEmpty = visible.length === 0;
  empty.hidden = !isEmpty;
  if (isEmpty) {
    empty.textContent = tasks.length === 0
      ? "Пока пусто. Добавьте первую задачу."
      : "В этом фильтре задач нет.";
  }

  document.querySelectorAll(".filter").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  });

  updateCounter();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (!text) {
    error.hidden = false;
    error.textContent = "Введите текст задачи.";
    input.focus();
    return;
  }

  error.hidden = true;
  tasks.unshift({ id: crypto.randomUUID(), text, done: false });
  input.value = "";
  save();
  render();
  input.focus();
});

document.querySelectorAll(".filter").forEach((button) => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    render();
  });
});

clearDone.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  save();
  render();
});

render();

import { addTask, removeTask, toggleTask } from "./tasks.js";

const storageKey = "agent-factory-lab.tasks";
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-title");
const list = document.querySelector("#task-list");
const status = document.querySelector("#status");

let tasks = loadTasks();

function loadTasks() {
  try {
    const stored = localStorage.getItem(storageKey);
    return stored ? JSON.parse(stored) : [];
  } catch {
    status.textContent = "Saved tasks could not be loaded.";
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    status.textContent = "";
  } catch {
    status.textContent = "Tasks could not be saved in this browser.";
  }
}

function render() {
  list.replaceChildren();

  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No tasks yet.";
    list.append(empty);
    return;
  }

  for (const task of tasks) {
    const item = document.createElement("li");
    item.className = "task";
    item.dataset.completed = String(task.completed);

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.textContent = task.completed ? "Reopen" : "Complete";
    toggle.setAttribute("aria-label", `${toggle.textContent}: ${task.title}`);
    toggle.addEventListener("click", () => {
      tasks = toggleTask(tasks, task.id);
      saveTasks();
      render();
    });

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete: ${task.title}`);
    remove.addEventListener("click", () => {
      tasks = removeTask(tasks, task.id);
      saveTasks();
      render();
    });

    item.append(toggle, title, remove);
    list.append(item);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    tasks = addTask(tasks, input.value, crypto.randomUUID());
    saveTasks();
    input.value = "";
    input.focus();
    render();
  } catch (error) {
    status.textContent = error.message;
  }
});

render();

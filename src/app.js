import { initialTasks } from "./data.js";

const taskForm = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskCategorySelect = document.getElementById("task-category");
const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-input");

const STORAGE_KEY = "tasks";

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  const tasks = saved ? JSON.parse(saved) : [...initialTasks];

  // Backward compatibility: add missing priority and dueDate fields
  const today = new Date();
  const defaultDueDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
  const defaultDueDateStr = defaultDueDate.toISOString().split('T')[0];

  const enrichedTasks = tasks.map(task => ({
    ...task,
    priority: task.priority || "Medium",
    dueDate: task.dueDate || defaultDueDateStr
  }));

  // Save enriched tasks back to localStorage to keep it clean
  localStorage.setItem(STORAGE_KEY, JSON.stringify(enrichedTasks));

  return enrichedTasks;
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

let tasks = loadTasks();
let currentEditingTaskId = null;

function enterEditMode(taskId) {
  // Exit previous edit mode if one is active
  if (currentEditingTaskId !== null) {
    exitEditMode();
  }

  currentEditingTaskId = taskId;
  renderTasks();
}

function exitEditMode() {
  currentEditingTaskId = null;
  renderTasks();
}

function confirmEdit(taskId, updates) {
  const task = tasks.find(t => t.id === taskId);
  if (task) {
    Object.assign(task, updates);
    saveTasks();
    exitEditMode();
  }
}

let searchTerm = "";

function renderTasks() {
  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  taskList.innerHTML = "";

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item";

    const leftSide = document.createElement("div");
    leftSide.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const content = document.createElement("div");

    const title = document.createElement("p");
    title.className = task.completed ? "task-title completed" : "task-title";
    title.textContent = task.title;

    const meta = document.createElement("p");
    meta.className = "task-meta";
    meta.textContent = `Category: ${task.category}`;

    const badge = document.createElement("span");
    badge.className = `priority-badge ${task.priority.toLowerCase()}`;
    badge.textContent = task.priority;

    const dueDate = document.createElement("span");
    dueDate.className = "task-due-date";
    dueDate.textContent = `Due: ${task.dueDate}`;

    content.appendChild(title);
    content.appendChild(meta);
    content.appendChild(badge);
    content.appendChild(dueDate);

    leftSide.appendChild(checkbox);
    leftSide.appendChild(content);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    li.appendChild(leftSide);
    li.appendChild(deleteButton);

    taskList.appendChild(li);
  });
}

function addTask(title, category, priority, dueDate) {
  const newTask = {
    id: Date.now(),
    title,
    category,
    completed: false,
    priority,
    dueDate
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();
}

function toggleTask(taskId) {
  tasks = tasks.map((task) =>
    task.id === taskId
      ? { ...task, completed: !task.completed }
      : task
  );

  saveTasks();
  renderTasks();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  const category = taskCategorySelect.value;
  const priority = document.getElementById("task-priority").value;
  const dueDate = document.getElementById("task-due-date").value.trim();

  if (!title) {
    alert("Please enter a task title.");
    return;
  }

  if (!dueDate) {
    alert("Please enter a due date (YYYY-MM-DD).");
    return;
  }

  // Validate due date format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    alert("Please enter a valid date (YYYY-MM-DD).");
    return;
  }

  addTask(title, category, priority, dueDate);
  taskForm.reset();
  // Reset priority to Medium after submission
  document.getElementById("task-priority").value = "Medium";
});

searchInput.addEventListener("input", (event) => {
  searchTerm = event.target.value;
  renderTasks();
});

renderTasks();

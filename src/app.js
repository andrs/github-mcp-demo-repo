import { initialTasks } from "./data.js";

const taskForm = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskCategorySelect = document.getElementById("task-category");
const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-input");

const STORAGE_KEY = "tasks";

function loadTheme() {
  const savedTheme = localStorage.getItem("theme") || "dark";
  applyTheme(savedTheme);
}

function applyTheme(theme) {
  if (theme === "light") {
    document.documentElement.classList.add("light-mode");
  } else {
    document.documentElement.classList.remove("light-mode");
  }
  localStorage.setItem("theme", theme);
}

function toggleTheme() {
  const currentTheme = localStorage.getItem("theme") || "dark";
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(newTheme);
}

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

let filterState = {
  priority: "",
  status: "",
  sortBy: ""
};

function applyFilters(priority, status, sortBy) {
  filterState.priority = priority;
  filterState.status = status;
  filterState.sortBy = sortBy;
  renderTasks();
}

function filterTasks() {
  let filtered = [...tasks];

  // Apply priority filter
  if (filterState.priority) {
    filtered = filtered.filter(t => t.priority === filterState.priority);
  }

  // Apply status filter
  if (filterState.status === "active") {
    filtered = filtered.filter(t => !t.completed);
  } else if (filterState.status === "completed") {
    filtered = filtered.filter(t => t.completed);
  }

  // Apply search filter
  if (searchTerm) {
    filtered = filtered.filter(t =>
      t.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  // Apply sorting
  if (filterState.sortBy === "due-date") {
    filtered.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  } else if (filterState.sortBy === "priority") {
    const priorityOrder = { "High": 0, "Medium": 1, "Low": 2 };
    filtered.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  }

  return filtered;
}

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
  const filteredTasks = filterTasks();

  taskList.innerHTML = "";

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item";

    const leftSide = document.createElement("div");
    leftSide.className = "task-left";

    if (currentEditingTaskId === task.id) {
      // Edit mode: show form fields
      const titleInput = document.createElement("input");
      titleInput.type = "text";
      titleInput.value = task.title;
      titleInput.placeholder = "Task title";

      const categorySelect = document.createElement("select");
      ["General", "Study", "Work", "Personal"].forEach(cat => {
        const option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        option.selected = cat === task.category;
        categorySelect.appendChild(option);
      });

      const prioritySelect = document.createElement("select");
      ["Low", "Medium", "High"].forEach(p => {
        const option = document.createElement("option");
        option.value = p;
        option.textContent = p;
        option.selected = p === task.priority;
        prioritySelect.appendChild(option);
      });

      const dueDateInput = document.createElement("input");
      dueDateInput.type = "text";
      dueDateInput.value = task.dueDate;
      dueDateInput.placeholder = "YYYY-MM-DD";

      const confirmBtn = document.createElement("button");
      confirmBtn.className = "confirm-btn";
      confirmBtn.textContent = "Confirm";
      confirmBtn.addEventListener("click", () => {
        const updates = {
          title: titleInput.value.trim(),
          category: categorySelect.value,
          priority: prioritySelect.value,
          dueDate: dueDateInput.value.trim()
        };
        if (!updates.title) {
          alert("Please enter a task title.");
          return;
        }
        if (!updates.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(updates.dueDate)) {
          alert("Please enter a valid date (YYYY-MM-DD).");
          return;
        }
        confirmEdit(task.id, updates);
      });

      const cancelBtn = document.createElement("button");
      cancelBtn.className = "cancel-btn";
      cancelBtn.textContent = "Cancel";
      cancelBtn.addEventListener("click", () => {
        exitEditMode();
      });

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "edit-mode-actions";
      actionsDiv.appendChild(confirmBtn);
      actionsDiv.appendChild(cancelBtn);

      leftSide.innerHTML = "";
      leftSide.appendChild(titleInput);
      leftSide.appendChild(categorySelect);
      leftSide.appendChild(prioritySelect);
      leftSide.appendChild(dueDateInput);

      li.className = "task-item edit-mode";
      li.appendChild(leftSide);
      li.appendChild(actionsDiv);
    } else {
      // View mode: show task details and action buttons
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

      const editButton = document.createElement("button");
      editButton.className = "edit-btn";
      editButton.textContent = "Edit";
      editButton.addEventListener("click", () => enterEditMode(task.id));

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-btn";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => deleteTask(task.id));

      const actionsDiv = document.createElement("div");
      actionsDiv.style.display = "flex";
      actionsDiv.style.gap = "8px";
      actionsDiv.appendChild(editButton);
      actionsDiv.appendChild(deleteButton);

      li.appendChild(leftSide);
      li.appendChild(actionsDiv);
    }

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

function clearAllTasks() {
  const confirmed = confirm("Are you sure you want to delete all tasks? This cannot be undone.");
  if (confirmed) {
    tasks = [];
    saveTasks();
    filterState = { priority: "", status: "", sortBy: "" };
    document.getElementById("filter-priority").value = "";
    document.getElementById("filter-status").value = "";
    document.getElementById("sort-by").value = "";
    searchTerm = "";
    document.getElementById("search-input").value = "";
    renderTasks();
  }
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

const filterPrioritySelect = document.getElementById("filter-priority");
const filterStatusSelect = document.getElementById("filter-status");
const sortBySelect = document.getElementById("sort-by");

filterPrioritySelect.addEventListener("change", (event) => {
  applyFilters(event.target.value, filterState.status, filterState.sortBy);
});

filterStatusSelect.addEventListener("change", (event) => {
  applyFilters(filterState.priority, event.target.value, filterState.sortBy);
});

sortBySelect.addEventListener("change", (event) => {
  applyFilters(filterState.priority, filterState.status, event.target.value);
});

document.getElementById("clear-all-btn").addEventListener("click", clearAllTasks);

renderTasks();

loadTheme();

document.getElementById("theme-toggle").addEventListener("click", toggleTheme);

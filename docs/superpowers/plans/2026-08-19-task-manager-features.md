# Task Manager Enhanced Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement six new features for TaskBoard Lite: inline editing, priority levels, due dates, filtering/sorting, clear all, and dark mode—all persisted in localStorage with zero external dependencies.

**Architecture:** Progressive enhancement in four phases: (1) data model + backward compatibility, (2) form + task creation, (3) rendering + inline editing, (4) filtering + dark mode. Each phase produces testable, working software. Changes are localized to `src/app.js` and `src/styles.css` with minimal HTML updates.

**Tech Stack:** Vanilla JavaScript, HTML5, CSS3 (variables for theming), localStorage API. No build tools, frameworks, or external libraries.

**Spec:** `docs/superpowers/specs/2026-08-19-task-manager-features-design.md`

## Global Constraints

- **No external libraries:** Vanilla JS/HTML/CSS only
- **Storage:** localStorage only (keys: `"tasks"`, `"theme"`)
- **Priority values:** "Low" | "Medium" | "High"
- **Due date format:** ISO 8601 (YYYY-MM-DD)
- **Backward compatibility:** Tasks without priority/dueDate get defaults (priority: "Medium", dueDate: today + 7 days)
- **localStorage theme key:** `"theme"` with values `"dark"` | `"light"`
- **Default theme:** "dark"

---

## File Structure

| File | Responsibility |
|------|---|
| `src/app.js` | Core logic: data loading, task CRUD, filtering, theming, event handling |
| `src/styles.css` | Styling: CSS variables, dark/light themes, component styles (badges, filters, edit mode) |
| `index.html` | Markup: theme toggle, form inputs (priority, due date), filter controls, clear button |

---

## Phase 1: Data Model & Backward Compatibility

### Task 1: Update loadTasks() for Backward Compatibility

**Files:**
- Modify: `src/app.js` (loadTasks function)

**Interfaces:**
- Consumes: localStorage["tasks"] (old format without priority/dueDate)
- Produces: Array of task objects with all fields populated (priority, dueDate added to old tasks)

- [ ] **Step 1: Write test logic for backward compatibility**

In your head: If a task from localStorage lacks `priority` or `dueDate`, the function should add them with sensible defaults.

- [ ] **Step 2: Update loadTasks() to handle missing fields**

Replace the existing `loadTasks()` function in `src/app.js`:

```javascript
function loadTasks() {
  const saved = localStorage.getItem("tasks");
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
  localStorage.setItem("tasks", JSON.stringify(enrichedTasks));
  
  return enrichedTasks;
}
```

- [ ] **Step 3: Test manually in browser**

Open the app in a browser (run `npm start` if not running), open DevTools → Application → localStorage, and verify that old tasks without priority/dueDate now have defaults after page load.

- [ ] **Step 4: Commit**

```bash
git add src/app.js
git commit -m "feat: add backward compatibility for priority and dueDate fields

Update loadTasks() to assign default priority ('Medium') and dueDate 
(7 days from today) to existing tasks that lack these fields. Save 
enriched tasks back to localStorage.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"
```

---

## Phase 2: Form & Task Creation

### Task 2: Add Priority & Due Date Inputs to HTML Form

**Files:**
- Modify: `index.html` (task-form section)

**Interfaces:**
- Consumes: None
- Produces: Two new form inputs with IDs `task-priority` and `task-due-date` available for JavaScript to reference

- [ ] **Step 1: Add priority dropdown to form**

In `index.html`, find the task form section and add after the category select:

```html
<label for="task-priority">Priority</label>
<select id="task-priority" name="taskPriority">
  <option value="Low">Low</option>
  <option value="Medium" selected>Medium</option>
  <option value="High">High</option>
</select>
```

- [ ] **Step 2: Add due date input to form**

Add after the priority select:

```html
<label for="task-due-date">Due Date</label>
<input
  id="task-due-date"
  name="taskDueDate"
  type="text"
  placeholder="YYYY-MM-DD"
/>
```

- [ ] **Step 3: Verify HTML structure in browser**

Run `npm start`, open the app, and verify both new inputs appear in the form.

- [ ] **Step 4: Commit**

```bash
git add index.html
git commit -m "feat: add priority and due date inputs to task form

Add dropdown for priority (Low/Medium/High) and text input for due date 
(YYYY-MM-DD format) to the 'Add a Task' form.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"
```

---

### Task 3: Update Form Submission to Capture New Fields

**Files:**
- Modify: `src/app.js` (form submit event listener and addTask function)

**Interfaces:**
- Consumes: Form inputs: `#task-title`, `#task-category`, `#task-priority`, `#task-due-date`
- Produces: Tasks with priority and dueDate fields in addTask() calls

- [ ] **Step 1: Update addTask() signature**

Find the current `addTask(title, category)` function and update it:

```javascript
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
```

- [ ] **Step 2: Update form submit handler**

Find the form submit event listener (around line 100 in app.js) and update it:

```javascript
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
```

- [ ] **Step 3: Test form submission**

In browser, fill out the form with all fields including priority and due date, click "Add Task", and verify the task appears in the list.

- [ ] **Step 4: Commit**

```bash
git add src/app.js
git commit -m "feat: capture priority and due date on form submission

Update addTask() to accept priority and dueDate parameters. Update form 
submit handler to read these values, validate due date format, and pass 
to addTask().

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"
```

---

## Phase 3: Rendering & Inline Editing

### Task 4: Update renderTasks() to Display Priority Badges and Due Dates

**Files:**
- Modify: `src/app.js` (renderTasks function and CSS classes)
- Modify: `src/styles.css` (new styles for priority badge and due date)

**Interfaces:**
- Consumes: tasks array with priority and dueDate fields
- Produces: Rendered task items showing priority badge and due date

- [ ] **Step 1: Add CSS styles for priority badges and due date**

Add to `src/styles.css`:

```css
.priority-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.priority-badge.high {
  background: #ef4444;
  color: white;
}

.priority-badge.medium {
  background: #f59e0b;
  color: white;
}

.priority-badge.low {
  background: #94a3b8;
  color: white;
}

.task-due-date {
  display: inline-block;
  margin-left: 12px;
  font-size: 14px;
  color: #94a3b8;
}
```

- [ ] **Step 2: Update renderTasks() to include priority and due date in each task item**

Find the `renderTasks()` function. Update the part where it creates the task item HTML:

Replace this section:
```javascript
const meta = document.createElement("p");
meta.className = "task-meta";
meta.textContent = `Category: ${task.category}`;

content.appendChild(title);
content.appendChild(meta);
```

With this:
```javascript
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
```

- [ ] **Step 3: Test rendering in browser**

In browser, verify that existing tasks now show priority badges (colored) and due dates.

- [ ] **Step 4: Commit**

```bash
git add src/app.js src/styles.css
git commit -m "feat: display priority badges and due dates in task list

Update renderTasks() to show priority badge (colored by level) and due 
date for each task. Add CSS styles for badge colors.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"
```

---

### Task 5: Add Inline Edit Mode State & Functions

**Files:**
- Modify: `src/app.js` (add edit state and functions)

**Interfaces:**
- Consumes: tasks array, task IDs
- Produces: `enterEditMode(taskId)`, `exitEditMode()`, `confirmEdit(taskId)` functions; `currentEditingTaskId` state variable

- [ ] **Step 1: Add edit state tracking and edit functions to app.js**

Add near the top of `src/app.js` after the `let tasks = loadTasks();` line:

```javascript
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
```

- [ ] **Step 2: Test that functions exist and can be called**

In browser DevTools console, run:
```javascript
enterEditMode(tasks[0].id);
console.log(currentEditingTaskId);
exitEditMode();
```

Verify the edit state changes without errors.

- [ ] **Step 3: Commit**

```bash
git add src/app.js
git commit -m "feat: add inline edit mode state and functions

Add currentEditingTaskId state tracking and three functions: 
enterEditMode(), exitEditMode(), confirmEdit(). These manage transitions 
between view and edit modes.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"
```

---

### Task 6: Update renderTasks() to Support Inline Edit Mode

**Files:**
- Modify: `src/app.js` (renderTasks function)
- Modify: `src/styles.css` (edit mode styles)

**Interfaces:**
- Consumes: tasks array, currentEditingTaskId state
- Produces: Task items that render as edit forms when in edit mode

- [ ] **Step 1: Add CSS styles for edit mode**

Add to `src/styles.css`:

```css
.task-item.edit-mode {
  flex-direction: column;
  align-items: stretch;
}

.edit-mode .task-left {
  flex-direction: column;
  width: 100%;
}

.edit-mode input,
.edit-mode select {
  width: 100%;
  padding: 8px;
  margin-bottom: 8px;
  border-radius: 8px;
  border: 1px solid #334155;
  background: #0b1220;
  color: #e2e8f0;
}

.edit-mode-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.edit-mode-actions button {
  padding: 8px 12px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.confirm-btn {
  background: #10b981;
  color: white;
}

.cancel-btn {
  background: #6b7280;
  color: white;
}
```

- [ ] **Step 2: Update renderTasks() to conditionally render edit mode**

In `renderTasks()`, find where each task item (li) is created. Update the section that builds the task HTML:

Replace the entire section where Edit/Delete buttons are created with:

```javascript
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
  // View mode: show edit and delete buttons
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
```

Also add CSS for the edit button:

```css
.edit-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 8px;
  background: #3b82f6;
  color: white;
  cursor: pointer;
  font-weight: 600;
}
```

- [ ] **Step 3: Test inline editing in browser**

In browser, click "Edit" on a task, modify fields, click "Confirm", verify changes save and persist. Test "Cancel" to discard changes.

- [ ] **Step 4: Commit**

```bash
git add src/app.js src/styles.css
git commit -m "feat: implement inline task editing with form mode

Update renderTasks() to show edit form when a task is in edit mode. 
Form includes title, category, priority, and due date fields with 
Confirm/Cancel buttons. Edit mode switches between tasks automatically.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"
```

---

## Phase 4: Filtering, Sorting, Clear All & Dark Mode

### Task 7: Add Filter Controls HTML & JavaScript State

**Files:**
- Modify: `index.html` (add filter controls)
- Modify: `src/app.js` (add filter state)

**Interfaces:**
- Consumes: None initially
- Produces: Filter control elements in DOM; `filterState` object with priority, status, sortBy properties

- [ ] **Step 1: Add filter controls to index.html**

Find the tasks section (where `<ul id="task-list">` is) and add before it:

```html
<div class="filter-controls">
  <label for="filter-priority">Priority:</label>
  <select id="filter-priority">
    <option value="">All</option>
    <option value="Low">Low</option>
    <option value="Medium">Medium</option>
    <option value="High">High</option>
  </select>

  <label for="filter-status">Status:</label>
  <select id="filter-status">
    <option value="">All</option>
    <option value="active">Active</option>
    <option value="completed">Completed</option>
  </select>

  <label for="sort-by">Sort By:</label>
  <select id="sort-by">
    <option value="">None</option>
    <option value="due-date">Due Date (earliest first)</option>
    <option value="priority">Priority (High → Low)</option>
  </select>
</div>
```

- [ ] **Step 2: Add filter state to src/app.js**

Add after the edit state variables:

```javascript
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
```

- [ ] **Step 3: Verify filter controls appear in browser**

Run `npm start`, check that three filter dropdowns appear above task list.

- [ ] **Step 4: Commit**

```bash
git add index.html src/app.js
git commit -m "feat: add filter control UI and state management

Add filter control dropdowns (priority, status, sort) above task list. 
Add filterState object to track current filter selections and 
applyFilters() function to update state and re-render.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"
```

---

### Task 8: Implement Filtering & Sorting Logic

**Files:**
- Modify: `src/app.js` (filterTasks function and renderTasks updates)

**Interfaces:**
- Consumes: tasks array, filterState object, searchTerm variable
- Produces: `filterTasks()` function that returns filtered/sorted array; renderTasks() applies filters

- [ ] **Step 1: Add filterTasks() function**

Add to `src/app.js`:

```javascript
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
```

- [ ] **Step 2: Update renderTasks() to use filterTasks()**

In `renderTasks()`, replace the line `const filteredTasks = tasks.filter(...)` with:

```javascript
const filteredTasks = filterTasks();
```

- [ ] **Step 3: Add event listeners to filter dropdowns**

Add after the search input event listener:

```javascript
document.getElementById("filter-priority").addEventListener("change", (e) => {
  applyFilters(e.target.value, filterState.status, filterState.sortBy);
});

document.getElementById("filter-status").addEventListener("change", (e) => {
  applyFilters(filterState.priority, e.target.value, filterState.sortBy);
});

document.getElementById("sort-by").addEventListener("change", (e) => {
  applyFilters(filterState.priority, filterState.status, e.target.value);
});
```

- [ ] **Step 4: Test filtering in browser**

In browser, select different filter combinations (priority, status, sort) and verify task list updates correctly.

- [ ] **Step 5: Commit**

```bash
git add src/app.js
git commit -m "feat: implement filtering and sorting logic

Add filterTasks() function that applies priority, status, and search 
filters, plus sorting by due date or priority. Update renderTasks() to 
use filtered results. Connect filter dropdowns to applyFilters().

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"
```

---

### Task 9: Add Clear All Tasks Button

**Files:**
- Modify: `index.html` (add clear button)
- Modify: `src/app.js` (add clearAllTasks function and listener)
- Modify: `src/styles.css` (style clear button)

**Interfaces:**
- Consumes: tasks array
- Produces: "Clear All Tasks" button; `clearAllTasks()` function

- [ ] **Step 1: Add clear all button to HTML**

In `index.html`, find the form section and add at the end (before closing form or after):

```html
<button type="button" id="clear-all-btn" class="clear-all-btn">Clear All Tasks</button>
```

- [ ] **Step 2: Add CSS styling for clear button**

Add to `src/styles.css`:

```css
.clear-all-btn {
  width: 100%;
  padding: 10px 14px;
  margin-top: 16px;
  border: none;
  border-radius: 10px;
  background: #dc2626;
  color: white;
  cursor: pointer;
  font-weight: 600;
}

.clear-all-btn:hover {
  background: #b91c1c;
}
```

- [ ] **Step 3: Add clearAllTasks() function**

Add to `src/app.js`:

```javascript
function clearAllTasks() {
  const confirmed = confirm("Are you sure you want to delete all tasks? This cannot be undone.");
  if (confirmed) {
    tasks = [];
    saveTasks();
    filterState = { priority: "", status: "", sortBy: "" };
    document.getElementById("filter-priority").value = "";
    document.getElementById("filter-status").value = "";
    document.getElementById("sort-by").value = "";
    renderTasks();
  }
}
```

- [ ] **Step 4: Add event listener to clear button**

Add after other event listeners:

```javascript
document.getElementById("clear-all-btn").addEventListener("click", clearAllTasks);
```

- [ ] **Step 5: Test clear all in browser**

In browser, click "Clear All Tasks", confirm the dialog, verify all tasks are deleted and filters reset.

- [ ] **Step 6: Commit**

```bash
git add index.html src/app.js src/styles.css
git commit -m "feat: add clear all tasks functionality

Add 'Clear All Tasks' button with confirmation dialog. Implement 
clearAllTasks() function that removes all tasks, saves to localStorage, 
and resets filter state.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"
```

---

### Task 10: Add Dark Mode Toggle & CSS Variables

**Files:**
- Modify: `index.html` (add theme toggle button)
- Modify: `src/app.js` (add theme functions and listener)
- Modify: `src/styles.css` (add CSS variables and light mode styles)

**Interfaces:**
- Consumes: localStorage["theme"]
- Produces: Theme toggle button; `loadTheme()`, `applyTheme(theme)`, `toggleTheme()` functions; CSS variables

- [ ] **Step 1: Add CSS variables for theming**

At the top of `src/styles.css`, add before any other rules:

```css
:root {
  --bg-primary: #0f172a;
  --bg-secondary: #111827;
  --text-primary: #e2e8f0;
  --text-muted: #94a3b8;
  --border-color: #1f2937;
  --card-border: #273449;
  --input-bg: #0b1220;
  --input-border: #334155;
}

html.light-mode {
  --bg-primary: #f8fafc;
  --bg-secondary: #ffffff;
  --text-primary: #0f172a;
  --text-muted: #64748b;
  --border-color: #e2e8f0;
  --card-border: #e5e7eb;
  --input-bg: #f3f4f6;
  --input-border: #d1d5db;
}
```

- [ ] **Step 2: Update existing CSS to use variables**

Replace hardcoded colors in `src/styles.css` with variables:

- `background: #0f172a;` → `background: var(--bg-primary);`
- `color: #e2e8f0;` → `color: var(--text-primary);`
- `background: #111827;` → `background: var(--bg-secondary);`
- `border: 1px solid #1f2937;` → `border: 1px solid var(--border-color);`
- `color: #94a3b8;` → `color: var(--text-muted);`
- `background: #0b1220;` → `background: var(--input-bg);`
- `border: 1px solid #334155;` → `border: 1px solid var(--input-border);`
- `border: 1px solid #273449;` → `border: 1px solid var(--card-border);`

(Search and replace systematically through the file.)

- [ ] **Step 3: Add theme toggle button to HTML header**

In `index.html`, find the header section and add a button in the header div:

```html
<button id="theme-toggle" class="theme-toggle" aria-label="Toggle dark/light mode">🌙</button>
```

Position it at the top-right of the header.

- [ ] **Step 4: Add CSS for theme toggle button**

Add to `src/styles.css`:

```css
.theme-toggle {
  position: absolute;
  top: 20px;
  right: 20px;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 8px 12px;
  cursor: pointer;
  font-size: 20px;
  color: var(--text-primary);
}

.theme-toggle:hover {
  background: var(--bg-secondary);
}

html.light-mode .theme-toggle::before {
  content: "☀️";
  position: absolute;
}
```

- [ ] **Step 5: Add theme functions to src/app.js**

Add near initialization:

```javascript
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
```

- [ ] **Step 6: Call loadTheme() on page load and add event listener**

After all other initialization code (after `renderTasks()`), add:

```javascript
loadTheme();

document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
```

- [ ] **Step 7: Test dark/light mode toggle in browser**

In browser, click the theme toggle button, verify colors change instantly. Reload page, verify saved theme persists.

- [ ] **Step 8: Commit**

```bash
git add index.html src/app.js src/styles.css
git commit -m "feat: implement dark/light mode with persistence

Add CSS variables for theme colors. Create light mode palette. Add theme 
toggle button in header. Implement loadTheme(), applyTheme(), toggleTheme() 
functions. Persist theme preference to localStorage.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"
```

---

## Phase 5: Final Testing & Refinement

### Task 11: Integration Testing & Bug Fixes

**Files:**
- Modify as needed: `src/app.js`, `src/styles.css`, `index.html`

**Interfaces:**
- Consumes: All implemented features
- Produces: Bug-free, fully integrated task manager

- [ ] **Step 1: Manual end-to-end test workflow**

Test the complete user journey:
1. Add a new task with all fields (title, category, priority, due date)
2. Verify it appears with correct priority badge and due date
3. Edit the task (click Edit, change fields, Confirm)
4. Verify changes persist to localStorage
5. Apply filters (priority, status, sort) and verify results
6. Search for a task while filters are active
7. Toggle dark/light mode and verify styling
8. Reload page and verify all data and theme preference persist
9. Click "Clear All Tasks", confirm, verify all deleted

- [ ] **Step 2: Test edge cases**

- Add task with very long title
- Add task with due date far in the future
- Edit task to change priority multiple times
- Apply conflicting filters (e.g., High priority + Completed status with no matching tasks)
- Verify "No tasks" message appears
- Toggle theme rapidly, verify no glitches
- Open DevTools, check localStorage keys and values

- [ ] **Step 3: Fix any bugs found**

Document any issues, debug, and fix. Examples of common issues:
- CSS variables not applying to all elements (search for hardcoded colors)
- Filter logic excluding correct tasks (test combinations)
- Theme not persisting (check localStorage read/write)
- Edit mode not exiting on confirm
- Due date validation failing for valid dates

- [ ] **Step 4: Verify localStorage structure**

In browser DevTools → Application → localStorage:
- Key `"tasks"`: Should contain JSON array of objects with id, title, category, completed, priority, dueDate
- Key `"theme"`: Should contain "dark" or "light"

- [ ] **Step 5: Commit any fixes**

```bash
git add .
git commit -m "fix: resolve integration issues and edge cases

[Describe specific fixes made, e.g., 'Fix CSS variable not applying to 
select inputs', 'Correct filter logic for completed tasks', etc.]

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>"
```

- [ ] **Step 6: Final verification**

Run `npm start`, open app in browser, perform all workflows once more. Verify all six features work as specified.

---

## Spec Coverage Checklist

- ✅ **Data Model:** Tasks have priority and dueDate; backward compatibility applied
- ✅ **Task Creation:** Form captures priority and due date; validation enforced
- ✅ **Task Editing:** Inline mode with Confirm/Cancel
- ✅ **Filtering:** Priority and Status filters working
- ✅ **Sorting:** Due date and Priority sorting working
- ✅ **Clear All:** Button with confirmation dialog
- ✅ **Dark Mode:** Toggle button, theme persistence, CSS variables
- ✅ **localStorage:** All data persisted under "tasks" and "theme" keys
- ✅ **No dependencies:** Vanilla JS/HTML/CSS only
- ✅ **Backward compatibility:** Old tasks receive defaults on load

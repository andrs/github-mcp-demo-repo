# Task Manager Enhanced Features Design
**Date:** 2026-08-19  
**Scope:** Add six new features to TaskBoard Lite: inline task editing, required priority levels, required due dates, filtering/sorting, clear all functionality, and dark mode with persistence.

---

## Executive Summary

TaskBoard Lite will evolve from a simple task creation and completion tracker into a full-featured task manager. The six features expand the data model, UI complexity, and user workflows while maintaining zero external dependencies and localStorage-only persistence. Implementation focuses on backward compatibility (gracefully handling tasks without priority/due date) and smooth inline editing UX.

---

## 1. Requirements

### Functional Requirements

#### 1.1 Task Data Model
- **New Fields:** Each task must now include:
  - `priority` (string: "Low" | "Medium" | "High") — **required**
  - `dueDate` (string: ISO 8601 format "YYYY-MM-DD") — **required**
- **Backward Compatibility:** Existing tasks in localStorage without these fields must be assigned defaults on load (priority: "Medium", dueDate: 7 days from today)
- **Storage:** All tasks persisted in localStorage under key `"tasks"`

#### 1.2 Task Creation
- Form now requires three additional inputs: Priority (dropdown), Due Date (text input with format hint)
- Validation: due date must be a valid ISO date; priority must be one of the three values
- On submission, task is created with all six fields and immediately saved to localStorage

#### 1.3 Task Editing (Inline Mode)
- User clicks "Edit" button on a task → task item transitions to edit mode
- Edit mode shows editable fields for: title, category, priority, due date
- Two action buttons replace Edit/Delete: "Confirm" and "Cancel"
- Confirm saves changes to localStorage and exits edit mode
- Cancel discards changes and returns to view mode
- Only one task can be in edit mode at a time; editing another task auto-cancels the previous one

#### 1.4 Task Filtering & Sorting
- **Filter Controls** above task list with three dropdowns:
  - **Priority Filter:** All | Low | Medium | High
  - **Status Filter:** All | Active (uncompleted) | Completed
  - **Sort By:** Due Date (earliest first) | Priority (High → Low) | None (default insertion order)
- Filters are applied in-memory without modifying localStorage
- Search functionality remains (combines with filters)

#### 1.5 Clear All Tasks
- Button in the form section labeled "Clear All Tasks"
- On click, shows a confirmation prompt: "Are you sure you want to delete all tasks? This cannot be undone."
- On confirm, removes all tasks from both memory and localStorage
- No undo; action is permanent

#### 1.6 Dark Mode
- Toggle button in the app header (sun/moon icon or text toggle)
- Two themes: "dark" (current blue/slate palette) and "light" (new, light background with dark text)
- User's theme preference is saved to localStorage under key `"theme"`
- On page load, applies saved theme; defaults to "dark" if not set
- Toggle button reflects current theme and allows instant switching

### Non-Functional Requirements
- **No External Libraries:** Vanilla JavaScript, HTML, CSS only
- **Backward Compatibility:** Must handle old tasks without priority/dueDate fields
- **localStorage Only:** No server, no session storage
- **Performance:** All filtering/sorting must be instant (in-memory, <100ms even with 1000 tasks)
- **Accessibility:** Semantic HTML, ARIA labels for new controls
- **Responsive:** Existing responsive design maintained; new controls adapt to mobile

---

## 2. Data Model

### 2.1 Task Object Structure
```javascript
{
  id: number,                    // timestamp or incremented number (existing)
  title: string,                 // (existing)
  category: string,              // (existing)
  completed: boolean,            // (existing)
  priority: "Low" | "Medium" | "High",  // NEW, required
  dueDate: "YYYY-MM-DD"          // NEW, required, ISO format
}
```

### 2.2 localStorage Schema
```javascript
// Key: "tasks" → Value: JSON array of task objects
localStorage["tasks"] = JSON.stringify([
  { id: 1, title: "...", category: "Work", completed: false, priority: "High", dueDate: "2026-08-25" },
  // ...
])

// Key: "theme" → Value: "dark" | "light"
localStorage["theme"] = "dark"
```

### 2.3 Backward Compatibility
When loading tasks, if a task lacks `priority` or `dueDate`:
- Set `priority` to "Medium" (default)
- Set `dueDate` to 7 days from today (ISO format)
- Save the corrected array back to localStorage

---

## 3. UI/UX Design

### 3.1 Layout (No Changes to Core Structure)
- Header: Add dark mode toggle button (positioned top-right or next to title)
- Left Panel (Add a Task form): Add Priority and Due Date inputs
- Left Panel (Below form): Add "Clear All Tasks" button
- Right Panel (Task List): Add filter/sort controls above the list
- Right Panel (Each task item): Expand to show priority badge and due date; add Edit button

### 3.2 Form Section (Left Panel)

**Add a Task Form:**
```
[Task title input]
[Category dropdown: General | Study | Work | Personal]
[Priority dropdown: Low | Medium | High]  ← NEW
[Due Date input: placeholder "YYYY-MM-DD"]  ← NEW
[Add Task button]

[Clear All Tasks button] ← NEW
```

**Clear All Tasks Button:**
- Red background (destructive action)
- On click: show confirmation dialog
- If confirmed: delete all tasks, clear search/filters, refresh view

### 3.3 Task List Section (Right Panel)

**Filter Controls (above list):**
```
[Priority: ▼] [Status: ▼] [Sort By: ▼]
```
- Each dropdown updates the display immediately
- All filter combinations are valid (e.g., "High priority + Active + Sort by Due Date")

**Task Item (View Mode):**
```
┌─────────────────────────────────────────┐
│ ☑ Task Title                    [HIGH]  │
│    Category: Work │ Due: 2026-08-25    │
│                              [Edit][Delete]  │
└─────────────────────────────────────────┘
```

**Task Item (Edit Mode):**
```
┌─────────────────────────────────────────┐
│ ☐ [Task title input]                   │
│    [Category dropdown] [Priority dropdown] │
│    [Due Date input: YYYY-MM-DD]         │
│                          [Confirm][Cancel]  │
└─────────────────────────────────────────┘
```

### 3.4 Header Section

**Dark Mode Toggle:**
- Position: Top-right of header (or next to title)
- Icon: Sun (light mode) / Moon (dark mode), or text "Light" / "Dark"
- On click: toggle theme, update CSS, save preference to localStorage

### 3.5 Styling Details

**Priority Badge Colors:**
- Low: Gray (#94a3b8 or similar)
- Medium: Orange (#f59e0b or similar)
- High: Red (#ef4444, same as delete button)

**Dark Mode Palette (existing):**
- Background: #0f172a
- Card background: #111827
- Text: #e2e8f0
- Muted text: #94a3b8

**Light Mode Palette (new):**
- Background: #f8fafc or #ffffff
- Card background: #ffffff or #f1f5f9
- Text: #0f172a or #1e293b
- Muted text: #64748b
- Borders: #e2e8f0

---

## 4. Technical Implementation

### 4.1 src/app.js Refactoring

**Initialization:**
- `loadTheme()` — reads localStorage["theme"], applies CSS
- `loadTasks()` — loads tasks, applies backward compatibility (add missing priority/dueDate)
- Initialize filter state: `{ priority: null, status: null, sortBy: null }`

**Core Functions (Expanded):**
- `addTask(title, category, priority, dueDate)` — create task with all fields, save to localStorage
- `editTask(taskId, updates)` — modify task fields, save to localStorage
- `deleteTask(taskId)` — remove task, save to localStorage
- `clearAllTasks()` — prompt user, delete all tasks, reset filters, render
- `toggleTask(taskId)` — toggle completed status, save (existing, no change)

**Filtering & Sorting:**
- `filterTasks()` — apply all active filters and sorting to tasks array (returns filtered copy)
- `applyFilters(priority, status, sortBy)` — update filter state, re-render
- `renderTasks()` — call filterTasks(), render filtered array (refactored for efficiency)

**Theming:**
- `applyTheme(theme)` — add/remove CSS classes to body or html element
- `toggleTheme()` — switch between "dark" and "light", save to localStorage, apply
- `loadTheme()` — read localStorage, apply on page load

**Inline Editing:**
- `enterEditMode(taskId)` — convert task item to edit form, populate with current values
- `exitEditMode()` — cancel edit, revert to view mode
- `confirmEdit(taskId)` — save changes via editTask(), exit edit mode
- Global state: `currentEditingTaskId = null` to ensure only one task in edit at a time

**Event Listeners:**
- Form submit: capture title, category, priority, due date; call addTask()
- Filter dropdowns: call applyFilters() on change
- Edit button: call enterEditMode()
- Confirm button (in edit mode): call confirmEdit()
- Cancel button (in edit mode): call exitEditMode()
- Dark mode toggle: call toggleTheme()
- Clear All button: show confirmation, call clearAllTasks()
- Search input: update searchTerm, call renderTasks() (existing, no change)

### 4.2 src/styles.css Refactoring

**CSS Variables (for easy theming):**
```css
:root {
  --bg-primary: #0f172a;
  --bg-secondary: #111827;
  --text-primary: #e2e8f0;
  --text-muted: #94a3b8;
  --border-color: #1f2937;
  --accent: #3b82f6;
  --danger: #ef4444;
  --priority-high: #ef4444;
  --priority-medium: #f59e0b;
  --priority-low: #94a3b8;
}

html.light-mode {
  --bg-primary: #f8fafc;
  --bg-secondary: #ffffff;
  --text-primary: #0f172a;
  --text-muted: #64748b;
  --border-color: #e2e8f0;
  --accent: #3b82f6;
  --danger: #ef4444;
  --priority-high: #dc2626;
  --priority-medium: #d97706;
  --priority-low: #6b7280;
}
```

**New Styles:**
- `.priority-badge` — display priority with background color
- `.due-date-display` — show due date with calendar icon or visual indicator
- `.edit-mode` — conditional styles for task item in edit mode
- `.filter-controls` — style for filter dropdown group
- `.theme-toggle` — style for dark mode button
- `.confirmation-dialog` — modal/overlay styles for confirmation prompts

### 4.3 index.html Minimal Changes

**Header:**
- Add theme toggle button next to title

**Form Section:**
- Add Priority dropdown: `<select id="task-priority">` with options Low/Medium/High
- Add Due Date input: `<input id="task-due-date" type="text" placeholder="YYYY-MM-DD">`
- Add Clear All button: `<button id="clear-all-btn">Clear All Tasks</button>`

**Task List Section:**
- Add filter controls container above task list
- Update task item HTML to include priority badge and due date display
- Task item will conditionally render either view mode or edit mode

---

## 5. User Workflows

### 5.1 Creating a Task
1. User fills form: title, category, priority, due date
2. Clicks "Add Task"
3. Task is validated and created with all six fields
4. Task appears at top of filtered/sorted list
5. Task is saved to localStorage

### 5.2 Editing a Task
1. User clicks "Edit" on a task
2. Task item transitions to edit mode (all fields become editable)
3. User modifies one or more fields
4. User clicks "Confirm"
5. Changes are saved to localStorage and task returns to view mode
6. If user clicks "Cancel", changes are discarded

### 5.3 Filtering & Sorting
1. User selects priority filter (e.g., "High")
2. List immediately updates to show only high-priority tasks
3. User selects status filter (e.g., "Active")
4. List updates to show only high-priority, incomplete tasks
5. User selects sort by due date
6. Tasks are ordered by due date (earliest first)
7. Filters persist until user changes them; search still combines with filters

### 5.4 Clearing All Tasks
1. User clicks "Clear All Tasks"
2. Confirmation dialog appears
3. User confirms
4. All tasks are deleted
5. List becomes empty, filters reset, page refreshes

### 5.5 Toggling Dark Mode
1. User clicks dark/light mode toggle in header
2. Theme instantly switches
3. Preference is saved to localStorage
4. On next page load, saved theme is applied automatically

---

## 6. Edge Cases & Validation

### 6.1 Task Creation Validation
- **Empty title:** show error "Please enter a task title" (existing behavior maintained)
- **Invalid due date:** show error "Please enter a valid date (YYYY-MM-DD)"
- **Missing priority:** prevent submission if not selected
- Clear errors on successful submission

### 6.2 Backward Compatibility
- Tasks created before this update lack priority/dueDate
- On loadTasks(), add defaults: priority = "Medium", dueDate = today + 7 days
- Save corrected array back to localStorage so next load is clean

### 6.3 Filter Edge Cases
- If all filters are "All", list shows all tasks (no filtering applied)
- If sorting is "None", tasks appear in insertion order (newest first)
- Search combines with filters: e.g., search "bug" + filter "High priority" shows only high-priority tasks matching "bug"
- Empty task list: show placeholder message (e.g., "No tasks match your filters")

### 6.4 Editing Edge Cases
- If user tries to edit another task while one is in edit mode, cancel the first edit and enter edit mode for the second
- If task is deleted while in edit mode, exit edit mode gracefully
- If due date in edit mode becomes invalid, show inline error, don't allow confirm

### 6.5 Theme Edge Cases
- If localStorage["theme"] is corrupted or invalid, default to "dark"
- On first visit, default to "dark" (current appearance)
- Theme toggle button always reflects current active theme

---

## 7. Testing Strategy

### 7.1 Unit-Level Testing (Manual)
- **Task creation:** Verify new task has all six fields, saves to localStorage
- **Task editing:** Edit each field, confirm saves, cancel reverts
- **Filtering:** Test each filter combination (priority, status, sort)
- **Backward compatibility:** Create tasks, update code to remove priority/dueDate, reload, verify defaults applied
- **Dark mode:** Toggle theme, reload page, verify theme persists

### 7.2 Integration Testing (Manual)
- Add task → filter → edit → confirm → verify in localStorage
- Create multiple tasks → clear all → confirm → verify all deleted
- Search + filter combinations work together
- Dark mode doesn't break any UI elements

### 7.3 Edge Cases
- Create task with future due date → toggle dark mode → edit task → sort by due date
- Rapidly toggle theme multiple times → no visual glitches
- Create task with min/max character lengths (very long title, etc.)
- localStorage quota edge case (not expected to hit with reasonable task counts)

---

## 8. Backward Compatibility & Migration

**On First Load After Update:**
- `loadTasks()` detects tasks without priority/dueDate
- Assigns defaults: priority = "Medium", dueDate = 7 days from today
- Saves corrected array back to localStorage
- User sees all tasks with sensible defaults; no data loss

**No Breaking Changes:**
- Existing localStorage keys and values remain (e.g., "tasks" key unchanged)
- New key "theme" doesn't conflict
- HTML remains semantic; new controls are additions, not replacements
- CSS uses variables, so overrides are isolated to new theme contexts

---

## 9. Files Modified

| File | Changes |
|------|---------|
| `src/app.js` | Major refactor: add editing, filtering, theming; expand form handling; new utility functions |
| `src/styles.css` | Add CSS variables, dark/light theme styles, new component styles (badges, filters, edit mode) |
| `index.html` | Add theme toggle in header, priority/due date inputs, clear all button, filter controls |
| (new) `docs/superpowers/specs/2026-08-19-task-manager-features-design.md` | This design document |

---

## 10. Success Criteria

- ✅ All six features implemented and functional
- ✅ Backward compatibility: old tasks receive defaults without data loss
- ✅ localStorage persists all new data (priorities, due dates, theme preference)
- ✅ Inline editing works smoothly without page reloads
- ✅ Filtering/sorting are instant and responsive
- ✅ Dark mode toggle works; preference persists across page reloads
- ✅ No external dependencies; vanilla JS/CSS/HTML only
- ✅ Responsive design maintained
- ✅ All user workflows from Section 5 work as specified
- ✅ Edge cases from Section 6 handled gracefully

---

## 11. Scope Exclusions

- Search functionality: kept as-is (combines with filters but not redesigned)
- Animations: not added; focus on functionality
- Accessibility enhancements beyond semantic HTML: deferred for future release
- Mobile-first redesign: existing responsive design maintained; no major reflow
- Export/import tasks: not in scope
- Recurring tasks or dependencies: not in scope

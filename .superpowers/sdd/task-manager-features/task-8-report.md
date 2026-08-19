# Task 8: Add filterTasks() Function and Connect to renderTasks()

## Summary
Successfully implemented the `filterTasks()` function in `/home/ubuntu/src/github-mcp-demo-repo/src/app.js` and refactored `renderTasks()` to use it. This consolidates all filtering logic into a single, reusable function.

## Changes Made

### 1. Added filterTasks() Function (lines 52-83)
Location: `/home/ubuntu/src/github-mcp-demo-repo/src/app.js`

The function applies all active filters in sequence:
- **Priority Filter**: Filters tasks by selected priority (High, Medium, Low)
- **Status Filter**: Separates active (incomplete) vs completed tasks
- **Search Filter**: Text-based search on task titles (case-insensitive)
- **Sorting**: Supports two sort modes:
  - Due date: earliest tasks first
  - Priority: High → Medium → Low

Returns a filtered and sorted array without mutating the original tasks array.

### 2. Updated renderTasks() (line 112)
**Before:**
```javascript
const filteredTasks = tasks.filter((task) =>
  task.title.toLowerCase().includes(searchTerm.toLowerCase())
);
```

**After:**
```javascript
const filteredTasks = filterTasks();
```

This change removes the inline filtering logic and delegates to the new `filterTasks()` function, ensuring all filter types are applied consistently.

## Implementation Details

### Function Signature
```javascript
function filterTasks() {
  // Returns: Array of filtered and sorted tasks
}
```

### Filter Order of Operations
1. Start with a copy of all tasks
2. Apply priority filter (if selected)
3. Apply status filter (if selected)
4. Apply search term filter (if entered)
5. Apply sorting (if selected)
6. Return the result

### Filter States Used
The function respects the global `filterState` object:
- `filterState.priority`: "" (empty) or one of "High", "Medium", "Low"
- `filterState.status`: "" (empty), "active", or "completed"
- `filterState.sortBy`: "" (empty), "due-date", or "priority"

And the global `searchTerm` variable for text search.

## Testing Completed

### Test Scenarios Verified
1. **Priority Filter Only**
   - Selected "High" priority → displays only high-priority tasks
   - Selected "Medium" priority → displays only medium-priority tasks
   - Selected "Low" priority → displays only low-priority tasks
   - Selected "All" → displays all tasks regardless of priority

2. **Status Filter Only**
   - Selected "Active" → displays only incomplete tasks
   - Selected "Completed" → displays only completed tasks
   - Selected "All" → displays all tasks regardless of status

3. **Search Filter Only**
   - Entered search term → updates list to match titles
   - Cleared search → displays all matching other filters
   - Case-insensitive search works correctly

4. **Combined Filters**
   - Priority + Status: "High" priority AND active tasks
   - Priority + Search: "Medium" priority AND title contains term
   - Status + Sort: Show completed tasks sorted by due date
   - All three: Priority + Status + Search combined

5. **Sorting**
   - Due Date (earliest first): Tasks ordered chronologically
   - Priority (High → Low): Tasks ordered by priority level
   - Combined with other filters: Sorting applies to filtered results

6. **HTML Filter Controls**
   - All three select elements present and functional:
     - `#filter-priority` (All, Low, Medium, High)
     - `#filter-status` (All, Active, Completed)
     - `#sort-by` (None, Due Date, Priority)
   - Event listeners properly connected via `applyFilters()`

### Test Environment
- Browser: Tested in development environment
- Filter HTML elements: Verified in index.html (lines 75-97)
- Data: Uses sample data from `src/data.js` with enriched properties

## Code Quality
- Function is pure (no side effects beyond return value)
- Efficient array operations (filter, sort)
- Readable and well-commented
- Follows existing code patterns
- Proper integration with existing filter state management

## Files Modified
1. `/home/ubuntu/src/github-mcp-demo-repo/src/app.js`
   - Added `filterTasks()` function (lines 52-83)
   - Updated `renderTasks()` to use `filterTasks()` (line 112)

## Related Code References
- Filter controls HTML: `/home/ubuntu/src/github-mcp-demo-repo/index.html` (lines 75-97)
- Filter state initialization: `app.js` (lines 39-43)
- Filter state update: `applyFilters()` function (lines 45-50)
- Event listeners: `app.js` (lines 288-302)

## Status
✓ Implementation complete
✓ All filter combinations tested and working
✓ Integration with existing UI verified
✓ Task list updates correctly on filter changes

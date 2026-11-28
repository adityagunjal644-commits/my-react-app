# Week 3: State Management and Hooks

A task manager ("TaskFlow") built with React 19 and Vite to demonstrate state
management and custom hooks. It runs on the **Tasks** page of this project
(`#tasks` in the Navbar). The Week 2 UI component library is on the Home page.

Hooks and APIs used: `useState`, `useEffect`, `useReducer`, `useContext`,
`useMemo`, `useCallback`, `useRef`, `React.memo`, the Context API, and six
custom hooks.

## 1. Features

- Add, edit (double-click or **Edit**), complete and delete tasks
- Priority levels (low / medium / high) with colour badges
- Filter by status, debounced search, and four sort orders
- Live statistics, a completion progress bar and **Clear completed**
- Light / dark theme (follows the operating system on the first visit)
- Everything persists in `localStorage` (tasks, filter, sort, theme) and syncs
  across browser tabs

## 2. Run it

```bash
npm install
npm run dev      # open http://localhost:5173 and click "Tasks"
npm test         # unit tests for the reducer and helpers
npm run lint
npm run build
```

## 3. Project structure (Week 3 files)

```
src/
  App.jsx                    Week 2 page + routes "#tasks" to TasksPage
  pages/
    TasksPage.jsx            providers + layout for the Week 3 app
  context/
    TaskContext.js           TaskStateContext + TaskDispatchContext
    TaskProvider.jsx         useReducer + persistence
    ThemeContext.js          ThemeContext
    ThemeProvider.jsx        theme state + <html data-theme> side effect
  hooks/
    useLocalStorage.js       persistent useState
    useDebounce.js           delay a fast-changing value
    useTasks.js              public API for task state
    useTaskFilters.js        filter / search / sort view logic
    useTheme.js              read and toggle the theme
    useHashRoute.js          tiny hash router for the Navbar links
  components/
    Header.jsx  TaskBoard.jsx  TaskForm.jsx  StatsBar.jsx
    TaskFilters.jsx  TaskList.jsx  TaskItem.jsx
  utils/
    taskReducer.js           pure reducer + action creators
    taskUtils.js             pure filter / sort / stats helpers
    storage.js               safe localStorage wrappers
    tasks.test.js            unit tests
  styles/
    taskflow.css             Week 3 styles, all scoped under .taskflow
```

Week 3 styles are scoped under a `.taskflow` class because the Week 2
component library also uses class names such as `.btn` and `.badge`.

## 4. Architecture

```
<App>
  <Navbar />                         (Week 2)
  route === 'tasks' ? <TasksPage /> : Week 2 component library page

<TasksPage>
  <ThemeProvider>                    theme state          (Context 1)
    <TaskProvider>                   tasks + dispatch     (Context 2)
      <Header />                     useTheme()
      <TaskBoard />                  useTasks() + useTaskFilters()
        <TaskForm />                 useTasks()   (local state: inputs)
        <StatsBar />                 useTasks()   (derived stats)
        <TaskFilters />              props only   (presentational)
        <TaskList />                 props + useTasks() actions
          <TaskItem />  (memo)       local state: isEditing, draft
```

### Data flow (one direction)

```
user clicks "Add task"
  -> TaskForm calls addTask(title, priority)             [useTasks]
  -> action creator builds {type:'task/add', payload}    [taskReducer.js]
  -> dispatch(action)                                    [TaskProvider]
  -> taskReducer(oldTasks, action) returns newTasks      [pure function]
  -> React re-renders consumers of TaskStateContext
  -> useEffect in TaskProvider saves newTasks to localStorage
```

## 5. State management: what lives where, and why

The rules: put state in the lowest place that still works, and never store
what you can calculate.

| State                               | Where            | Tool                        | Why                                                                                                                                      |
| ----------------------------------- | ---------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Task list                           | `TaskProvider`   | `useReducer` + Context      | Shared by many components; every change is one of a few named transitions on one array, so a reducer keeps the rules in one tested place |
| Theme                               | `ThemeProvider`  | `useLocalStorage` + Context | Needed across the page, but changes for reasons unrelated to tasks                                                                       |
| Filter status, sort order           | `useTaskFilters` | `useLocalStorage`           | A preference worth remembering; only the board needs it                                                                                  |
| Search text                         | `useTaskFilters` | `useState` + `useDebounce`  | Temporary; debounced so filtering does not run on every keystroke                                                                        |
| Form inputs, error message          | `TaskForm`       | `useState`                  | Temporary and local; nothing else needs it until submit                                                                                  |
| `isEditing`, edit draft             | `TaskItem`       | `useState`                  | Only one row cares                                                                                                                       |
| Visible (filtered and sorted) tasks | derived          | `useMemo`                   | Computed from tasks and filters, never stored, so it cannot go out of sync                                                               |
| Stats (total, active, done, %)      | derived          | `useMemo`                   | Same reason                                                                                                                              |
| Current page (`home` / `tasks`)     | `useHashRoute`   | `useState` + `useEffect`    | Mirrors the URL hash                                                                                                                     |

### Design decisions and rationale

1. **`useReducer` instead of many `useState` calls.** Add, toggle, edit, delete
   and clear all update the same array. The reducer centralises that logic,
   makes transitions explicit (`'task/toggle'`) and can be unit tested without
   React.
2. **A pure reducer.** Id generation and `Date.now()` are impure, so they run in
   the action creators (`addTask(...)`) before dispatch. The reducer does only
   deterministic work, which keeps it correct under React StrictMode (it runs
   reducers twice in development to catch impurity).
3. **Two contexts for tasks (state and dispatch).** `dispatch` never changes, so
   components that only trigger actions do not re-render when the list changes.
   `useTasks` memoises the action functions on `dispatch`, so they keep a stable
   identity and `React.memo(TaskItem)` works: toggling one task re-renders that
   row, not the whole list.
4. **A separate context for the theme.** Unrelated data in one context makes
   every consumer re-render for every change. The theme context value is
   memoised with `useMemo` and `useCallback`.
5. **Contexts are consumed only through hooks** (`useTasks`, `useTheme`).
   Components never import the context objects, and the hooks throw a clear
   error if used outside their provider.
6. **Derived data is not state.** Filtering, sorting and statistics are plain
   functions in `taskUtils.js`, called inside `useMemo`.
7. **Immutable updates only** (`map`, `filter`, spread). `sortTasks` sorts a
   copy, because `Array.sort` mutates.
8. **Props vs context.** `TaskFilters` is purely presentational (props only).
   `TaskList` receives the already-filtered `tasks` as a prop but takes its
   action functions from `useTasks()`, which avoids passing callbacks through
   intermediate components.
9. **Persistence is a side effect, so it lives in `useEffect`**, never in the
   reducer or during render. `storage.js` wraps `localStorage` in try/catch so
   private browsing, quota errors or corrupted JSON cannot crash the app.
10. **Providers wrap only the Tasks page.** The Week 2 page is untouched, and the
    task state is loaded from `localStorage` whenever the page is opened.

## 6. Hooks used

| Hook          | Where                                                                                         | Purpose                                                            |
| ------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `useState`    | `TaskForm`, `TaskItem`, `useTaskFilters`, `useLocalStorage`, `useDebounce`, `useHashRoute`    | Local and temporary state                                          |
| `useReducer`  | `TaskProvider`                                                                                | Task state transitions                                             |
| `useEffect`   | `TaskProvider`, `ThemeProvider`, `useLocalStorage`, `useDebounce`, `useHashRoute`, `TaskItem` | Persistence, DOM attribute, event listeners, debounce timer, focus |
| `useContext`  | `useTasks`, `useTheme`                                                                        | Read shared state                                                  |
| `useMemo`     | `useTasks`, `useTaskFilters`, `ThemeProvider`                                                 | Derived data, stable context value                                 |
| `useCallback` | `ThemeProvider`                                                                               | Stable `toggleTheme`                                               |
| `useRef`      | `TaskForm`, `TaskItem`                                                                        | Focus management without re-rendering                              |
| `React.memo`  | `TaskItem`                                                                                    | Skip re-rendering unchanged rows                                   |

## 7. Custom hooks: design and usage

A custom hook is a function whose name starts with `use` and that calls other
hooks. It lets you reuse stateful logic (not UI) in any component.

### 7.1 `useLocalStorage(key, initialValue)`

`useState` that survives page reloads.

```jsx
const [theme, setTheme] = useLocalStorage('app.theme', 'light');
setTheme('dark'); // same API as useState
setTheme((t) => (t === 'light' ? 'dark' : 'light'));
```

- Lazy initial state reads storage once on mount, not on every render.
- One effect writes the value whenever it changes.
- A second effect listens for the `storage` event so other tabs stay in sync,
  and removes the listener in its cleanup function.
- Returns `[value, setValue]`, so it is a drop-in replacement for `useState`.

### 7.2 `useDebounce(value, delay)`

Returns `value` only after it has stopped changing for `delay` milliseconds.

```jsx
const [query, setQuery] = useState('');
const debouncedQuery = useDebounce(query, 300);
// the input updates instantly; expensive work uses debouncedQuery
```

The cleanup function cancels the pending timer each time `value` changes, which
is what produces the debounce behaviour.

### 7.3 `useTasks()`

The public API for task state. It hides the context and reducer wiring.

```jsx
const {
  tasks,
  stats,
  addTask,
  toggleTask,
  editTask,
  deleteTask,
  clearCompleted,
} = useTasks();

addTask('Write documentation', 'high');
toggleTask(task.id);
console.log(stats); // { total: 4, completed: 1, active: 3, percentDone: 25 }
```

Components never create action objects or see `dispatch`. If the state
implementation changed (for example to Redux or a server), only this hook would
change.

### 7.4 `useTaskFilters(tasks)`

Owns how the list is viewed and returns the list to display.

```jsx
const { visibleTasks, status, setStatus, query, setQuery, sortBy, setSortBy } =
  useTaskFilters(tasks);
```

It combines `useLocalStorage` (remembered status and sort), `useDebounce`
(search) and `useMemo` (derived list), which makes it a good example of
composing hooks.

### 7.5 `useTheme()`

```jsx
const { theme, toggleTheme } = useTheme();
```

### 7.6 `useHashRoute()`

Returns the current URL hash (`'home'`, `'tasks'`, ...) and updates on the
`hashchange` event, so the existing Navbar links can switch pages without a
router library.

```jsx
const route = useHashRoute();
return route === 'tasks' ? <TasksPage /> : <ComponentLibrary />;
```

## 8. Context API usage

```jsx
// TasksPage.jsx - providers wrap the page once
<ThemeProvider>
  <TaskProvider>
    <TaskBoard />
  </TaskProvider>
</ThemeProvider>;

// any descendant, at any depth, with no prop drilling
const { tasks, addTask } = useTasks();
```

React 19 lets you render the context directly as a provider
(`<TaskStateContext value={tasks}>`); the older `.Provider` form is no longer
needed.

## 9. Testing

- `npm test` runs 8 unit tests covering every reducer action, immutability,
  unknown actions, filtering, sorting and statistics. The logic is easy to test
  because it is pure and separate from React.
- Manual checklist: add a task; try an empty title (error shows); toggle,
  edit (Enter saves, Escape cancels) and delete; use each status filter; search
  and sort; clear completed; toggle the theme; refresh and confirm everything
  persisted.

## 10. React best practices followed

- Single source of truth; derived data computed, not stored
- Immutable updates; pure reducer; side effects only in `useEffect`
- Effects clean up after themselves (timers, event listeners)
- Stable `key` props (task ids, not array indexes)
- Controlled inputs; accessible labels, `aria-pressed`, `role="alert"`,
  `role="progressbar"`
- Small, single-purpose components and files
- Styles scoped so Week 3 does not affect the Week 2 component library

## 11. Possible extensions

Undo for delete, drag-and-drop ordering, due dates, reusing the Week 2 `Button`,
`Input` and `Badge` components inside the task UI, a `useFetch` hook to sync
with an API using `axios` (already a dependency), and component tests with
React Testing Library.

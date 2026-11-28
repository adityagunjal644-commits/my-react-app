import { memo, useState, useRef, useEffect } from 'react';

/**
 * TaskItem - one row in the list.
 *
 * Wrapped in React.memo: it re-renders only when its own `task` or the
 * callback props change. The callbacks come from useTasks() and are stable,
 * so toggling one task does not re-render every other row.
 *
 * `isEditing` and `draft` are local state: only this row cares about them.
 */
function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const editRef = useRef(null);

  // Side effect: move keyboard focus into the field when editing starts.
  useEffect(() => {
    if (isEditing) editRef.current?.select();
  }, [isEditing]);

  function startEditing() {
    setDraft(task.title);
    setIsEditing(true);
  }

  function save() {
    // The reducer ignores empty titles, so an empty draft just keeps the old one.
    onEdit(task.id, draft);
    setIsEditing(false);
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') save();
    if (event.key === 'Escape') setIsEditing(false);
  }

  return (
    <li className={`task ${task.completed ? 'is-done' : ''}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
        aria-label={`Mark "${task.title}" as ${
          task.completed ? 'not done' : 'done'
        }`}
      />

      {isEditing ? (
        <input
          ref={editRef}
          className="input grow"
          value={draft}
          maxLength={80}
          aria-label="Edit task title"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={save}
        />
      ) : (
        <span className="task-title grow" onDoubleClick={startEditing}>
          {task.title}
        </span>
      )}

      <span className={`badge badge-${task.priority}`}>{task.priority}</span>

      <div className="task-actions">
        {!isEditing && (
          <button
            type="button"
            className="btn btn-small"
            onClick={startEditing}
          >
            Edit
          </button>
        )}
        <button
          type="button"
          className="btn btn-small btn-danger"
          onClick={() => onDelete(task.id)}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

export default memo(TaskItem);

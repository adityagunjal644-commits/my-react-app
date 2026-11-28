import { useState, useRef } from 'react';
import { useTasks } from '../hooks/useTasks';
import { PRIORITIES } from '../utils/taskUtils';

const MAX_LENGTH = 80;

/**
 * TaskForm - a controlled form.
 *
 * The inputs' values live in component state (useState) because they are
 * temporary UI state: nothing else in the app needs them until submit.
 * Only the finished task is sent to the shared store via addTask().
 */
export default function TaskForm() {
  const { addTask } = useTasks();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [error, setError] = useState('');
  const inputRef = useRef(null); // used to return focus after submitting

  function handleSubmit(event) {
    event.preventDefault();

    if (title.trim() === '') {
      setError('Please enter a task title.');
      return;
    }

    addTask(title, priority);
    setTitle('');
    setError('');
    inputRef.current?.focus();
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="task-form-row">
        <input
          ref={inputRef}
          type="text"
          className="input grow"
          placeholder="What needs to be done?"
          value={title}
          maxLength={MAX_LENGTH}
          aria-label="Task title"
          aria-invalid={error !== ''}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError(''); // clear the message as soon as they type
          }}
        />
        <select
          className="input"
          value={priority}
          aria-label="Priority"
          onChange={(e) => setPriority(e.target.value)}
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p[0].toUpperCase() + p.slice(1)}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary">
          Add task
        </button>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

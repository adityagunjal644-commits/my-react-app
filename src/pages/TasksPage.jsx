import { ThemeProvider } from '../context/ThemeProvider';
import { TaskProvider } from '../context/TaskProvider';
import Header from '../components/Header';
import TaskBoard from '../components/TaskBoard';
import '../styles/taskflow.css';

/**
 * TasksPage - the Week 3 mini-app, shown when the URL hash is #tasks.
 *
 * The providers wrap only this page, so the Week 2 component library page is
 * left completely untouched. Everything is scoped by the `.taskflow` class.
 */
export default function TasksPage() {
  return (
    <ThemeProvider>
      <TaskProvider>
        <div className="taskflow">
          <div className="app">
            <Header />
            <TaskBoard />
          </div>
        </div>
      </TaskProvider>
    </ThemeProvider>
  );
}

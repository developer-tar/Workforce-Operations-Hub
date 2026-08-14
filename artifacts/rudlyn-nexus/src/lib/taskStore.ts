// ── Task Store ─────────────────────────────────────────────────────────────────
// Personal and work tasks for Arjun — Kanban board (To Do → Done).

export type TaskCol = "todo" | "in-progress" | "in-review" | "done";
export type TaskPriority = "Low" | "Medium" | "High" | "Urgent";

export interface Task {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  col: TaskCol;
  assignee: string;
  due: string;
  tag: string;
  createdOn: string;
}

let _nextId = 100;

let _dynamicTasks: Task[] = [];

export function getDynamicTasks(): Task[] {
  return [..._dynamicTasks];
}

export function addTask(task: Omit<Task, "id">): Task {
  const newTask: Task = { ...task, id: _nextId++ };
  _dynamicTasks = [newTask, ..._dynamicTasks];
  return newTask;
}

export function updateTaskCol(id: number, col: TaskCol): void {
  _dynamicTasks = _dynamicTasks.map(t => t.id !== id ? t : { ...t, col });
}

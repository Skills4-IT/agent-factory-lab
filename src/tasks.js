export function addTask(tasks, title, id) {
  const normalizedTitle = title.trim();
  if (!normalizedTitle) {
    throw new Error("Task title must not be empty.");
  }
  if (!id) {
    throw new Error("Task id is required.");
  }

  return [...tasks, { id, title: normalizedTitle, completed: false }];
}

export function toggleTask(tasks, id) {
  return tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task,
  );
}

export function removeTask(tasks, id) {
  return tasks.filter((task) => task.id !== id);
}

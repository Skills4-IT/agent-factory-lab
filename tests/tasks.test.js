import assert from "node:assert/strict";
import test from "node:test";

import { addTask, removeTask, toggleTask } from "../src/tasks.js";

test("addTask trims the title and creates an open task", () => {
  assert.deepEqual(addTask([], "  Prepare demo  ", "task-1"), [
    { id: "task-1", title: "Prepare demo", completed: false },
  ]);
});

test("addTask rejects blank titles", () => {
  assert.throws(() => addTask([], "   ", "task-1"), /must not be empty/);
});

test("toggleTask changes only the matching task", () => {
  const tasks = [
    { id: "task-1", title: "First", completed: false },
    { id: "task-2", title: "Second", completed: false },
  ];

  assert.deepEqual(toggleTask(tasks, "task-1"), [
    { id: "task-1", title: "First", completed: true },
    { id: "task-2", title: "Second", completed: false },
  ]);
});

test("removeTask leaves unrelated tasks untouched", () => {
  const tasks = [
    { id: "task-1", title: "First", completed: false },
    { id: "task-2", title: "Second", completed: true },
  ];

  assert.deepEqual(removeTask(tasks, "task-1"), [
    { id: "task-2", title: "Second", completed: true },
  ]);
});

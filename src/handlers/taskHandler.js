import {
  deleteOwnedRecord,
  getOwnedRecord,
  insertOwnedRecord,
  listOwnedRecords,
  updateOwnedRecord,
  listTaskMilestones
} from "./database.js";
import { cleanString } from "./common.js";

const milestoneItem = {
  type: "object",
  properties: {
    id: { type: "string", description: "Include this ID to update an existing milestone; omit it to add a new milestone." },
    title: { type: "string", minLength: 1, maxLength: 200 },
    description: { type: ["string", "null"], maxLength: 10000 },
    due_date: { type: ["string", "null"], format: "date" },
    is_completed: { type: "boolean" }
  }
};

export const tools = [
  {
    name: "create_task",
    description: "Create one parent task, optionally with its ordered milestones (subtasks) included.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", minLength: 1, maxLength: 200 },
        description: { type: ["string", "null"], maxLength: 50000 },
        due_date: { type: ["string", "null"], format: "date" },
        milestones: {
          type: "array",
          maxItems: 100,
          description: "Optional ordered steps belonging to this task, not separate tasks.",
          items: {
            type: "object",
            properties: {
              title: { type: "string", minLength: 1, maxLength: 200 },
              description: { type: ["string", "null"], maxLength: 10000 },
              due_date: { type: ["string", "null"], format: "date" }
            },
            required: ["title"]
          }
        }
      },
      required: ["title"]
    }
  },
  {
    name: "list_tasks",
    description: "List parent tasks with each task's milestones nested inside it.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        completed: { type: "boolean" },
        limit: { type: "integer", minimum: 1, maximum: 100 }
      }
    }
  },
  {
    name: "get_task",
    description: "Read one parent task, including its milestones.",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] }
  },
  {
    name: "update_task",
    description: "Update a parent task and optionally add or update its nested milestones. Provide a milestone id to update it; omit id to add a new milestone. Milestones are never separate tasks.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        title: { type: "string" },
        description: { type: ["string", "null"] },
        due_date: { type: ["string", "null"], format: "date" },
        is_completed: { type: "boolean" },
        milestones: {
          type: "array",
          maxItems: 100,
          description: "Milestones to add or update under this parent task.",
          items: milestoneItem
        }
      },
      required: ["id"]
    }
  },
  {
    name: "delete_task",
    description: "Permanently delete a parent task and all of its nested milestones.",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] }
  }
];

export async function call(tool, args, env) {
  if (tool === "create_task") {
    const title = cleanString(args.title, 200);
    if (!title) throw new Error("title is required.");
    const description = args.description == null ? null : cleanString(args.description, 50000, false);
    if (args.description != null && description === "") throw new Error("description cannot be empty.");
    const milestones = normalizeMilestones(args.milestones || []);
    const dueDate = normalizeDate(args.due_date);
    const now = new Date().toISOString();
    const row = await insertOwnedRecord(env, "tasks", {
      task_id: crypto.randomUUID(), title, description, due_date: dueDate,
      is_completed: false, created_at: now, updated_at: now
    });
    if (!row) throw new Error("Task could not be saved.");
    const children = [];
    for (const milestone of milestones) {
      const child = await insertOwnedRecord(env, "task_milestones", {
        milestone_id: crypto.randomUUID(), task_id: row.task_id,
        ...milestone, is_completed: false, created_at: now, updated_at: now
      });
      if (!child) throw new Error("A milestone could not be saved.");
      children.push(child);
    }
    return { ...row, milestones: children };
  }

  if (tool === "list_tasks") {
    const query = typeof args.query === "string" ? args.query.trim().slice(0, 200) : "";
    const tasks = await listOwnedRecords(env, "tasks", {
      query,
      completed: typeof args.completed === "boolean" ? args.completed : undefined,
      limit: safeLimit(args.limit),
      searchColumns: ["title", "description"]
    });
    const allMilestones = await listTaskMilestones(env);
    const grouped = new Map();
    for (const milestone of allMilestones) {
      const list = grouped.get(milestone.task_id) || [];
      list.push(milestone);
      grouped.set(milestone.task_id, list);
    }
    return tasks.map(task => ({ ...task, milestones: grouped.get(task.task_id) || [] }));
  }

  if (tool === "get_task") {
    const id = cleanString(args.id, 100);
    const row = await getOwnedRecord(env, "tasks", "task_id", id);
    if (!row) throw new Error("Task not found.");
    return { ...row, milestones: await listTaskMilestones(env, id) };
  }

  if (tool === "update_task") {
    const id = cleanString(args.id, 100);
    const current = await getOwnedRecord(env, "tasks", "task_id", id);
    if (!current) throw new Error("Task not found.");
    const patch = {};
    if (args.title !== undefined) {
      patch.title = cleanString(args.title, 200);
      if (!patch.title) throw new Error("title cannot be empty.");
    }
    if (args.description !== undefined) {
      patch.description = args.description === null ? null : cleanString(args.description, 50000, false);
      if (patch.description === "") throw new Error("description cannot be empty.");
    }
    if (args.due_date !== undefined) patch.due_date = normalizeDate(args.due_date);
    if (args.is_completed !== undefined) {
      if (typeof args.is_completed !== "boolean") throw new Error("is_completed must be a boolean.");
      patch.is_completed = args.is_completed;
    }
    if (!Object.keys(patch).length && args.milestones === undefined) {
      throw new Error("Provide task fields or milestones to update.");
    }
    if (Object.keys(patch).length) {
      patch.updated_at = new Date().toISOString();
      const updated = await updateOwnedRecord(env, "tasks", "task_id", id, patch);
      if (!updated) throw new Error("Task not found.");
    }
    if (args.milestones !== undefined) {
      const inputs = normalizeMilestones(args.milestones, true);
      for (const milestone of inputs) {
        const now = new Date().toISOString();
        if (milestone.id) {
          const existing = await getOwnedRecord(env, "task_milestones", "milestone_id", milestone.id);
          if (!existing || existing.task_id !== id) throw new Error("Milestone not found under this task: " + milestone.id);
          const childPatch = { updated_at: now };
          for (const key of ["title", "description", "due_date", "is_completed"]) {
            if (milestone[key] !== undefined) childPatch[key] = milestone[key];
          }
          if (Object.keys(childPatch).length === 1) throw new Error("Provide at least one field when updating a milestone.");
          await updateOwnedRecord(env, "task_milestones", "milestone_id", milestone.id, childPatch);
        } else {
          if (!milestone.title) throw new Error("title is required for a new milestone.");
          await insertOwnedRecord(env, "task_milestones", {
            milestone_id: crypto.randomUUID(), task_id: id,
            title: milestone.title, description: milestone.description ?? null,
            due_date: milestone.due_date ?? null, is_completed: milestone.is_completed ?? false,
            created_at: now, updated_at: now
          });
        }
      }
    }
    const updatedTask = await getOwnedRecord(env, "tasks", "task_id", id);
    return { ...updatedTask, milestones: await listTaskMilestones(env, id) };
  }

  if (tool === "delete_task") {
    const id = cleanString(args.id, 100);
    if (!(await deleteOwnedRecord(env, "tasks", "task_id", id))) throw new Error("Task not found.");
    return { deleted: true, id };
  }
  return undefined;
}

function normalizeMilestones(value, allowIds = false) {
  if (!Array.isArray(value) || value.length > 100) throw new Error("milestones must be an array with no more than 100 items.");
  return value.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error("Milestone " + (index + 1) + " must be an object.");
    const id = allowIds && item.id !== undefined ? cleanString(item.id, 100) : undefined;
    if (allowIds && item.id !== undefined && !id) throw new Error("Milestone id is invalid.");
    const result = { id };
    if (item.title !== undefined) {
      result.title = cleanString(item.title, 200);
      if (!result.title) throw new Error("Milestone title cannot be empty.");
    }
    if (item.description !== undefined) {
      result.description = item.description === null ? null : cleanString(item.description, 10000, false);
      if (result.description === "") throw new Error("Milestone description cannot be empty.");
    }
    if (item.due_date !== undefined) result.due_date = normalizeDate(item.due_date);
    if (item.is_completed !== undefined) {
      if (typeof item.is_completed !== "boolean") throw new Error("Milestone is_completed must be a boolean.");
      result.is_completed = item.is_completed;
    }
    if (!id && !result.title) throw new Error("Milestone " + (index + 1) + " requires a title.");
    return result;
  });
}

function normalizeDate(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) {
    throw new Error("due_date must use YYYY-MM-DD.");
  }
  const date = new Date(value + "T00:00:00.000Z");
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error("due_date must be a valid calendar date.");
  }
  return value;
}

function safeLimit(value) {
  return Math.max(1, Math.min(100, Number.parseInt(value, 10) || 25));
}

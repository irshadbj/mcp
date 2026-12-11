import {
  deleteOwnedRecord,
  getOwnedRecord,
  insertOwnedRecord,
  listOwnedRecords,
  updateOwnedRecord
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
    description: "Create one task with optional ordered milestones stored inside that task.",
    inputSchema: { type: "object", properties: {
      title: { type: "string", minLength: 1, maxLength: 200 },
      description: { type: ["string", "null"], maxLength: 50000 },
      due_date: { type: ["string", "null"], format: "date" },
      milestones: { type: "array", maxItems: 100, items: { type: "object", properties: {
        title: { type: "string", minLength: 1, maxLength: 200 },
        description: { type: ["string", "null"], maxLength: 10000 },
        due_date: { type: ["string", "null"], format: "date" }
      }, required: ["title"] } }
    }, required: ["title"] }
  },
  { name: "list_tasks", description: "List tasks with their milestones embedded in each task.", inputSchema: { type: "object", properties: {
    query: { type: "string" }, completed: { type: "boolean" }, limit: { type: "integer", minimum: 1, maximum: 100 }
  } } },
  { name: "get_task", description: "Read one task and its embedded milestones.", inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } },
  { name: "update_task", description: "Update a task and add or update embedded milestones. Supply a milestone id to update it; omit id to add one.", inputSchema: { type: "object", properties: {
    id: { type: "string" }, title: { type: "string" }, description: { type: ["string", "null"] },
    due_date: { type: ["string", "null"], format: "date" }, is_completed: { type: "boolean" },
    milestones: { type: "array", maxItems: 100, items: milestoneItem }
  }, required: ["id"] } },
  { name: "delete_task", description: "Delete a task and all milestones stored within it.", inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] } }
];

export async function call(tool, args, env) {
  if (tool === "create_task") {
    const title = cleanString(args.title, 200);
    if (!title) throw new Error("title is required.");
    const description = args.description == null ? null : cleanString(args.description, 50000, false);
    if (args.description != null && description === "") throw new Error("description cannot be empty.");
    const due_date = normalizeDate(args.due_date);
    const milestones = normalizeMilestones(args.milestones || []);
    const now = new Date().toISOString();
    const row = await insertOwnedRecord(env, "tasks", {
      task_id: crypto.randomUUID(), title, description, due_date, is_completed: false,
      milestones: milestones.map(item => ({ milestone_id: crypto.randomUUID(), ...item, is_completed: false, created_at: now, updated_at: now })),
      created_at: now, updated_at: now
    });
    if (!row) throw new Error("Task could not be saved.");
    return { ...row, milestones: readMilestones(row.milestones) };
  }

  if (tool === "list_tasks") {
    const query = typeof args.query === "string" ? args.query.trim().slice(0, 200) : "";
    const rows = await listOwnedRecords(env, "tasks", {
      query, completed: typeof args.completed === "boolean" ? args.completed : undefined,
      limit: safeLimit(args.limit), searchColumns: ["title", "description"]
    });
    return rows.map(row => ({ ...row, milestones: readMilestones(row.milestones) }));
  }

  if (tool === "get_task") {
    const id = cleanString(args.id, 100);
    const row = await getOwnedRecord(env, "tasks", "task_id", id);
    if (!row) throw new Error("Task not found.");
    return { ...row, milestones: readMilestones(row.milestones) };
  }

  if (tool === "update_task") {
    const id = cleanString(args.id, 100);
    const current = await getOwnedRecord(env, "tasks", "task_id", id);
    if (!current) throw new Error("Task not found.");
    const patch = {};
    if (args.title !== undefined) { patch.title = cleanString(args.title, 200); if (!patch.title) throw new Error("title cannot be empty."); }
    if (args.description !== undefined) { patch.description = args.description === null ? null : cleanString(args.description, 50000, false); if (patch.description === "") throw new Error("description cannot be empty."); }
    if (args.due_date !== undefined) patch.due_date = normalizeDate(args.due_date);
    if (args.is_completed !== undefined) { if (typeof args.is_completed !== "boolean") throw new Error("is_completed must be a boolean."); patch.is_completed = args.is_completed; }
    if (args.milestones !== undefined) {
      const milestones = readMilestones(current.milestones);
      for (const item of normalizeMilestones(args.milestones, true)) {
        const index = item.id ? milestones.findIndex(m => m.milestone_id === item.id) : -1;
        if (item.id && index < 0) throw new Error("Milestone not found under this task: " + item.id);
        const now = new Date().toISOString();
        if (index >= 0) {
          const { id: ignored, ...fields } = item;
          if (Object.keys(fields).length === 0) throw new Error("Provide at least one field when updating a milestone.");
          milestones[index] = { ...milestones[index], ...fields, updated_at: now };
        } else {
          if (!item.title) throw new Error("title is required for a new milestone.");
          const { id: ignored, ...fields } = item;
          milestones.push({ milestone_id: crypto.randomUUID(), ...fields, description: fields.description ?? null, due_date: fields.due_date ?? null, is_completed: fields.is_completed ?? false, created_at: now, updated_at: now });
        }
      }
      patch.milestones = milestones;
    }
    if (!Object.keys(patch).length) throw new Error("Provide task fields or milestones to update.");
    patch.updated_at = new Date().toISOString();
    const updated = await updateOwnedRecord(env, "tasks", "task_id", id, patch);
    if (!updated) throw new Error("Task not found.");
    return { ...updated, milestones: readMilestones(updated.milestones) };
  }

  if (tool === "delete_task") {
    const id = cleanString(args.id, 100);
    if (!(await deleteOwnedRecord(env, "tasks", "task_id", id))) throw new Error("Task not found.");
    return { deleted: true, id };
  }
  return undefined;
}

function readMilestones(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") { try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch {} }
  return [];
}

function normalizeMilestones(value, allowIds = false) {
  if (!Array.isArray(value) || value.length > 100) throw new Error("milestones must be an array with no more than 100 items.");
  return value.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error("Milestone " + (index + 1) + " must be an object.");
    const id = allowIds && item.id !== undefined ? cleanString(item.id, 100) : undefined;
    if (allowIds && item.id !== undefined && !id) throw new Error("Milestone id is invalid.");
    const result = { id };
    if (item.title !== undefined) { result.title = cleanString(item.title, 200); if (!result.title) throw new Error("Milestone title cannot be empty."); }
    if (item.description !== undefined) { result.description = item.description === null ? null : cleanString(item.description, 10000, false); if (result.description === "") throw new Error("Milestone description cannot be empty."); }
    if (item.due_date !== undefined) result.due_date = normalizeDate(item.due_date);
    if (item.is_completed !== undefined) { if (typeof item.is_completed !== "boolean") throw new Error("Milestone is_completed must be a boolean."); result.is_completed = item.is_completed; }
    if (!id && !result.title) throw new Error("Milestone " + (index + 1) + " requires a title.");
    return result;
  });
}

function normalizeDate(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) throw new Error("due_date must use YYYY-MM-DD.");
  const date = new Date(value + "T00:00:00.000Z");
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error("due_date must be a valid calendar date.");
  return value;
}

function safeLimit(value) { return Math.max(1, Math.min(100, Number.parseInt(value, 10) || 25)); }

import { dashboardHtml } from "../pages/admin.js";
import { loginHtml } from "../pages/login.js";
import {
  dbReady,
  deleteNote,
  deleteOwnedRecord,
  deletePage,
  deleteSkill,
  getOwnedRecord,
  getNote,
  getPage,
  getSkill,
  insertOwnedRecord,
  insertNote,
  insertSkill,
  listOwnedRecords,
  listTaskMilestones,
  listNotes,
  listPages,
  listSkills,
  updateOwnedRecord,
  updateNote,
  updateSkill
} from "../handlers/database.js";
import {
  cleanString,
  cleanTags,
  isValidSlug,
  pageView,
  parseNote,
  parseTags,
  renderNoteHtml
} from "../handlers/common.js";

export async function handleDashboardRequest(request, env, url) {
  const isAdmin = url.pathname === "/admin" || url.pathname === "/admin/";
  const isApi = url.pathname.startsWith("/api/");
  if (!isAdmin && !isApi && url.pathname !== "/login" && url.pathname !== "/logout") return null;

  if (url.pathname === "/login" && request.method === "GET") {
    if (await hasDashboardSession(request, env)) return Response.redirect(new URL("/admin", url), 303);
    const missingConfig = missingDashboardConfig(env);
    const message = missingConfig.length
      ? "Dashboard configuration error: required environment variable(s) not set: " + missingConfig.join(", ") + "."
      : "";
    return new Response(loginHtml(message), { status: missingConfig.length ? 503 : 200, headers: htmlHeaders() });
  }

  if (url.pathname === "/login" && request.method === "POST") {
    const missingConfig = missingDashboardConfig(env);
    if (missingConfig.length) {
      return new Response(loginHtml("Dashboard configuration error: missing " + missingConfig.join(" and ") + "."), { status: 503, headers: htmlHeaders() });
    }
    const originCheck = inspectSameOriginRequest(request, url);
    if (!originCheck.ok) {
      const diagnostic = formatOriginDiagnostics(originCheck);
      console.warn("[IrshadMCP dashboard login] Origin validation failed", JSON.stringify(originCheck));
      return new Response(loginHtml("Sign-in request rejected. The request origin did not match the application origin.", diagnostic), { status: 403, headers: htmlHeaders() });
    }
    let form;
    try { form = await request.formData(); } catch { form = new FormData(); }
    const user = String(form.get("username") || "");
    const pass = String(form.get("password") || "");
    if (!constantTimeEqual(user, env.DASHBOARD_USER) ||
        !constantTimeEqual(pass, env.DASHBOARD_PASSWORD)) {
      return new Response(loginHtml("The username or password is incorrect."), {
        status: 401, headers: htmlHeaders()
      });
    }
    const token = await createDashboardSession(env, user);
    return new Response(null, {
      status: 303,
      headers: {
        Location: "/admin",
        "Set-Cookie": sessionCookie(token, 28800),
        "Cache-Control": "no-store"
      }
    });
  }

  if (url.pathname === "/logout") {
    return new Response(null, {
      status: 303,
      headers: { Location: "/login", "Set-Cookie": sessionCookie("", 0), "Cache-Control": "no-store" }
    });
  }

  const denied = await dashboardAuth(request, env);
  if (denied) {
    if (denied.status === 503) return denied;
    if (isApi) return Response.json({ error: "Authentication required" }, {
      status: 401, headers: { "Cache-Control": "no-store" }
    });
    return new Response(loginHtml(), { headers: htmlHeaders() });
  }

  if (isAdmin && request.method === "GET") {
    return new Response(dashboardHtml(), {
      headers: { ...htmlHeaders(), "X-Content-Type-Options": "nosniff" }
    });
  }
  if (!isApi) return null;
  if (!dbReady(env)) return Response.json({ error: "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY" }, { status: 500 });
  try {
    return await handleDashboardApi(request, env, url);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Request failed" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}


/**
 * Validate browser form submissions against the public request origin.
 * Vercel may terminate TLS and forward the request to the app over HTTP,
 * so the internal request URL alone is not always the browser-visible origin.
 */
function inspectSameOriginRequest(request, url) {
  const originHeader = request.headers.get("Origin");
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || "";
  const host = request.headers.get("host") || "";
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "";
  const proto = forwardedProto || url.protocol.replace(/:$/, "");
  const candidates = new Set([url.origin]);
  if (host && (url.protocol === "http:" || url.protocol === "https:")) {
    try { candidates.add(new URL(url.protocol + "//" + host).origin); } catch {}
  }
  if (forwardedHost && (proto === "http" || proto === "https")) {
    try { candidates.add(new URL(proto + "://" + forwardedHost).origin); } catch {}
  }
  let submittedOrigin = "";
  let parseError = "";
  if (originHeader) {
    try {
      const parsed = new URL(originHeader);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("Origin must use HTTP or HTTPS");
      submittedOrigin = parsed.origin;
    } catch (error) {
      parseError = error instanceof Error ? error.message : "Invalid Origin header";
    }
  }
  const ok = !originHeader || (!parseError && candidates.has(submittedOrigin));
  return {
    ok,
    reason: !originHeader ? "Origin header absent; same-origin check skipped." :
      parseError ? "Origin header could not be parsed." :
      ok ? "Origin matched an accepted request origin." : "Origin did not match any accepted request origin.",
    origin: originHeader || "(missing)",
    parsedOrigin: submittedOrigin || "(unavailable)",
    requestUrlOrigin: url.origin,
    host: host || "(missing)",
    forwardedHost: forwardedHost || "(missing)",
    forwardedProto: forwardedProto || "(missing)",
    effectiveProto: proto,
    acceptedOrigins: [...candidates],
    parseError: parseError || "(none)"
  };
}
function formatOriginDiagnostics(details) {
  return [
    "Origin validation diagnostics",
    "Reason: " + details.reason,
    "Browser Origin: " + details.origin,
    "Parsed Origin: " + details.parsedOrigin,
    "Application URL origin: " + details.requestUrlOrigin,
    "Host: " + details.host,
    "X-Forwarded-Host: " + details.forwardedHost,
    "X-Forwarded-Proto: " + details.forwardedProto,
    "Effective protocol: " + details.effectiveProto,
    "Accepted origins: " + details.acceptedOrigins.join(", "),
    "Parse error: " + details.parseError
  ].join("\n");
}
function missingDashboardConfig(env) {
  return ["DASHBOARD_USER", "DASHBOARD_PASSWORD"].filter(name =>
    typeof env[name] !== "string" || env[name].trim() === ""
  );
}

function htmlHeaders() {
  return { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
}

const SESSION_COOKIE = "irshadmcp_session";
const SESSION_SECONDS = 8 * 60 * 60;
function base64url(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function fromBase64url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return new TextDecoder().decode(Uint8Array.from(binary, c => c.charCodeAt(0)));
}
async function sessionSignature(env, value) {
  const secret = env.DASHBOARD_SESSION_SECRET || env.DASHBOARD_PASSWORD;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  let binary = "";
  for (const byte of new Uint8Array(signature)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
async function createDashboardSession(env, user) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = base64url(JSON.stringify({ user, expires }));
  const signature = await sessionSignature(env, payload);
  return payload + "." + signature;
}
function sessionCookie(token, maxAge) {
  return SESSION_COOKIE + "=" + token + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + maxAge;
}
async function hasDashboardSession(request, env) {
  if (missingDashboardConfig(env).length) return false;
  const cookieHeader = request.headers.get("Cookie") || "";
  const cookie = cookieHeader.split(";").map(v => v.trim()).find(v => v.startsWith(SESSION_COOKIE + "="));
  if (!cookie) return false;
  const token = cookie.slice(SESSION_COOKIE.length + 1);
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  let payload;
  try { payload = JSON.parse(fromBase64url(parts[0])); } catch { return false; }
  if (!payload || payload.user !== (env.DASHBOARD_USER) ||
      !Number.isInteger(payload.expires) || payload.expires <= Math.floor(Date.now() / 1000)) return false;
  try {
    const expected = await sessionSignature(env, parts[0]);
    return constantTimeEqual(parts[1], expected);
  } catch { return false; }
}
export async function dashboardAuth(request, env) {
  if (missingDashboardConfig(env).length) {
    return new Response("Dashboard is not configured. Set both DASHBOARD_USER and DASHBOARD_PASSWORD.", {
      status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }
  if (await hasDashboardSession(request, env)) return null;

  // Retain Basic auth for scripts and existing integrations; browsers use the sign-in screen.
  const auth = request.headers.get("Authorization") || "";
  if (auth.startsWith("Basic ")) {
    let decoded = "";
    try { decoded = atob(auth.slice(6)); } catch {}
    const colon = decoded.indexOf(":");
    const user = colon >= 0 ? decoded.slice(0, colon) : "";
    const pass = colon >= 0 ? decoded.slice(colon + 1) : "";
    if (constantTimeEqual(user, env.DASHBOARD_USER) &&
        constantTimeEqual(pass, env.DASHBOARD_PASSWORD)) return null;
  }
  return new Response("Authentication required", { status: 401, headers: { "Cache-Control": "no-store" } });
}

function constantTimeEqual(a, b) {
  const x = new TextEncoder().encode(String(a));
  const y = new TextEncoder().encode(String(b));
  let diff = x.length ^ y.length;
  const n = Math.max(x.length, y.length);
  for (let i = 0; i < n; i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

export async function handleDashboardApi(request, env, url) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };

  if (request.method === "GET" && url.pathname === "/api/notes") {
    const query = (url.searchParams.get("q") || "").trim().slice(0, 200);
    const tag = (url.searchParams.get("tag") || "").trim().slice(0, 40);

    const limit = Math.max(
      1,
      Math.min(
        100,
        Number.parseInt(url.searchParams.get("limit") || "100", 10) || 100
      )
    );

    const rows = await listNotes(env, { query, tag, limit });
    return Response.json(rows.map(parseNote), { headers });
  }

  if (request.method === "POST" && url.pathname === "/api/notes") {
    const body = await safeJson(request);

    if (!body) {
      return Response.json(
        { error: "Invalid JSON body" },
        { status: 400, headers }
      );
    }

    const title = cleanString(body.title, 200);
    const content = cleanString(body.content, 50000, false);

    if (!title || !content) {
      return Response.json(
        {
          error:
            "Title and content are required (max title 200, content 50000 characters)."
        },
        { status: 400, headers }
      );
    }

    const tags = cleanTags(
      Array.isArray(body.tags)
        ? body.tags
        : String(body.tags || "").split(",")
    );

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await insertNote(env, {
      id,
      title,
      content,
      tags: JSON.stringify(tags),
      created_at: now,
      updated_at: now
    });

    return Response.json(
      { id, title, content, tags, html: renderNoteHtml(content), created_at: now, updated_at: now },
      { status: 201, headers }
    );
  }

  if (url.pathname === "/api/memories") {
    if (request.method === "GET") {
      const query = (url.searchParams.get("q") || "").trim().slice(0, 200);
      const tag = (url.searchParams.get("tag") || "").trim().slice(0, 40);
      const limit = parseLimit(url.searchParams.get("limit"));
      return Response.json(
        await listOwnedRecords(env, "memories", {
          query,
          tag,
          limit,
          searchColumns: ["title", "content"]
        }),
        { headers }
      );
    }

    if (request.method === "POST") {
      const body = await safeJson(request);
      if (!body) return Response.json({ error: "Invalid JSON body" }, { status: 400, headers });
      const title = cleanString(body.title, 200);
      const content = cleanString(body.content, 500000, false);
      if (!title || !content) {
        return Response.json({ error: "Title and content are required." }, { status: 400, headers });
      }
      const row = await insertOwnedRecord(env, "memories", {
        id: crypto.randomUUID(),
        title,
        content,
        tags: cleanTags(Array.isArray(body.tags) ? body.tags : String(body.tags || "").split(",")),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
      return Response.json(row, { status: 201, headers });
    }
  }

  const memoryMatch = url.pathname.match(/^\/api\/memories\/([^/]+)$/);
  if (memoryMatch) {
    let id;
    try {
      id = decodeURIComponent(memoryMatch[1]);
    } catch {
      return Response.json({ error: "Invalid memory ID" }, { status: 400, headers });
    }
    if (request.method === "GET") {
      const row = await getOwnedRecord(env, "memories", "id", id);
      return row
        ? Response.json(row, { headers })
        : Response.json({ error: "Memory not found" }, { status: 404, headers });
    }
    if (request.method === "PUT") {
      const body = await safeJson(request);
      if (!body) return Response.json({ error: "Invalid JSON body" }, { status: 400, headers });
      const current = await getOwnedRecord(env, "memories", "id", id);
      if (!current) return Response.json({ error: "Memory not found" }, { status: 404, headers });
      const title = body.title === undefined ? current.title : cleanString(body.title, 200);
      const content = body.content === undefined ? current.content : cleanString(body.content, 500000, false);
      const tags = body.tags === undefined
        ? current.tags
        : cleanTags(Array.isArray(body.tags) ? body.tags : String(body.tags || "").split(","));
      if (!title || !content) {
        return Response.json({ error: "Title and content cannot be empty." }, { status: 400, headers });
      }
      const updated = await updateOwnedRecord(env, "memories", "id", id, {
        title, content, tags, updated_at: new Date().toISOString()
      });
      return updated
        ? Response.json(updated, { headers })
        : Response.json({ error: "Memory not found" }, { status: 404, headers });
    }
    if (request.method === "DELETE") {
      return await deleteOwnedRecord(env, "memories", "id", id)
        ? Response.json({ deleted: true, id }, { headers })
        : Response.json({ error: "Memory not found" }, { status: 404, headers });
    }
  }

  if (url.pathname === "/api/tasks") {
    if (request.method === "GET") {
      const query = (url.searchParams.get("q") || "").trim().slice(0, 200);
      const completedParam = url.searchParams.get("completed");
      const completed = completedParam === "true"
        ? true
        : completedParam === "false"
          ? false
          : undefined;
      const taskRows = await listOwnedRecords(env, "tasks", {
        query,
        completed,
        limit: parseLimit(url.searchParams.get("limit")),
        searchColumns: ["title", "description"]
      });
      const allMilestones = await listTaskMilestones(env);
      const grouped = new Map();
      for (const milestone of allMilestones) {
        const list = grouped.get(milestone.task_id) || [];
        list.push(milestone);
        grouped.set(milestone.task_id, list);
      }
      return Response.json(taskRows.map(task => ({
        ...task,
        milestones: grouped.get(task.task_id) || []
      })), { headers });
    }

    if (request.method === "POST") {
      const body = await safeJson(request);
      if (!body) return Response.json({ error: "Invalid JSON body" }, { status: 400, headers });
      const title = cleanString(body.title, 200);
      const description = body.description === undefined || body.description === null
        ? null
        : cleanString(body.description, 50000, false);
      const dueDate = dashboardDate(body.due_date);
      if (!title || (body.description != null && description === "")) {
        return Response.json({ error: "A title is required and description cannot be empty." }, { status: 400, headers });
      }
      if (dueDate === false) return Response.json({ error: "due_date must be a valid YYYY-MM-DD date." }, { status: 400, headers });
      if (body.milestones !== undefined && (!Array.isArray(body.milestones) || body.milestones.length > 100)) {
        return Response.json({ error: "milestones must be a list of up to 100 steps." }, { status: 400, headers });
      }
      const milestones = (body.milestones || []).map((item, index) => ({
        title: cleanString(item?.title, 200),
        description: item?.description == null ? null : cleanString(item.description, 10000, false),
        due_date: dashboardDate(item?.due_date)
      }));
      if (milestones.some((item, index) => !item.title || item.description === "" || item.due_date === false)) {
        return Response.json({ error: "Each milestone needs a title, a valid optional due date, and a non-empty optional description." }, { status: 400, headers });
      }
      const now = new Date().toISOString();
      const row = await insertOwnedRecord(env, "tasks", {
        task_id: crypto.randomUUID(), title, description, due_date: dueDate,
        is_completed: Boolean(body.is_completed), created_at: now, updated_at: now
      });
      const children = [];
      for (const milestone of milestones) {
        const child = await insertOwnedRecord(env, "task_milestones", {
          milestone_id: crypto.randomUUID(), task_id: row.task_id, ...milestone,
          is_completed: false, created_at: now, updated_at: now
        });
        children.push(child);
      }
      return Response.json({ ...row, milestones: children }, { status: 201, headers });
    }
  }

  const taskMilestoneCollection = url.pathname.match(/^\/api\/tasks\/([^/]+)\/milestones$/);
  if (taskMilestoneCollection) {
    let taskId;
    try { taskId = decodeURIComponent(taskMilestoneCollection[1]); }
    catch { return Response.json({ error: "Invalid task ID" }, { status: 400, headers }); }
    const task = await getOwnedRecord(env, "tasks", "task_id", taskId);
    if (!task) return Response.json({ error: "Task not found" }, { status: 404, headers });
    if (request.method === "GET") return Response.json(await listTaskMilestones(env, taskId), { headers });
    if (request.method === "POST") {
      const body = await safeJson(request);
      if (!body) return Response.json({ error: "Invalid JSON body" }, { status: 400, headers });
      const title = cleanString(body.title, 200);
      const description = body.description == null ? null : cleanString(body.description, 10000, false);
      const dueDate = dashboardDate(body.due_date);
      if (!title || (body.description != null && description === "")) return Response.json({ error: "A milestone title is required and description cannot be empty." }, { status: 400, headers });
      if (dueDate === false) return Response.json({ error: "due_date must be a valid YYYY-MM-DD date." }, { status: 400, headers });
      const now = new Date().toISOString();
      const row = await insertOwnedRecord(env, "task_milestones", {
        milestone_id: crypto.randomUUID(), task_id: taskId, title, description,
        due_date: dueDate, is_completed: false, created_at: now, updated_at: now
      });
      return Response.json(row, { status: 201, headers });
    }
  }

  const taskMilestoneMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)\/milestones\/([^/]+)$/);
  if (taskMilestoneMatch) {
    let taskId, milestoneId;
    try { taskId = decodeURIComponent(taskMilestoneMatch[1]); milestoneId = decodeURIComponent(taskMilestoneMatch[2]); }
    catch { return Response.json({ error: "Invalid milestone ID" }, { status: 400, headers }); }
    const current = await getOwnedRecord(env, "task_milestones", "milestone_id", milestoneId);
    if (!current || current.task_id !== taskId) return Response.json({ error: "Milestone not found" }, { status: 404, headers });
    if (request.method === "PUT") {
      const body = await safeJson(request);
      if (!body) return Response.json({ error: "Invalid JSON body" }, { status: 400, headers });
      const patch = {};
      if (body.title !== undefined) { patch.title = cleanString(body.title, 200); if (!patch.title) return Response.json({ error: "Title cannot be empty." }, { status: 400, headers }); }
      if (body.description !== undefined) { patch.description = body.description === null ? null : cleanString(body.description, 10000, false); if (patch.description === "") return Response.json({ error: "Description cannot be empty." }, { status: 400, headers }); }
      if (body.due_date !== undefined) { patch.due_date = dashboardDate(body.due_date); if (patch.due_date === false) return Response.json({ error: "due_date must be a valid YYYY-MM-DD date." }, { status: 400, headers }); }
      if (body.is_completed !== undefined) { if (typeof body.is_completed !== "boolean") return Response.json({ error: "is_completed must be a boolean." }, { status: 400, headers }); patch.is_completed = body.is_completed; }
      if (!Object.keys(patch).length) return Response.json({ error: "At least one milestone field must be provided." }, { status: 400, headers });
      patch.updated_at = new Date().toISOString();
      const updated = await updateOwnedRecord(env, "task_milestones", "milestone_id", milestoneId, patch);
      return updated ? Response.json(updated, { headers }) : Response.json({ error: "Milestone not found" }, { status: 404, headers });
    }
    if (request.method === "DELETE") return await deleteOwnedRecord(env, "task_milestones", "milestone_id", milestoneId)
      ? Response.json({ deleted: true, id: milestoneId }, { headers })
      : Response.json({ error: "Milestone not found" }, { status: 404, headers });
  }

  const taskMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)$/);
  if (taskMatch) {
    let id;
    try {
      id = decodeURIComponent(taskMatch[1]);
    } catch {
      return Response.json({ error: "Invalid task ID" }, { status: 400, headers });
    }
    if (request.method === "GET") {
      const row = await getOwnedRecord(env, "tasks", "task_id", id);
      return row
        ? Response.json({ ...row, milestones: await listTaskMilestones(env, id) }, { headers })
        : Response.json({ error: "Task not found" }, { status: 404, headers });
    }
    if (request.method === "PUT") {
      const body = await safeJson(request);
      if (!body) return Response.json({ error: "Invalid JSON body" }, { status: 400, headers });
      const current = await getOwnedRecord(env, "tasks", "task_id", id);
      if (!current) return Response.json({ error: "Task not found" }, { status: 404, headers });
      const patch = {};
      if (body.title !== undefined) {
        patch.title = cleanString(body.title, 200);
        if (!patch.title) return Response.json({ error: "Title cannot be empty." }, { status: 400, headers });
      }
      if (body.description !== undefined) {
        patch.description = body.description === null ? null : cleanString(body.description, 50000, false);
        if (patch.description === "") return Response.json({ error: "Description cannot be empty." }, { status: 400, headers });
      }
      if (body.due_date !== undefined) {
        patch.due_date = dashboardDate(body.due_date);
        if (patch.due_date === false) return Response.json({ error: "due_date must be a valid YYYY-MM-DD date." }, { status: 400, headers });
      }
      if (body.is_completed !== undefined) {
        if (typeof body.is_completed !== "boolean") {
          return Response.json({ error: "is_completed must be a boolean." }, { status: 400, headers });
        }
        patch.is_completed = body.is_completed;
      }
      if (!Object.keys(patch).length) {
        return Response.json({ error: "At least one task field must be provided." }, { status: 400, headers });
      }
      patch.updated_at = new Date().toISOString();
      const updated = await updateOwnedRecord(env, "tasks", "task_id", id, patch);
      return updated
        ? Response.json(updated, { headers })
        : Response.json({ error: "Task not found" }, { status: 404, headers });
    }
    if (request.method === "DELETE") {
      return await deleteOwnedRecord(env, "tasks", "task_id", id)
        ? Response.json({ deleted: true, id }, { headers })
        : Response.json({ error: "Task not found" }, { status: 404, headers });
    }
  }

  if (request.method === "GET" && url.pathname === "/api/pages") {
    const query = (url.searchParams.get("q") || "").trim().slice(0, 200);

    const limit = Math.max(
      1,
      Math.min(
        100,
        Number.parseInt(url.searchParams.get("limit") || "100", 10) || 100
      )
    );

    const rows = await listPages(env, { query, limit });
    return Response.json(
      rows.map(p => pageView(p, url.origin)),
      { headers }
    );
  }

  const pageMatch = url.pathname.match(/^\/api\/pages\/([^/]+)$/);

  if (pageMatch) {
    let slug;

    try {
      slug = decodeURIComponent(pageMatch[1]).trim().toLowerCase();
    } catch {
      return Response.json({ error: "Invalid slug" }, { status: 400, headers });
    }

    if (!isValidSlug(slug)) {
      return Response.json({ error: "Invalid slug" }, { status: 400, headers });
    }

    if (request.method === "GET") {
      const row = await getPage(env, slug);

      return row
        ? Response.json(pageView(row, url.origin), { headers })
        : Response.json({ error: "Page not found" }, { status: 404, headers });
    }

    if (request.method === "DELETE") {
      return (await deletePage(env, slug))
        ? Response.json({ deleted: true, slug }, { headers })
        : Response.json({ error: "Page not found" }, { status: 404, headers });
    }
  }

  const match = url.pathname.match(/^\/api\/notes\/([^/]+)$/);

  if (match) {
    let noteId;

    try {
      noteId = decodeURIComponent(match[1]);
    } catch {
      return Response.json(
        { error: "Invalid note ID" },
        { status: 400, headers }
      );
    }

    if (request.method === "GET") {
      const row = await getNote(env, noteId);

      return row
        ? Response.json(parseNote(row), { headers })
        : Response.json({ error: "Note not found" }, { status: 404, headers });
    }

    if (request.method === "PUT") {
      const body = await safeJson(request);

      if (!body) {
        return Response.json(
          { error: "Invalid JSON body" },
          { status: 400, headers }
        );
      }

      const current = await getNote(env, noteId);

      if (!current) {
        return Response.json(
          { error: "Note not found" },
          { status: 404, headers }
        );
      }

      const title = body.title === undefined
        ? current.title
        : cleanString(body.title, 200);

      const content = body.content === undefined
        ? current.content
        : cleanString(body.content, 50000, false);

      const tags = body.tags === undefined
        ? parseTags(current.tags)
        : cleanTags(
            Array.isArray(body.tags)
              ? body.tags
              : String(body.tags || "").split(",")
          );

      if (!title || !content) {
        return Response.json(
          { error: "Title and content cannot be empty." },
          { status: 400, headers }
        );
      }

      const updated = await updateNote(env, noteId, {
        title,
        content,
        tags: JSON.stringify(tags),
        updated_at: new Date().toISOString()
      });

      return updated
        ? Response.json(parseNote(updated), { headers })
        : Response.json({ error: "Note not found" }, { status: 404, headers });
    }

    if (request.method === "DELETE") {
      return (await deleteNote(env, noteId))
        ? Response.json({ deleted: true, id: noteId }, { headers })
        : Response.json({ error: "Note not found" }, { status: 404, headers });
    }
  }

  if (request.method === "GET" && url.pathname === "/api/skills") {
    const query = (url.searchParams.get("q") || "").trim().slice(0, 200);
    const tag = (url.searchParams.get("tag") || "").trim().slice(0, 40);

    const limit = Math.max(
      1,
      Math.min(100, Number.parseInt(url.searchParams.get("limit") || "100", 10) || 100)
    );

    const rows = await listSkills(env, { query, tag, limit });
    return Response.json(rows.map(parseNote), { headers });
  }

  if (request.method === "POST" && url.pathname === "/api/skills") {
    const body = await safeJson(request);

    if (!body) {
      return Response.json({ error: "Invalid JSON body" }, { status: 400, headers });
    }

    const title = cleanString(body.title, 200);
    const content = cleanString(body.content, 50000, false);

    if (!title || !content) {
      return Response.json(
        { error: "Title and content are required (max title 200, content 50000 characters)." },
        { status: 400, headers }
      );
    }

    const tags = cleanTags(
      Array.isArray(body.tags) ? body.tags : String(body.tags || "").split(",")
    );

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await insertSkill(env, {
      id,
      title,
      content,
      tags: JSON.stringify(tags),
      created_at: now,
      updated_at: now
    });

    return Response.json(
      { id, title, content, tags, html: renderNoteHtml(content), created_at: now, updated_at: now },
      { status: 201, headers }
    );
  }

  const skillMatch = url.pathname.match(/^\/api\/skills\/([^/]+)$/);

  if (skillMatch) {
    let skillId;

    try {
      skillId = decodeURIComponent(skillMatch[1]);
    } catch {
      return Response.json({ error: "Invalid skill ID" }, { status: 400, headers });
    }

    if (request.method === "GET") {
      const row = await getSkill(env, skillId);

      return row
        ? Response.json(parseNote(row), { headers })
        : Response.json({ error: "Skill not found" }, { status: 404, headers });
    }

    if (request.method === "PUT") {
      const body = await safeJson(request);

      if (!body) {
        return Response.json({ error: "Invalid JSON body" }, { status: 400, headers });
      }

      const current = await getSkill(env, skillId);

      if (!current) {
        return Response.json({ error: "Skill not found" }, { status: 404, headers });
      }

      const title = body.title === undefined
        ? current.title
        : cleanString(body.title, 200);
      const content = body.content === undefined
        ? current.content
        : cleanString(body.content, 50000, false);
      const tags = body.tags === undefined
        ? parseTags(current.tags)
        : cleanTags(Array.isArray(body.tags) ? body.tags : String(body.tags || "").split(","));

      if (!title || !content) {
        return Response.json({ error: "Title and content cannot be empty." }, { status: 400, headers });
      }

      const updated = await updateSkill(env, skillId, {
        title,
        content,
        tags: JSON.stringify(tags),
        updated_at: new Date().toISOString()
      });

      return updated
        ? Response.json(parseNote(updated), { headers })
        : Response.json({ error: "Skill not found" }, { status: 404, headers });
    }

    if (request.method === "DELETE") {
      return (await deleteSkill(env, skillId))
        ? Response.json({ deleted: true, id: skillId }, { headers })
        : Response.json({ error: "Skill not found" }, { status: 404, headers });
    }
  }

  return Response.json({ error: "Not found" }, { status: 404, headers });
}

async function safeJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function parseLimit(value) {
  return Math.max(1, Math.min(100, Number.parseInt(value || "100", 10) || 100));
}

function dashboardDate(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    ? value
    : false;
}


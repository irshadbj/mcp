function escapeHtml(value) { return String(value ?? "").replace(/[&<>"]/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;" }[ch])); }

export function dashboardHtml(username = "") {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<link rel="icon" type="image/svg+xml" href="/logo.svg">
<title>IrshadMCP · Admin Dashboard</title>
<style>
:root {
  color-scheme: light;
  --ink: #172033;
  --muted: #687386;
  --line: #e3e8ef;
  --bg: #f5f7fb;
  --accent: #3157d5;
}
* { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font: 15px/1.5 system-ui, -apple-system, Segoe UI, sans-serif;
}
header {
  background: #fff;
  border-bottom: 1px solid var(--line);
  padding: 20px max(20px, calc((100% - 1180px)/2));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.brand { display: flex; align-items: center; gap: 12px; }
.brand img { width: 40px; height: 40px; border-radius: 10px; }
h1 { font-size: 22px; margin: 0; }
main {
  max-width: 1180px;
  margin: 24px auto;
  padding: 0 18px;
  display: block;
  gap: 20px;
}
.panel {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 18px;
  min-width: 0;
}
.toolbar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 14px 0;
}
input, textarea {
  font: inherit;
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #cfd6e2;
  border-radius: 9px;
  background: white;
  color: var(--ink);
}
textarea { min-height: 250px; resize: vertical; }
label {
  display: block;
  font-weight: 650;
  margin: 12px 0 5px;
}
button {
  font: inherit;
  border: 0;
  border-radius: 9px;
  padding: 10px 14px;
  cursor: pointer;
  background: var(--accent);
  color: white;
  font-weight: 650;
}
button.secondary { background: #eef1f7; color: #27334a; }
button.danger { background: #b42335; }
.note {
  border: 1px solid var(--line);
  border-radius: 11px;
  padding: 13px;
  margin-top: 10px;
  cursor: pointer;
}
.note:hover { border-color: #9aadef; }
.note h3 {
  margin: 0 0 5px;
  font-size: 16px;
  overflow-wrap: anywhere;
}
.meta, .preview { color: var(--muted); font-size: 13px; }
.preview {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 65px;
  overflow: hidden;
}
.notePreview {
  background: #f8faff;
  border-left: 3px solid var(--accent);
  border-radius: 8px;
  padding: 10px 12px;
  margin-top: 9px;
  font-size: 13px;
  line-height: 1.5;
  max-height: 130px;
  overflow: hidden;
  overflow-wrap: anywhere;
}
.notePreview > :first-child { margin-top: 0; }
.notePreview > :last-child { margin-bottom: 0; }
.notePreview h1, .notePreview h2, .notePreview h3 { font-size: 14px; margin: 8px 0 4px; }
.notePreview p { margin: 0 0 7px; }
.notePreview ul, .notePreview ol { margin: 0 0 7px; padding-left: 20px; }
.notePreview pre { background: #101828; color: #e7edff; padding: 8px; border-radius: 7px; overflow: hidden; }
.notePreview pre code { background: none; color: inherit; padding: 0; }
.notePreview blockquote { margin: 7px 0; padding: 2px 9px; border-left: 2px solid var(--accent); color: var(--muted); }
.tags { display: flex; gap: 5px; flex-wrap: wrap; margin-top: 8px; }
.tag {
  font-size: 12px;
  background: #edf1ff;
  color: #334a9d;
  border-radius: 20px;
  padding: 2px 8px;
}
.noteBody { overflow-wrap: anywhere; }
.noteBody > :first-child { margin-top: 0; }
.noteBody > :last-child { margin-bottom: 0; }
.noteBody h1 { font-size: 23px; margin: 18px 0 8px; }
.noteBody h2 { font-size: 19px; margin: 16px 0 7px; }
.noteBody h3 { font-size: 16px; margin: 14px 0 6px; }
.noteBody p { margin: 0 0 11px; line-height: 1.65; }
.noteBody ul, .noteBody ol { margin: 0 0 12px; padding-left: 22px; }
.noteBody li { margin: 4px 0; }
.noteBody a { color: var(--accent); }
.noteBody code { background: #eef1f7; border-radius: 5px; padding: 2px 5px; font: 13px ui-monospace, Consolas, monospace; }
.noteBody pre { background: #101828; color: #e7edff; padding: 13px; border-radius: 10px; overflow: auto; }
.noteBody pre code { background: none; color: inherit; padding: 0; }
.noteBody blockquote { margin: 12px 0; padding: 4px 14px; border-left: 3px solid var(--accent); color: var(--muted); background: #fff; }
.noteBody hr { border: 0; border-top: 1px solid var(--line); margin: 16px 0; }
.pageCard { display: flex; justify-content: space-between; gap: 12px; align-items: center; cursor: default; }
.pageCard:hover { border-color: var(--line); }
.pageCard h3 { margin-bottom: 3px; }
.pageCard .preview { max-height: none; }
.pageActions { display: flex; gap: 7px; flex-shrink: 0; }
.mini { font: inherit; font-size: 13px; font-weight: 650; border: 1px solid #cfd6e2; background: #fff; color: var(--ink); border-radius: 8px; padding: 6px 10px; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; }
.mini:hover { border-color: #9aadef; }
button.mini.danger { background: #b42335; border-color: #b42335; color: #fff; }
#status{min-height:24px;color:var(--muted);margin-top:10px}dialog{width:min(720px,calc(100% - 28px));max-height:calc(100dvh - 28px);overflow:auto;padding:0;border:0;background:transparent}dialog::backdrop{background:rgba(15,23,42,.56);backdrop-filter:blur(3px)}dialog .panel{box-shadow:0 24px 80px rgba(15,23,42,.22)}.dialogHeader{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}.dialogHeader h2{margin:0}#status{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:10;background:#172033;color:#fff;padding:9px 14px;border-radius:10px;max-width:calc(100% - 28px)}
.empty { color: var(--muted); padding: 20px 0; }
.recordForm[hidden] { display: none !important; }
.recordForm { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 14px 0; }
.recordForm textarea { grid-column: 1 / -1; min-height: 110px; }
.recordForm .toolbar { grid-column: 1 / -1; margin: 0; }
.recordActions { display: flex; gap: 7px; align-items: center; flex-shrink: 0; }
.taskCard { display: flex; align-items: flex-start; gap: 10px; }
.taskCard input[type="checkbox"] { width: auto; margin-top: 5px; }
.taskCard.done h3 { text-decoration: line-through; color: var(--muted); }
.inlineEdit { margin-top: 10px; }
@media (max-width: 600px) { .recordForm { grid-template-columns: 1fr; } .recordForm textarea, .recordForm .toolbar { grid-column: auto; } }
@media (max-width: 800px) {
  main { margin-top: 14px; }
  header { padding: 16px 18px; }
  textarea { min-height: 180px; }
}
/* Dashboard visual system */
:root {
  --ink: #17243b;
  --muted: #718096;
  --line: #e6ebf3;
  --bg: #f3f6fc;
  --accent: #435ee8;
  --accent-dark: #354bc2;
  --shadow-sm: 0 2px 8px rgba(28, 43, 76, .05), 0 1px 2px rgba(28, 43, 76, .04);
  --shadow-card: 0 10px 28px rgba(31, 48, 84, .07), 0 2px 7px rgba(31, 48, 84, .04);
}
body {
  min-height: 100vh;
  background:
    radial-gradient(ellipse at 12% 0%, rgba(86, 116, 255, .09), transparent 34rem),
    linear-gradient(180deg, #f8faff 0%, var(--bg) 420px);
  color: var(--ink);
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
header {
  position: sticky;
  top: 0;
  z-index: 5;
  min-height: 82px;
  padding-top: 14px;
  padding-bottom: 14px;
  background: rgba(255, 255, 255, .9);
  border-bottom-color: rgba(220, 227, 239, .9);
  box-shadow: 0 4px 20px rgba(29, 45, 80, .045);
  backdrop-filter: blur(16px);
}
.brand img {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  box-shadow: 0 5px 13px rgba(49, 87, 213, .22);
}
h1 { letter-spacing: -.035em; font-weight: 760; }
.brand .meta { margin-top: 2px; font-size: 12px; }
main {
  max-width: 1240px;
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  align-items: start;
  gap: 20px;
  margin-top: 30px;
  margin-bottom: 60px;
}
main > .panel { margin-top: 0 !important; }
main > .panel:nth-of-type(1) { grid-column: 1 / -1; }
main > .panel:nth-of-type(n + 2) { grid-column: span 6; }
.panel {
  padding: 22px;
  border: 1px solid rgba(224, 231, 242, .95);
  border-radius: 18px;
  box-shadow: var(--shadow-card);
  transition: box-shadow .2s ease, transform .2s ease, border-color .2s ease;
}
.panel:hover {
  border-color: #d7e0f1;
  box-shadow: 0 13px 32px rgba(31, 48, 84, .09), 0 3px 8px rgba(31, 48, 84, .04);
}
main > .panel > h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  color: #1c2a43;
  font-size: 17px;
  font-weight: 740;
  letter-spacing: -.02em;
}
main > .panel > h2::before {
  width: 8px;
  height: 8px;
  flex: 0 0 8px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 4px rgba(67, 94, 232, .1);
  content: "";
}
main > .panel > .meta { margin: 8px 0 0; line-height: 1.6; }
.toolbar { gap: 10px; }
input, textarea {
  min-height: 43px;
  border-color: #dce3ee;
  border-radius: 10px;
  box-shadow: inset 0 1px 2px rgba(23, 36, 59, .025), var(--shadow-sm);
  transition: border-color .18s ease, box-shadow .18s ease;
}
input:focus, textarea:focus {
  outline: none;
  border-color: #8294f4;
  box-shadow: 0 0 0 4px rgba(67, 94, 232, .12), var(--shadow-sm);
}
button {
  border-radius: 10px;
  box-shadow: 0 5px 12px rgba(53, 75, 194, .2);
  transition: background .18s ease, box-shadow .18s ease, transform .18s ease;
}
button:hover {
  background: var(--accent-dark);
  box-shadow: 0 8px 16px rgba(53, 75, 194, .25);
  transform: translateY(-1px);
}
button.secondary { box-shadow: 0 2px 5px rgba(23, 36, 59, .06); }
button.secondary:hover { background: #e2e8f4; box-shadow: var(--shadow-sm); }
button.danger, button.mini.danger { box-shadow: 0 4px 10px rgba(180, 35, 53, .16); }
.note {
  padding: 16px;
  border-color: #e8edf5;
  border-radius: 13px;
  background: linear-gradient(145deg, #fff, #fcfdff);
  box-shadow: var(--shadow-sm);
  transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
}
.note:hover {
  border-color: #d5def3;
  box-shadow: 0 9px 22px rgba(31, 48, 84, .09);
  transform: translateY(-2px);
}
.note h3 { color: #24334e; font-weight: 700; }
.notePreview {
  border-left-color: #667ef0;
  border-radius: 0 9px 9px 0;
  background: #f7f9ff;
}
.tag {
  padding: 3px 9px;
  border: 1px solid #e0e7ff;
  background: #f0f3ff;
  color: #4257b8;
  font-weight: 620;
}
.pageActions .mini, .recordActions .mini {
  border-radius: 9px;
  box-shadow: var(--shadow-sm);
  transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease;
}
.pageActions .mini:hover, .recordActions .mini:hover {
  box-shadow: var(--shadow-card);
  transform: translateY(-1px);
}
.recordForm {
  padding: 14px;
  border: 1px solid #e8edf5;
  border-radius: 13px;
  background: #f9faff;
}
.taskCard { align-items: center; gap: 13px; }
.taskCard input[type="checkbox"] {
  width: 18px;
  height: 18px;
  accent-color: var(--accent);
}
.taskCard.done { background: #f9fbff; }
.empty { color: #8290a4; }
.recordDiagnostics { margin-top:12px; padding:12px; border:1px solid #e1e7f0; border-radius:10px; background:#f8faff; color:#526078; font:12px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace; white-space:pre-wrap; overflow-wrap:anywhere; }
.recordDiagnostics[hidden] { display:none !important; }
.recordDiagnostics.error { border-color:#f0c7c7; background:#fff8f8; color:#8c3030; }
.recordDiagnostics.ok { border-color:#cfe6d6; background:#f7fcf8; color:#28623b; }

#status {
  min-height: auto;
  padding: 11px 17px;
  border: 1px solid rgba(255, 255, 255, .12);
  box-shadow: 0 12px 32px rgba(16, 24, 40, .25);
  font-size: 13px;
}
dialog .panel {
  border: 1px solid rgba(255, 255, 255, .65);
  border-radius: 20px;
  box-shadow: 0 32px 90px rgba(15, 23, 42, .3);
}
@media (max-width: 900px) {
  .dashboardColumns { flex-direction:column; }
  .dashboardColumn { width:100%; flex:1 1 auto; }
}
@media (max-width: 800px) {
  main { margin-top: 18px; }
  header { padding: 12px 16px; flex-wrap: wrap; }
  header > div:last-child { flex-wrap: wrap; }
  main > .panel { padding: 18px; }
}

/* Compact navigation, panel actions and gap-free dashboard columns. */
header { min-height:50px; padding-top:6px; padding-bottom:6px; }
.brand img { width:34px; height:34px; border-radius:10px; }
header h1 { font-size:18px; }

main { display:block; margin-top:22px; }
.dashboardColumns { display:flex; align-items:flex-start; gap:20px; }
.dashboardColumn { display:flex; flex:1 1 0; min-width:0; flex-direction:column; gap:20px; }
.dashboardColumn > .panel { width:100%; margin:0 !important; }
.taskChecklist { margin:8px 0 0; }
.milestoneRow { display:flex; align-items:center; gap:9px; padding:7px 0; border-bottom:1px solid #edf0f6; font-size:13px; }
.milestoneRow:last-child { border-bottom:0; }
.milestoneRow label { display:flex; align-items:center; gap:9px; flex:1; margin:0; font-weight:500; }
.milestoneRow input { width:16px; height:16px; min-height:0; margin:0; accent-color:var(--accent); }
.milestoneRow.done span { color:var(--muted); text-decoration:line-through; }
.milestoneAdd { margin-top:8px; }
.booklet { border:1px solid #e8edf5; border-radius:12px; margin:9px 0; overflow:hidden; background:#fff; }
.booklet summary { cursor:pointer; padding:12px 14px; font-weight:700; color:#263653; }
.bookletPages { padding:0 12px 10px; }
.pageOrder{display:flex;gap:5px;flex-wrap:wrap;margin-top:8px;align-items:center}.pageCard[draggable="true"]{cursor:grab}.pageCard.dragging{opacity:.42;border:2px dashed var(--accent)}.pageCard.drag-over{outline:2px solid var(--accent);outline-offset:2px}.dragHint{font-size:12px;color:var(--muted);margin:5px 0 8px}.pageOrder select{width:auto;max-width:170px;min-height:30px;padding:4px 7px;font-size:12px}.pageOrder .mini{padding:5px 8px}.recordCard{cursor:pointer}.recordCard:focus{outline:3px solid rgba(67,94,232,.22);outline-offset:2px}
@media (max-width:900px) { .dashboardColumns { flex-direction:column; } .dashboardColumn { width:100%; } }
.panelHeading { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:12px; }
.panelHeading h2 { display:flex; align-items:center; gap:10px; margin:0 !important; color:#1c2a43; font-size:17px; font-weight:740; letter-spacing:-.02em; }
.panelHeading h2::before { width:8px; height:8px; flex:0 0 8px; border-radius:50%; background:var(--accent); box-shadow:0 0 0 4px rgba(67,94,232,.1); content:""; }
.panelHeading button { flex:0 0 auto; padding:8px 12px; font-size:13px; }
.taskChecklist { margin:8px 0 0; }
.milestoneRow { display:flex; align-items:center; gap:9px; padding:7px 0; border-bottom:1px solid #edf0f6; font-size:13px; }
.milestoneRow:last-child { border-bottom:0; }
.milestoneRow label { display:flex; align-items:center; gap:9px; flex:1; margin:0; font-weight:500; }
.milestoneRow input { width:16px; height:16px; min-height:0; margin:0; accent-color:var(--accent); }
.milestoneRow.done span { color:var(--muted); text-decoration:line-through; }
.booklet { border:1px solid #e8edf5; border-radius:12px; margin:9px 0; overflow:hidden; background:#fff; }
.booklet summary { cursor:pointer; padding:12px 14px; font-weight:700; color:#263653; }
.bookletPages { padding:0 12px 10px; }
.recordDiagnostics { display:none; }
.recordDiagnostics.error, .recordDiagnostics.ok { display:block; }
@media (max-width:900px) { main { column-count:1; } main > .panel:first-child { column-span:none; } }
@media (max-width:800px) { header { min-height:56px; padding:8px 16px; flex-wrap:nowrap; } .brand img { width:32px; height:32px; } header > div:last-child { flex-wrap:nowrap; } main { margin-top:16px; } }
</style>
</head>
<body>
<header>
  <div class="brand">
    <img src="/logo.svg" alt="IrshadMCP logo">
    <div>
      <h1>IrshadMCP</h1><div class="meta">Signed in as <strong>${escapeHtml(username)}</strong></div>
    </div>
  </div>
  <div style="display:flex;gap:14px;align-items:center"><a class="meta" href="/" style="text-decoration:none">← Home</a><a class="meta" href="/logout" style="text-decoration:none">Sign out ↗</a></div>
</header>

<main><div class="dashboardColumns"><div class="dashboardColumn leftColumn"><section id="tasksPanel" class="panel"><div class="panelHeading"><h2>Tasks</h2><button id="newTaskBtn" type="button">+ New task</button></div><p class="meta">Each task can contain multiple milestones, keeping related steps together.</p><form id="taskCreate" class="recordForm" hidden><input name="title" maxlength="200" required placeholder="Task title"><input name="due_date" type="date" aria-label="Due date"><input name="description" maxlength="50000" placeholder="Description"><textarea name="milestones" maxlength="20000" placeholder="Milestones — one step per line&#10;Purchase domain&#10;Purchase hosting&#10;Configure DNS&#10;Deploy website"></textarea><div class="meta">Add the steps that belong to this task, one milestone per line.</div><div class="toolbar"><button type="submit">Save task</button><button type="button" class="secondary" data-cancel-create>Cancel</button></div></form><div id="tasks"><p class="empty">Loading tasks…</p></div><div id="taskDebug" class="recordDiagnostics" aria-live="polite" hidden></div></section><section id="skillsPanel" class="panel"><div class="panelHeading"><h2>Skills</h2><button id="newSkillBtn" class="secondary">+ New skill</button></div><p class="meta">Reusable how-to guides saved through the MCP <code>create_skill</code> tool — kept separate from notes.</p><div id="skills"><p class="empty">Loading skills…</p></div><div id="skillsDebug" class="recordDiagnostics" aria-live="polite" hidden></div></section><section id="memoriesPanel" class="panel"><div class="panelHeading"><h2>Memories</h2><button id="newMemoryBtn" type="button">+ New memory</button></div><p class="meta">Private context records associated with the configured user.</p><form id="memoryCreate" class="recordForm" hidden><input name="title" maxlength="200" required placeholder="Memory title"><input name="tags" placeholder="Tags (comma-separated)"><textarea name="content" maxlength="500000" required placeholder="Memory content"></textarea><div class="toolbar"><button type="submit">Save memory</button><button type="button" class="secondary" data-cancel-create>Cancel</button></div></form><div id="memories"><p class="empty">Loading memories…</p></div><div id="memoryDebug" class="recordDiagnostics" aria-live="polite" hidden></div></section></div><div class="dashboardColumn rightColumn"><section id="notesPanel" class="panel"><div class="panelHeading"><h2>All notes</h2><button id="newBtn">+ New note</button></div><div class="toolbar"><input id="search" placeholder="Search title, content, or tags…" aria-label="Search notes"></div><div id="notes"><p class="empty">Loading notes…</p></div><div id="notesDebug" class="recordDiagnostics" aria-live="polite" hidden></div></section><section id="pagesPanel" class="panel"><h2>Published pages</h2><p class="meta">HTML pages published by your AI assistant through the MCP <code>publish_page</code> tool, arranged in booklets on the <code>/pages</code> shelf.</p><div id="pages"><p class="empty">Loading pages…</p></div><div id="pagesDebug" class="recordDiagnostics" aria-live="polite" hidden></div></section></div></div></main><div id="status" role="status" aria-live="polite"></div><dialog id="editorDialog" aria-labelledby="formTitle"><section class="panel"><div class="dialogHeader"><h2 id="formTitle">Create a note</h2><button type="button" class="secondary" id="closeEditor">Close</button></div><form id="editor"><input type="hidden" id="id"><label for="title">Title</label><input id="title" maxlength="200" required placeholder="Note title"><label for="content">Content</label><textarea id="content" maxlength="50000" required placeholder="Write your note… Markdown headings, lists and links will be formatted."></textarea><label for="tags">Tags (comma-separated)</label><input id="tags" placeholder="work, study, ideas"><div class="toolbar"><button type="submit">Save note</button><button type="button" class="secondary" id="clearBtn">Clear fields</button><button type="button" class="danger" id="deleteBtn" hidden>Delete</button></div></form></section></dialog>

<dialog id="readerDialog" aria-labelledby="readerTitle"><section class="panel"><div class="dialogHeader"><h2 id="readerTitle">Note</h2><button type="button" class="secondary" id="closeReader">Close</button></div><div class="meta" id="readerMeta"></div><div class="tags" id="readerTags"></div><article class="noteBody" id="readerBody" style="margin-top:16px"></article><div class="toolbar"><button type="button" id="readerEdit">Edit note</button><button type="button" class="danger" id="readerDelete" hidden>Delete</button></div></section></dialog>

<script>
const $=id=>document.getElementById(id);let notes=[],pages=[],skills=[],reading=null,editingKind="note";
async function api(path,options={}){const method=String(options.method||"GET").toUpperCase();let response;try{response=await fetch(path,{...options,cache:"no-store",headers:{"Content-Type":"application/json","Accept":"application/json",...(options.headers||{})}});}catch(cause){const error=new Error("Network request failed: "+(cause?.message||String(cause)));error.status=0;error.diagnostics={stage:"browser-network",method,path,message:cause?.message||String(cause)};throw error;}const raw=await response.text();let data;try{data=raw?JSON.parse(raw):null;}catch{data={error:"Server returned non-JSON content (HTTP "+response.status+").",response_preview:raw.slice(0,500)};}if(!response.ok){const error=new Error(data?.error||("Request failed (HTTP "+response.status+")."));error.status=response.status;error.diagnostics={...(data?.diagnostics||{}),stage:data?.diagnostics?.stage||"HTTP/API",method,path,status:response.status,response_preview:data?.response_preview||undefined};throw error;}if(data===null)throw Object.assign(new Error("The server returned an empty response."),{status:response.status,diagnostics:{stage:"response-parse",method,path,status:response.status}});return data;}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function formatDebugError(error){const d=error?.diagnostics||{};return ["Error: "+(error?.message||String(error)),"HTTP status: "+(error?.status||d.status||"not available"),"Stage: "+(d.stage||"browser/API"),"Method: "+(d.method||"unknown"),"Endpoint: "+(d.path||"unknown"),"Database table: "+(d.table||"not reported"),...(d.code?["Database code: "+d.code]:[]),...(d.details?["Details: "+d.details]:[]),...(d.hint?["Hint: "+d.hint]:[]),...(d.response_preview?["Response preview: "+d.response_preview]:[])].join("\\n");}
function showSectionDebug(id,endpoint,detail,isError=false){const el=$(id);if(!el)return;el.className="recordDiagnostics"+(isError?" error":" ok");el.hidden=false;el.textContent=endpoint+"\\n"+detail;}
function render(){const q=$("search").value.trim().toLowerCase();const found=notes.filter(n=>(!q||(n.title+" "+n.content+" "+(n.tags||[]).join(" ")).toLowerCase().includes(q)));$("notes").innerHTML=found.length?found.map(n=>'<article class="note" data-id="'+esc(n.id)+'" tabindex="0" role="button" aria-label="Read '+esc(n.title)+'"><h3>'+esc(n.title)+'</h3><div class="meta">Updated '+esc(new Date(n.updated_at).toLocaleString())+'</div><div class="notePreview">'+(n.html||"<p>"+esc(n.content)+"</p>")+'</div><div class="tags">'+(n.tags||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join("")+'</div></article>').join(""):'<p class="empty">No matching notes.</p>';}
async function load(){$("notes").innerHTML='<p class="empty">Loading notes…</p>';try{notes=await api("/api/notes");if(!Array.isArray(notes))throw new Error("Expected a JSON array from /api/notes.");render();showSectionDebug("notesDebug","GET /api/notes",notes.length+" note(s) loaded.");}catch(e){$("notes").innerHTML='<p class="empty">ERROR: Notes could not be loaded. '+esc(e.message)+'</p>';showSectionDebug("notesDebug","GET /api/notes",formatDebugError(e),true);}}
function clearForm(){$("id").value="";$("title").value="";$("content").value="";$("tags").value="";$("formTitle").textContent=editingKind==="skill"?"Create a skill":"Create a note";$("deleteBtn").hidden=true;}
function openEditor(){if(!$("editorDialog").open)$("editorDialog").showModal();$("title").focus();}
function closeEditor(){if($("editorDialog").open)$("editorDialog").close();}
function edit(n,kind="note"){editingKind=kind;$("id").value=n.id;$("title").value=n.title;$("content").value=n.content;$("tags").value=(n.tags||[]).join(", ");$("formTitle").textContent=kind==="skill"?"Edit skill":"Edit note";$("deleteBtn").hidden=false;openEditor();}
function openReader(n,kind="note"){recordReading=null;$("readerDelete").hidden=true;$("readerEdit").hidden=false;$("readerEdit").textContent=kind==="skill"?"Edit skill":"Edit note";reading=Object.assign({kind},n);$("readerTitle").textContent=n.title;$("readerMeta").textContent="Updated "+new Date(n.updated_at).toLocaleString();$("readerTags").innerHTML=(n.tags||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join("");$("readerBody").innerHTML=n.html||"<p>"+esc(n.content)+"</p>";if(!$("readerDialog").open)$("readerDialog").showModal();}
function closeReader(){if($("readerDialog").open)$("readerDialog").close();}
function activateFrom(getList,kind){return e=>{const card=e.target.closest("[data-id]");if(!card)return;const n=getList().find(x=>x.id===card.dataset.id);if(n)openReader(n,kind);};}
function bindActivation(el,getList,kind){const run=activateFrom(getList,kind);el.addEventListener("click",run);el.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.closest("[data-id]")){e.preventDefault();run(e);}});}
bindActivation($("notes"),()=>notes,"note");bindActivation($("skills"),()=>skills,"skill");
$("closeReader").onclick=closeReader;
$("readerDialog").addEventListener("click",e=>{if(e.target===$("readerDialog"))closeReader();});
function pageCard(p,items,index){
 const url=p.url||("/pages/"+encodeURIComponent(p.slug)),names=[...new Set(pages.map(x=>(x.booklet||"").trim()).filter(Boolean))];
 const opts=['<option value="">Unfiled</option>',...names.map(n=>'<option value="'+esc(n)+'" '+(n===(p.booklet||"").trim()?'selected':'')+'>'+esc(n)+'</option>')].join("");
 return '<article class="note pageCard" draggable="true" data-page-drag="'+esc(p.slug)+'" title="Drag this page to change its order"><div style="min-width:0;flex:1"><h3>⠿ '+esc(p.title)+'</h3><div class="meta">'+esc(url)+' · Updated '+esc(new Date(p.updated_at).toLocaleString())+'</div><div class="pageOrder"><select aria-label="Move page to booklet" data-page-booklet="'+esc(p.slug)+'">'+opts+'</select><button class="mini" type="button" data-page-move="'+esc(p.slug)+'">Move booklet</button></div></div><div class="pageActions"><a class="mini" href="'+esc(url)+'" target="_blank" rel="noopener">Open page ↗</a><button class="mini danger" type="button" data-slug="'+esc(p.slug)+'">Delete</button></div></article>';
}
function renderPages(){
 if(!pages.length){$("pages").innerHTML='<p class="empty">No pages published yet. Ask your AI assistant to publish one.</p>';return;}
 const groups=new Map();for(const p of pages){const name=(p.booklet||"").trim(),key=name||"__unfiled";if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);}
 const html=[],keys=[...groups.keys()].sort((a,b)=>a==="__unfiled"?-1:b==="__unfiled"?1:a.localeCompare(b));
 for(const key of keys){const items=groups.get(key).slice().sort((a,b)=>(Number(a.sort_order)||0)-(Number(b.sort_order)||0)||String(a.title).localeCompare(String(b.title))),label=key==="__unfiled"?"Unfiled":key,visit="/pages/"+(key==="__unfiled"?"_unfiled":encodeURIComponent(key))+"/";html.push('<details class="booklet"><summary>'+esc(label)+' <span class="meta">· '+items.length+' page(s)</span></summary><div class="bookletPages"><div class="pageActions" style="margin:0 0 8px"><a class="mini" href="'+visit+'" target="_blank" rel="noopener">Visit booklet ↗</a></div><p class="dragHint">Drag a page card up or down to rearrange it within this booklet.</p>'+items.map((p,i)=>pageCard(p,items,i)).join("")+'</div></details>');}
 $("pages").innerHTML=html.join("");
}
async function savePageOrder(items){await api("/api/pages/reorder",{method:"POST",body:JSON.stringify({pages:items.map(p=>p.slug)})});await loadPages();}
async function loadPages(){$("pages").innerHTML='<p class="empty">Loading published pages…</p>';try{pages=await api("/api/pages");if(!Array.isArray(pages))throw new Error("Expected a JSON array from /api/pages.");renderPages();showSectionDebug("pagesDebug","GET /api/pages",pages.length+" page(s) loaded.");}catch(e){$("pages").innerHTML='<p class="empty">ERROR: Published pages could not be loaded. '+esc(e.message)+'</p>';showSectionDebug("pagesDebug","GET /api/pages",formatDebugError(e),true);}}
function renderSkills(){$("skills").innerHTML=skills.length?skills.map(s=>'<article class="note" data-id="'+esc(s.id)+'" tabindex="0" role="button" aria-label="Read '+esc(s.title)+'"><h3>'+esc(s.title)+'</h3><div class="meta">Updated '+esc(new Date(s.updated_at).toLocaleString())+'</div><div class="notePreview">'+(s.html||"<p>"+esc(s.content)+"</p>")+'</div><div class="tags">'+(s.tags||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join("")+'</div></article>').join(""):'<p class="empty">No skills yet. Ask your AI assistant to save one.</p>';}
async function loadSkills(){$("skills").innerHTML='<p class="empty">Loading skills…</p>';try{skills=await api("/api/skills");if(!Array.isArray(skills))throw new Error("Expected a JSON array from /api/skills.");renderSkills();showSectionDebug("skillsDebug","GET /api/skills",skills.length+" skill(s) loaded.");}catch(e){$("skills").innerHTML='<p class="empty">ERROR: Skills could not be loaded. '+esc(e.message)+'</p>';showSectionDebug("skillsDebug","GET /api/skills",formatDebugError(e),true);}}
$("pages").addEventListener("click",async e=>{
 const del=e.target.closest("button[data-slug]"),move=e.target.closest("[data-page-move]");
 if(del){const slug=del.dataset.slug;if(!confirm("Permanently delete this page?"))return;try{await api("/api/pages/"+encodeURIComponent(slug),{method:"DELETE"});$("status").textContent="Page deleted.";await loadPages();}catch(err){$("status").textContent=err.message;showSectionDebug("pagesDebug","DELETE /api/pages/"+slug,formatDebugError(err),true);}return;}
 if(move){const slug=move.dataset.pageMove,sel=$("pages").querySelector('[data-page-booklet="'+CSS.escape(slug)+'"]'),booklet=sel?.value||"",target=pages.filter(p=>(p.booklet||"").trim()===booklet),sort_order=target.reduce((max,p)=>Math.max(max,Number(p.sort_order)||0),-1)+1;try{await api("/api/pages/"+encodeURIComponent(slug),{method:"PUT",body:JSON.stringify({booklet,sort_order})});$("status").textContent="Page moved.";await loadPages();}catch(err){$("status").textContent=err.message;showSectionDebug("pagesDebug","PUT /api/pages/"+slug,formatDebugError(err),true);}}
});
let draggedPageSlug=null;
$("pages").addEventListener("dragstart",e=>{const card=e.target.closest("[data-page-drag]");if(!card)return;draggedPageSlug=card.dataset.pageDrag;card.classList.add("dragging");e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",draggedPageSlug);});
$("pages").addEventListener("dragover",e=>{const target=e.target.closest("[data-page-drag]");if(!target||!draggedPageSlug||target.dataset.pageDrag===draggedPageSlug)return;e.preventDefault();$("pages").querySelectorAll(".pageCard.drag-over").forEach(x=>x.classList.remove("drag-over"));target.classList.add("drag-over");e.dataTransfer.dropEffect="move";});
$("pages").addEventListener("drop",async e=>{const target=e.target.closest("[data-page-drag]");if(!target||!draggedPageSlug)return;e.preventDefault();const source=pages.find(p=>p.slug===draggedPageSlug),destination=pages.find(p=>p.slug===target.dataset.pageDrag);if(!source||!destination||(source.booklet||"").trim()!==(destination.booklet||"").trim())return;const group=pages.filter(p=>(p.booklet||"").trim()===(source.booklet||"").trim()).sort((a,b)=>(Number(a.sort_order)||0)-(Number(b.sort_order)||0)||String(a.title).localeCompare(String(b.title)));const from=group.findIndex(p=>p.slug===source.slug),to=group.findIndex(p=>p.slug===destination.slug);if(from<0||to<0)return;const [item]=group.splice(from,1);group.splice(to,0,item);try{await savePageOrder(group);$("status").textContent="Page order saved.";}catch(err){$("status").textContent="Page reorder failed: "+err.message;showSectionDebug("pagesDebug","POST /api/pages/reorder",formatDebugError(err),true);}finally{draggedPageSlug=null;}});
$("pages").addEventListener("dragend",()=>{draggedPageSlug=null;$("pages").querySelectorAll(".pageCard").forEach(x=>x.classList.remove("dragging","drag-over"));});
$("search").addEventListener("input",render);$("newBtn").onclick=()=>{editingKind="note";clearForm();openEditor();};$("newSkillBtn").onclick=()=>{editingKind="skill";clearForm();openEditor();};$("clearBtn").onclick=clearForm;$("closeEditor").onclick=closeEditor;
$("editorDialog").addEventListener("close",clearForm);
$("editor").addEventListener("submit",async e=>{e.preventDefault();const id=$("id").value,payload={title:$("title").value,content:$("content").value,tags:$("tags").value.split(",").map(t=>t.trim()).filter(Boolean)},base=editingKind==="skill"?"/api/skills":"/api/notes";try{await api(id?base+"/"+encodeURIComponent(id):base,{method:id?"PUT":"POST",body:JSON.stringify(payload)});closeEditor();$("status").textContent="Saved successfully.";if(editingKind==="skill")await loadSkills();else await load();}catch(err){$("status").textContent=err.message;}});
$("deleteBtn").onclick=async()=>{const id=$("id").value;if(!id||!confirm(editingKind==="skill"?"Permanently delete this skill?":"Permanently delete this note?"))return;const base=editingKind==="skill"?"/api/skills":"/api/notes";try{await api(base+"/"+encodeURIComponent(id),{method:"DELETE"});closeEditor();$("status").textContent="Deleted successfully.";if(editingKind==="skill")await loadSkills();else await load();}catch(err){$("status").textContent=err.message;}};load();loadPages();loadSkills();
window.addEventListener("error",event=>{
 const message=event.message||"A script failed to load or execute.";
 const detail="Dashboard JavaScript error: "+message+(event.filename?"\\nFile: "+event.filename:"")+(event.lineno?"\\nLine: "+event.lineno:"");
 for(const id of ["memoryDebug","taskDebug","notesDebug","skillsDebug","pagesDebug"]){const el=$(id);if(el){el.className="recordDiagnostics error";el.hidden=false;el.textContent=detail;}}
});
window.addEventListener("unhandledrejection",event=>{
 const reason=event.reason;const detail="Unhandled async error: "+(reason?.message||String(reason));
 for(const id of ["memoryDebug","taskDebug","notesDebug","skillsDebug","pagesDebug"]){const el=$(id);if(el){el.className="recordDiagnostics error";el.hidden=false;el.textContent=detail;}}
});
if("serviceWorker" in navigator){navigator.serviceWorker.getRegistrations().then(registrations=>registrations.forEach(registration=>registration.unregister())).catch(()=>{});if("caches" in window)caches.keys().then(keys=>Promise.all(keys.map(key=>caches.delete(key)))).catch(()=>{});}
</script>
<script>
try {
$("memoryDebug").textContent="Memories JavaScript initialising…";
$("taskDebug").textContent="Tasks JavaScript initialising…";
let memories=[],tasks=[],recordReading=null;
function memoryCard(m){return '<article class="note recordCard" data-record-kind="memory" data-record-id="'+esc(m.id)+'" tabindex="0" role="button" aria-label="Open memory '+esc(m.title)+'"><h3>'+esc(m.title)+'</h3><div class="meta">Updated '+esc(new Date(m.updated_at).toLocaleString())+'</div><div class="notePreview">'+esc(m.content)+'</div><div class="tags">'+(m.tags||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join("")+'</div></article>';}
function taskCard(t){
 const milestones=Array.isArray(t.milestones)?t.milestones:[];
 const rows=milestones.map(m=>'<div class="milestoneRow'+(m.is_completed?' done':'')+'"><label><input type="checkbox" data-milestone-toggle="'+esc(m.milestone_id)+'" data-task-id="'+esc(t.task_id)+'" '+(m.is_completed?'checked':'')+'><span>'+esc(m.title)+'</span></label></div>').join("");
 return '<article class="note taskCard recordCard'+(t.is_completed?' done':'')+'" data-record-kind="task" data-record-id="'+esc(t.task_id)+'" tabindex="0" role="button" aria-label="Open task '+esc(t.title)+'"><input type="checkbox" aria-label="Mark '+esc(t.title)+' complete" data-task-toggle="'+esc(t.task_id)+'" '+(t.is_completed?'checked':'')+'><div style="min-width:0;flex:1"><h3>'+esc(t.title)+'</h3><div class="meta">'+(t.due_date?'Due '+esc(t.due_date)+' · ':'')+'Updated '+esc(new Date(t.updated_at).toLocaleString())+'</div>'+(t.description?'<div class="preview">'+esc(t.description)+'</div>':'')+'<div class="taskChecklist">'+rows+'<button type="button" class="mini milestoneAdd" data-milestone-add="'+esc(t.task_id)+'">+ Add item</button></div></div></article>';
}
function openRecord(kind,id){
 const r=(kind==="memory"?memories:tasks).find(x=>(kind==="memory"?x.id:x.task_id)===id);if(!r)return;
 recordReading={kind,record:r};$("readerTitle").textContent=r.title;$("readerMeta").textContent=(kind==="memory"?"Memory":"Task")+" · Updated "+new Date(r.updated_at).toLocaleString();
 $("readerTags").innerHTML=kind==="memory"?(r.tags||[]).map(t=>'<span class="tag">'+esc(t)+'</span>').join(""):"";
 if(kind==="memory")$("readerBody").innerHTML='<div class="noteBody">'+esc(r.content).replace(/\\n/g,"<br>")+'</div>';
 else $("readerBody").innerHTML='<div class="noteBody">'+(r.description?'<p>'+esc(r.description)+'</p>':'<p class="meta">No description.</p>')+(r.due_date?'<p><strong>Due:</strong> '+esc(r.due_date)+'</p>':'')+'<h3>Milestones</h3>'+((r.milestones||[]).map(m=>'<p>'+(m.is_completed?'☑ ':'☐ ')+esc(m.title)+'</p>').join("")||'<p class="meta">No milestones.</p>')+'</div>';
 $("readerEdit").textContent=kind==="memory"?"Edit memory":"Edit task";$("readerEdit").hidden=false;$("readerDelete").hidden=false;if(!$("readerDialog").open)$("readerDialog").showModal();
}
function editOpenRecord(){
 if(!recordReading)return;const {kind,record:r}=recordReading;$("readerTags").innerHTML="";
 if(kind==="memory")$("readerBody").innerHTML='<form id="recordReaderForm"><label>Title</label><input name="title" maxlength="200" required value="'+esc(r.title)+'"><label>Tags</label><input name="tags" value="'+esc((r.tags||[]).join(", "))+'"><label>Content</label><textarea name="content" maxlength="500000" required>'+esc(r.content)+'</textarea><div class="toolbar"><button type="submit">Save memory</button><button type="button" class="secondary" id="cancelRecordEdit">Cancel</button></div></form>';
 else $("readerBody").innerHTML='<form id="recordReaderForm"><label>Title</label><input name="title" maxlength="200" required value="'+esc(r.title)+'"><label>Due date</label><input name="due_date" type="date" value="'+esc(r.due_date||"")+'"><label>Description</label><textarea name="description" maxlength="50000">'+esc(r.description||"")+'</textarea><div class="toolbar"><button type="submit">Save task</button><button type="button" class="secondary" id="cancelRecordEdit">Cancel</button></div></form>';
 $("readerEdit").hidden=true;$("cancelRecordEdit").onclick=()=>openRecord(kind,kind==="memory"?r.id:r.task_id);
 $("recordReaderForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget),id=kind==="memory"?r.id:r.task_id,payload=kind==="memory"?{title:f.get("title"),content:f.get("content"),tags:String(f.get("tags")||"").split(",").map(x=>x.trim()).filter(Boolean)}:{title:f.get("title"),description:f.get("description")||null,due_date:f.get("due_date")||null};try{await api("/api/"+(kind==="memory"?"memories/":"tasks/")+encodeURIComponent(id),{method:"PUT",body:JSON.stringify(payload)});$("status").textContent=(kind==="memory"?"Memory":"Task")+" updated.";if(kind==="memory"){await loadMemories();openRecord(kind,id);}else{await loadTasks();openRecord(kind,id);}}catch(err){$("status").textContent=err.message;}};
}
$("readerEdit").addEventListener("click",()=>{if(recordReading)editOpenRecord();else{closeReader();if(reading)edit(reading,reading.kind||"note");}});
$("readerDelete").onclick=async()=>{if(!recordReading)return;const {kind,record:r}=recordReading,id=kind==="memory"?r.id:r.task_id;if(!confirm("Permanently delete this "+kind+"?"))return;try{await api("/api/"+(kind==="memory"?"memories/":"tasks/")+encodeURIComponent(id),{method:"DELETE"});closeReader();$("status").textContent=(kind==="memory"?"Memory":"Task")+" deleted.";if(kind==="memory")await loadMemories();else await loadTasks();}catch(err){$("status").textContent=err.message;}};
for(const id of ["memories","tasks"]){$(id).addEventListener("click",e=>{if(e.target.closest("button,input,select,textarea,a"))return;const card=e.target.closest("[data-record-id]");if(card)openRecord(card.dataset.recordKind,card.dataset.recordId);});$(id).addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-record-id]")){e.preventDefault();openRecord(e.target.dataset.recordKind,e.target.dataset.recordId);}});}
function formatDebugError(error){const d=error.diagnostics||{};return ["Error: "+error.message,"HTTP status: "+(error.status||d.status||"not available"),"Stage: "+(d.stage||"browser/API"),"Method: "+(d.method||"unknown"),"Endpoint: "+(d.path||"unknown"),"Database table: "+(d.table||"not reported"),...(d.code?["Database code: "+d.code]:[]),...(d.details?["Details: "+d.details]:[]),...(d.hint?["Hint: "+d.hint]:[]),...(d.response_preview?["Response preview: "+d.response_preview]:[])].join("\\n");}
 function showSectionDebug(id,endpoint,detail,isError=false){const el=$(id);if(!el)return;el.className="recordDiagnostics"+(isError?" error":" ok");el.hidden=false;el.textContent=endpoint+"\\n"+detail;}
 function showRecordDebug(id,lines,isError=false){const el=$(id);if(!el)return;if(el.classList.contains("error")&&!isError)return;el.className="recordDiagnostics"+(isError?" error":" ok");el.hidden=false;el.textContent=lines.join("\\n");}
function errorDebugLines(section,error){const d=error.diagnostics||{};const lines=[section+" request failed","HTTP status: "+(error.status||d.status||"not available"),"Stage: "+(d.stage||"browser/API"),"Endpoint: "+(d.path||"not identified"),"Table: "+(d.table||"not identified"),"Method: "+(d.method||"unknown"),"Error: "+error.message];if(d.code)lines.push("Database code: "+d.code);if(d.details)lines.push("Details: "+d.details);if(d.hint)lines.push("Hint: "+d.hint);if(d.message&&d.message!==error.message)lines.push("Database message: "+d.message);if(d.response_preview)lines.push("Response preview: "+d.response_preview);lines.push("Check the configured dashboard owner against the user_id stored on the affected rows.");return lines;}
async function loadMemories(){$("memories").innerHTML='<p class="empty">Loading memories…</p>';showRecordDebug("memoryDebug",["GET /api/memories","Request started…"]);try{const result=await api("/api/memories");if(!Array.isArray(result))throw Object.assign(new Error("API returned an unexpected payload; expected a JSON array."),{diagnostics:{stage:"response-validation",method:"GET",path:"/api/memories"}});memories=result;$("memories").innerHTML=memories.length?memories.map(memoryCard).join(""):'<p class="empty">No memories found for the active dashboard user. The API request succeeded and returned an empty array.</p>';showRecordDebug("memoryDebug",["GET /api/memories: HTTP 200","Records: "+memories.length,memories.length?"Loaded successfully.":"No rows matched the configured owner filter."]);}catch(e){memories=[];$("memories").innerHTML='<p class="empty">ERROR: Memories failed to load. '+esc(e.message)+'</p>';showRecordDebug("memoryDebug",errorDebugLines("Memories",e),true);}}
async function loadTasks(){$("tasks").innerHTML='<p class="empty">Loading tasks…</p>';showRecordDebug("taskDebug",["GET /api/tasks","Request started…"]);try{const result=await api("/api/tasks");if(!Array.isArray(result))throw Object.assign(new Error("API returned an unexpected payload; expected a JSON array."),{diagnostics:{stage:"response-validation",method:"GET",path:"/api/tasks"}});tasks=result;$("tasks").innerHTML=tasks.length?tasks.map(taskCard).join(""):'<p class="empty">No tasks found for the active dashboard user. The API request succeeded and returned an empty array.</p>';showRecordDebug("taskDebug",["GET /api/tasks: HTTP 200","Tasks: "+tasks.length,tasks.length?"Loaded successfully.":"No rows matched the configured owner filter.","Milestones are embedded in each task record."]);}catch(e){tasks=[];$("tasks").innerHTML='<p class="empty">ERROR: Tasks failed to load. '+esc(e.message)+'</p>';showRecordDebug("taskDebug",errorDebugLines("Tasks",e),true);}}
async function loadRecordDiagnostics(){try{const d=await api("/api/records/diagnostics");const owner="Configured USER_ID: "+d.owner.user_id+" ("+d.owner.source+")";const memoryResult=d.tables.memories,taskResult=d.tables.tasks;const memoryLines=[owner,"Checked: "+d.checked_at,"memories: "+(memoryResult.ok?"OK — "+memoryResult.count+" row(s)":"FAILED — "+memoryResult.error)];if(!memoryResult.ok&&memoryResult.details){memoryLines.push("HTTP: "+(memoryResult.details.status||"n/a")+" | code: "+(memoryResult.details.code||"n/a"));if(memoryResult.details.hint)memoryLines.push("Hint: "+memoryResult.details.hint);}const taskLines=[owner,"Checked: "+d.checked_at,"tasks: "+(taskResult.ok?"OK — "+taskResult.count+" row(s)":"FAILED — "+taskResult.error),"embedded milestones: "+(taskResult.ok?"OK — "+(taskResult.milestone_count||0)+" item(s) in tasks JSONB":"unavailable")];if(!taskResult.ok&&taskResult.details){taskLines.push("HTTP: "+(taskResult.details.status||"n/a")+" | code: "+(taskResult.details.code||"n/a"));if(taskResult.details.hint)taskLines.push("Hint: "+taskResult.details.hint);}showRecordDebug("memoryDebug",memoryLines,!memoryResult.ok);showRecordDebug("taskDebug",taskLines,!taskResult.ok);}catch(e){const lines=errorDebugLines("Record diagnostics",e);showRecordDebug("memoryDebug",lines,true);showRecordDebug("taskDebug",lines,true);}}
$("newMemoryBtn").addEventListener("click",()=>{$("memoryCreate").hidden=false;$("memoryCreate").querySelector('input[name="title"]').focus();});
$("newTaskBtn").addEventListener("click",()=>{$("taskCreate").hidden=false;$("taskCreate").querySelector('input[name="title"]').focus();});
document.addEventListener("click",e=>{const cancel=e.target.closest("[data-cancel-create]");if(!cancel)return;const form=cancel.closest("form");if(form){for(const field of form.elements){if(field.name)field.value="";}form.hidden=true;}});
$("memoryCreate").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget;if(!form)return;const f=new FormData(form);try{const created=await api("/api/memories",{method:"POST",body:JSON.stringify({title:f.get("title"),content:f.get("content"),tags:String(f.get("tags")||"").split(",").map(x=>x.trim()).filter(Boolean)})});memories=[created,...memories];$("memories").innerHTML=memories.map(memoryCard).join("");for(const field of form.elements){if(field.name)field.value="";}form.hidden=true;$("status").textContent="Memory saved and displayed.";}catch(err){$("status").textContent=err.message;showRecordDebug("memoryDebug",errorDebugLines("Create memory",err),true);}});
$("taskCreate").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget;if(!form)return;const f=new FormData(form),milestones=String(f.get("milestones")||"").split(/\\r?\\n/).map(title=>title.trim()).filter(Boolean).map(title=>({title}));try{await api("/api/tasks",{method:"POST",body:JSON.stringify({title:f.get("title"),description:f.get("description")||null,due_date:f.get("due_date")||null,milestones})});for(const field of form.elements){if(field.name)field.value="";}form.hidden=true;$("status").textContent="Task and its milestones created.";await loadTasks();}catch(err){$("status").textContent=err.message;showRecordDebug("taskDebug",errorDebugLines("Create task",err),true);}});
$("tasks").addEventListener("click",async e=>{const add=e.target.closest("[data-milestone-add]");if(!add)return;const title=prompt("Milestone title");if(!title||!title.trim())return;try{await api("/api/tasks/"+encodeURIComponent(add.dataset.milestoneAdd)+"/milestones",{method:"POST",body:JSON.stringify({title:title.trim()})});$("status").textContent="Milestone added.";await loadTasks();}catch(err){$("status").textContent=err.message;}});
$("tasks").addEventListener("change",async e=>{
 const milestone=e.target.closest("[data-milestone-toggle]");
 if(milestone){try{await api("/api/tasks/"+encodeURIComponent(milestone.dataset.taskId)+"/milestones/"+encodeURIComponent(milestone.dataset.milestoneToggle),{method:"PUT",body:JSON.stringify({is_completed:milestone.checked})});await loadTasks();}catch(err){milestone.checked=!milestone.checked;$("status").textContent=err.message;showRecordDebug("taskDebug",errorDebugLines("Update milestone",err),true);}return;}
 const box=e.target.closest("[data-task-toggle]");if(!box)return;
 try{await api("/api/tasks/"+encodeURIComponent(box.dataset.taskToggle),{method:"PUT",body:JSON.stringify({is_completed:box.checked})});await loadTasks();}catch(err){box.checked=!box.checked;$("status").textContent=err.message;showRecordDebug("taskDebug",errorDebugLines("Update task",err),true);}
});
loadMemories();loadTasks();loadRecordDiagnostics();
} catch (startupError) {
 const message="Memories/Tasks initialisation failed: "+(startupError?.message||String(startupError));
 for(const id of ["memoryDebug","taskDebug","notesDebug","skillsDebug","pagesDebug"]){const el=$(id);if(el){el.className="recordDiagnostics error";el.hidden=false;el.textContent=message;}}
 for(const id of ["memories","tasks"]){const el=$(id);if(el)el.innerHTML='<p class="empty">The section could not start. See the diagnostic details below.</p>';}
}
</script>
</body>
</html>`;
}

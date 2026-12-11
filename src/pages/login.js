export function loginHtml(message = "", diagnostics = "") {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><title>Sign in · IrshadMCP</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 15% 5%,#e8edff,transparent 42%),linear-gradient(145deg,#f8faff,#eef2fa);font:15px/1.5 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#17243b}
.card{width:min(420px,100%);padding:34px;background:#fff;border:1px solid #e5eaf3;border-radius:22px;box-shadow:0 24px 70px #263b6818}
.brand{display:flex;align-items:center;gap:12px;margin-bottom:28px}.brand img{width:42px;height:42px;border-radius:12px}.brand strong{display:block;font-size:18px}.muted{color:#718096;font-size:13px}
h1{margin:0 0 7px;font-size:25px;letter-spacing:-.04em}p{margin:0 0 24px;color:#718096}
label{display:block;margin:15px 0 6px;font-weight:650;font-size:13px}input{width:100%;padding:12px 13px;border:1px solid #dce3ee;border-radius:10px;font:inherit}input:focus{outline:3px solid #435ee81c;border-color:#8294f4}
button{width:100%;margin-top:22px;padding:12px;border:0;border-radius:10px;background:#435ee8;color:#fff;font:inherit;font-weight:700;cursor:pointer}
.error{margin:0 0 14px;padding:10px 12px;border-radius:9px;background:#fff1f1;color:#a12635;font-size:13px}.diagnostics{margin:10px 0 14px;padding:10px 12px;background:#f3f5f9;border-radius:9px;color:#344054;font-size:12px}.diagnostics pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0 0;font:11px/1.5 ui-monospace,monospace}
footer{margin-top:22px;text-align:center;color:#8a96a8;font-size:12px}
</style></head><body><main class="card"><div class="brand"><img src="/logo.svg" alt=""><div><strong>IrshadMCP</strong><span class="muted">Private admin workspace</span></div></div>
<h1>Welcome back</h1><p>Sign in to manage your notes, skills, memories and tasks.</p>
${message ? '<div class="error" role="alert">'+escapeHtml(message)+'</div>' : ''}
${diagnostics ? '<details class="diagnostics" open><summary>Technical diagnostics (safe to share)</summary><pre>'+escapeHtml(diagnostics)+'</pre></details>' : ''}
<form method="post" action="/login"><label for="username">Username</label><input id="username" name="username" autocomplete="username" required maxlength="120" value="admin">
<label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required>
<button type="submit">Sign in</button></form><footer>Authorized access only</footer></main></body></html>`;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

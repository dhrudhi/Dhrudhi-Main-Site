// PreToolUse guard for the Dhrudhi website repo. Exit 2 = block (message goes to Claude).
import fs from "node:fs";

let raw = "";
process.stdin.on("data", (d) => (raw += d));
process.stdin.on("end", () => {
  let input = {};
  try { input = JSON.parse(raw); } catch { process.exit(0); }
  const tool = input.tool_name || "";
  const ti = input.tool_input || {};
  const block = (msg) => { process.stderr.write("BLOCKED by guard: " + msg + "\n"); process.exit(2); };

  const secretPath = /(^|[\\/])(\.env(\.(?!example)[^\\/]*)?|secrets[\\/].*|.*service[-_]?account.*\.json|firebase-debug\.log|\.firebase[\\/]hosting.*)$/i;

  if (["Read", "Edit", "Write", "NotebookEdit"].includes(tool)) {
    const p = ti.file_path || ti.notebook_path || "";
    if (secretPath.test(p)) block("secret file: " + p);
    if (/\.github[\\/]workflows[\\/]/i.test(p) && tool !== "Read" && !fs.existsSync(".claude/state/ALLOW_WORKFLOW_EDIT"))
      block("workflow edit needs the user's OK (create .claude/state/ALLOW_WORKFLOW_EDIT for one session).");
    if ((tool === "Edit" || tool === "Write") && /public[\\/]picks[\\/]logos[\\/]manifest\.json$/i.test(p)) {
      const body = String(ti.new_string || ti.content || "");
      if (/"status"\s*:\s*"official"/i.test(body)) block("only the user sets a logo to official");
    }
    process.exit(0);
  }

  if (tool === "Bash") {
    const c = String(ti.command || "");
    if (/(^|[\s"'`])(cat|type|more|less|head|tail|grep|rg|sed|awk|Get-Content|gc|curl)\b[^|;&]*(\.env\b(?!\.example)|service[-_]?account)/i.test(c))
      block("command touches secrets");
    if (/(^|\s)(printenv|env|set)\s*($|[|;&])/i.test(c)) block("dumping environment variables");
    if (/firebase\s+deploy/i.test(c) &&
        !/--only\s+firestore:rules(,firestore:indexes)?\b[^|;&]*--project\s+dhrudhi-labs-website/i.test(c))
      block("only `firebase deploy --only firestore:rules,firestore:indexes --project dhrudhi-labs-website` is allowed, and only when the user asks");
    if (/git\s+push\b/i.test(c) && /(\bmain\b|\bmaster\b|--force|\s-f\b|--mirror)/i.test(c)) block("push to main/force push");
    if (/gh\s+pr\s+(merge|create)/i.test(c)) block("PR create/merge: user does it");
    if (/gh\s+(workflow|run)\s/i.test(c)) block("triggering Actions");
    if (/git\s+(merge|rebase)\b[^|;&]*\b(main|master)\b/i.test(c) && /git\s+checkout\s+(main|master)/i.test(c)) block("changing main");
  }
  process.exit(0);
});

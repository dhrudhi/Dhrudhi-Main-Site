---
description: Write a short handoff note so the next session can start after /clear
---
Write `.claude/state/HANDOFF.md` (overwrite, max 25 lines, no secrets):
- branch and last commit (git log -1 --oneline)
- stage id and status (done / partial / blocked)
- files changed (git diff --stat vs base, names only)
- tests/build status with the exact command and result line
- decisions the user made this session
- open items and the single exact next step
Then tell me: "Run /clear, then /stage <next id>". Nothing else.

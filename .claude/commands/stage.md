---
description: Start a stage from the prompt library. Usage /stage W2 (ids in docs/PROMPTS.md)
argument-hint: <W1|W2|W3|V1>
---
1. If `.claude/state/HANDOFF.md` exists, read it. Otherwise read only CLAUDE.md (already loaded).
2. Read ONLY the "## $ARGUMENTS" section of docs/PROMPTS.md (grep -n for the heading, then read that range). Do not read docs/HANDOVER.md unless the section names something you can't resolve.
3. Confirm branch with `git status -sb` (expected: picks-design). No push, no PR.
4. Reply with the plan the prompt asks for (max 12 lines), including files and commands. Then STOP and wait for my "go".

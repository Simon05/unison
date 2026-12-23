---
name: doctor
description: Find and fix Unison setup problems, Node, pnpm, missing packages, fonts, stale tokens, an edited locked folder or a wrong kit. Use when an install or build fails or something looks wrong.
---

# Doctor

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/doctor.mjs"
```

Run it from the project or the Unison repo. Each `✗` line comes with its fix. Do the safe ones yourself (`pnpm install`, `pnpm tokens`, a missing attribute) and run it again. Ask before installing programs on the person's computer.

Still broken? Read `docs/troubleshooting.md` in the repo.

**The plugin looks old?** Run `claude plugin marketplace update unison`, then `claude plugin update unison@unison`, and start a new session.

---
name: start
description: A friendly first step with Unison for anyone, technical or not. Asks what they want to do, fixes setup problems, and guides one step at a time in plain words. Use when someone says start, help or where do I begin.
---

# Start

Follow "How to talk" in the `unison` skill for the whole session.

1. If their first message already says what they want, skip to step 3. Otherwise ask, this short:

   > Hi! What would you like to do?
   > 1. **Build something**: an app, a page or a prototype
   > 2. **Change something**: a colour, a size or a component
   > 3. **Check a screen**

2. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/doctor.mjs"` quietly and fix what you can. Tell them only what they must do themselves, as one short step.

3. Go on with the right skill:

   | They want | Skill |
   | --- | --- |
   | Build something | `/unison:new-project` |
   | Change something in their project, or update it | `/unison:project` |
   | Change Unison itself, for every project | `/unison:change` |
   | Use a ready part | `/unison:use` |
   | Keep an idea they like | `/unison:inspire` |
   | Check a screen | `/unison:review`, then explain the result in plain words |

4. End each step with one line on what comes next.

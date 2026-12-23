# Use it with an AI agent

Unison has a plugin for [Claude Code](https://code.claude.com/docs/en/overview). It teaches the agent your tokens, components and rules.

## Install

```bash
claude plugin marketplace add Simon05/unison
claude plugin install unison@unison
```

Start a new Claude Code session. Type `/unison:start`.

You work on your own copy of Unison? In its folder, use a dot instead of the name: `claude plugin marketplace add ./`.

## Five prompts to try

1. "Start a small app for booking meeting rooms, with Unison."
2. "Use the data table piece `advanced` for the list of rooms."
3. "Make the buttons rounder, only in this project."
4. "Review this screen in Arabic and dark mode."
5. "Add a pricing section to the Library. Keep it quiet."

## The skills

| Skill | For |
| --- | --- |
| `/unison:start` | Not sure where to begin |
| `/unison:new-project` | A new project |
| `/unison:project` | A change only in this project, and updates |
| `/unison:use` | A Library piece in your project |
| `/unison:change` | A change in Unison itself |
| `/unison:inspire` | A new Library piece from an idea |
| `/unison:review` | Checking a screen |
| `/unison:doctor` | Fixing setup |
| `/unison:contribute` | Sending a change as a pull request |

A tenth one, `unison`, holds the rules. The agent reads it by itself.

## Update

```bash
claude plugin marketplace update unison
claude plugin update unison@unison
```

Then start a new session.

## Other agents

They can read `AGENTS.md` and `DESIGN.md`. `packages/tokens/dist/TOKENS.md` lists every token.

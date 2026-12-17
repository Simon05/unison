# Use it with an AI agent

Unison has a plugin for [Claude Code](https://code.claude.com/docs/en/overview). It teaches the agent your tokens, components and rules.

## Install

In the repo folder:

```bash
claude plugin marketplace add ./
claude plugin install unison@unison
```

Start a new Claude Code session. Type `/unison:start`.

When your repo is on GitHub, other people can add it by name:

```bash
claude plugin marketplace add <owner>/unison
claude plugin install unison@unison
```

## Five prompts to try

1. "Start a small app for booking meeting rooms, with Unison."
2. "Use the data table piece `advanced` for the list of rooms."
3. "Make the corners rounder in my kit and show me before and after."
4. "Review this screen in Arabic and dark mode."
5. "Add a pricing section to the Library. Keep it quiet."

## The skills

| Skill | For |
| --- | --- |
| `/unison:start` | Not sure where to begin |
| `/unison:new-project` | A new app |
| `/unison:use` | A Library piece in your app |
| `/unison:change` | A colour, size or component |
| `/unison:inspire` | A new Library piece from an idea |
| `/unison:review` | Checking a screen |
| `/unison:doctor` | Fixing setup |
| `/unison:contribute` | Sending a change as a pull request |

A ninth one, `unison`, holds the rules. The agent reads it by itself.

## Update

```bash
claude plugin marketplace update unison
claude plugin update unison@unison
```

Then start a new session.

## Other agents

They can read `AGENTS.md` and `DESIGN.md`. `packages/tokens/dist/TOKENS.md` lists every token.

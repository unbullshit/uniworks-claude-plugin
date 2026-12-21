---
name: setup
description: Use when the person runs /uniworks:setup, when the SessionStart message says this folder is not connected to Uniworks or its key was refused, or when they ask to connect, check or ready a project for Uniworks. Checks the connection, the workstream, its memories (runs onboarding when there are none), the team's rules and skills, the servers the team expects, and the plugin's optional guards, then reports what is ready.
---

# Uniworks setup

Run the steps in order. Do not stop at the first gap: note it and go on, so the report at the end is complete.
Never ask for a token or key in the chat, and never write one into a file yourself.

## 1. Connection

Are the `uniworks` tools available (`mcp__uniworks__wsync_list_memories` and the rest)? A folder connected before
the rename has them as `unhuman` (`mcp__unhuman__…`): that works the same, use those names below, and say in the
report that running the connect line again switches it to `uniworks`.

- **Yes:** go on.
- **No**, or the key was refused. Connect this folder with a device key: in Uniworks, open the Space ›
  Connections and press **Connect a device**. Then run the line it shows, here in this folder:
  `npx @uniworks/wsync-cli@latest connect XXXX-XXXX`. It registers `uniworks` for this folder only. Personal
  tokens (Settings › Apps) are turned off and no longer connect.

  Then run `/mcp` to reconnect (or start a new session) and continue from step 2. If the tools are still missing,
  report it and skip to step 6.

## 2. Workstream

Call `mcp__uniworks__wsync_workstreams` and name the workstream this folder uses.

## 3. Memories

Call `mcp__uniworks__wsync_list_memories`. If the project has none, call `mcp__uniworks__wsync_onboarding` and follow the procedure it
returns to the end: read the code here and write the first memories. Nothing else runs onboarding.

## 4. Rules and skills

List the `rules/*` memories and the skills named in the server's instructions ("Rules of this team",
"Skills — …"). The skills are already slash commands, as MCP prompts (`/mcp__uniworks__<name>`). Do **not**
copy them into `.claude/skills/`: a second copy drifts.

## 5. Servers the team expects

Read the memory `setup/servers` at project scope first (`mcp__uniworks__wsync_read_memory`, `name: "setup/servers"`,
`scope: "project"`), then at workspace scope (`scope: "workspace"`). The servers the team expects are the union
of both lists, for example `notion`. For each one, check that its tools (`mcp__<name>__…`) are available in this
session.

If neither exists, say so and ask whether to write it. Only after the person answers with the servers, write it
at project scope (`mcp__uniworks__wsync_write_memory`, `name: "setup/servers"`, `scope: "project"`): a device key may change
only its own workstream's memories, not the workspace's.
For a server that is missing, say where it is configured (`/mcp`, or the line or link the memory gives).
Do not ask for its token.

## 6. Guards

The plugin has two guards. Both are off until they are named in `~/.uniworks/plugin.json`:

```json
{ "guards": ["protect-project-config", "no-ai-trace"] }
```

- `protect-project-config` refuses an Edit, Write or NotebookEdit of this project's agent instructions and config:
  `CLAUDE.md`, `AGENTS.md`, `.claude/**`, `.codex/**`, `.agents/**`.
- `no-ai-trace` refuses a `git commit|merge|tag` or `gh pr create|edit|merge|comment` whose text, or message
  file, carries an AI co-author trailer (Claude, Anthropic, Codex), a "Generated with Claude/Codex" line or a
  robot-emoji attribution.

Read the file; when it is missing, read the old `~/.unhuman/plugin.json`, which applies until the new file exists.
A missing file means both guards are off. Show which guards are on and ask whether to switch
any. Edit the file only after the person answers, always `~/.uniworks/plugin.json` (copy the old file's keys into it). Keep its other keys, and write valid JSON. A switch applies
to the next tool call, with no restart. If this repository already has its own hook with the same rule, leave
the plugin's guard off, so a command is not refused twice.

## Report

End with one table, one row per step: **Connection**, **Workstream**, **Memories**, **Rules and skills**,
**Expected servers**, **Guards**. Give each row ready / not ready / skipped and one line on what to do next.

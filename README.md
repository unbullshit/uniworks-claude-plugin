# Uniworks plugin for Claude Code

The official [Uniworks](https://uniworks.cloud) plugin for Claude Code. It:

- checks at every session start that the folder is connected to Uniworks, so the team's rules and skills are
  loaded, and says how to connect when it is not;
- readies a project with `/uniworks:setup`: connection, workstream, first memories, the team's rules and skills, the
  servers the team expects, and the optional guards.

## Install

Once per machine, in Claude Code:

    /plugin marketplace add unbullshit/uniworks-claude-plugin
    /plugin install uniworks@uniworks

It was `unhuman@unhuman` from `unbullshit/unhuman-claude-plugin` before 0.6.0: uninstall that one
(`/plugin uninstall unhuman@unhuman`) when you install this. A folder connected before the rename (MCP server
`unhuman`) still checks out; running the connect line again switches it to `uniworks`.

Then connect the folder with a device key: in Uniworks, open the Space › Connections, press **Connect a device**
and run the line it shows in the folder: `npx uniworks@latest connect XXXX-XXXX`. Personal tokens are
turned off; each folder connects with its own device key.

Run `/uniworks:setup` in the folder to finish.

## Optional guards

Off until switched on in `~/.uniworks/plugin.json` (the old `~/.unhuman/plugin.json` is read while the new one is missing):

    { "guards": ["protect-project-config", "no-ai-trace"] }

- `protect-project-config` blocks the agent's edits to the project's `CLAUDE.md`, `AGENTS.md`, `.claude/`, `.codex/`
  and `.agents/`.
- `no-ai-trace` blocks a commit or PR that carries an AI co-author trailer (Claude, Anthropic, Codex) or a
  "Generated with Claude/Codex" line.

The Uniworks plugin for Codex (`apps/codex-plugin`) carries the same guards and reads the same file.

## Requirements

Claude Code and Node ≥ 22. Prompt analytics uses the local CLI build, an installed `uniworks` CLI, or a copy already cached by `npx`. It requires CLI 0.8.0 or later outside this checkout. Release the CLI before or together with the plugins that enable prompt capture. The hooks never download packages.

0.8.0 adds opt-in prompt capture (a `UserPromptSubmit` hook) with a notice at session start; it needs CLI ≥ 0.8.0.

This repository is a mirror. The source lives in the Uniworks monorepo (`apps/claude-plugin`) and is versioned
on its own, apart from the `uniworks` CLI.

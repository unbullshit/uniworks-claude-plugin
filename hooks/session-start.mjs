// SessionStart: is this folder connected to Uniworks, so the team rules are loaded? One line, a 4.5 s network
// budget, and it never blocks or fails the session: every outcome is a message and the exit code is 0.
// Design: docs/superpowers/specs/2026-12-12-claude-code-plugin-design.md § 3, as changed by the owner's decision
// after the spikes. Personal tokens are turned off (UNHU-508): a device key per folder is the only path, and a
// saved ~/.unhuman/mcp-headers.json (a personal token) is no longer registered or used.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { initialize, messages, summary } from "./uniworks-check.mjs";

const DEFAULT_SERVER = "https://app.uniworks.cloud/api";
const home = os.homedir();
const MSG = messages("run /uniworks:setup.");

const readJson = (p) => {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return null;
  }
};
const norm = (p) => {
  const r = path.resolve(p).replace(/\\/g, "/").replace(/\/+$/, "");
  return process.platform === "win32" ? r.toLowerCase() : r;
};
const authOf = (headers) => {
  const v = Object.entries(headers ?? {}).find(([k]) => k.toLowerCase() === "authorization")?.[1];
  return v && !String(v).includes("${") ? String(v) : null;
};

/** What `pick` gives for the entry of the nearest ancestor of `dir` (itself included) in `map`; `/a/bc` is not under `/a/b`. */
function nearest(map, dir, pick = (v) => v) {
  const here = norm(dir);
  let best = null;
  for (const [p, v] of Object.entries(map ?? {})) {
    const base = norm(p);
    const got = pick(v);
    if (got && (here === base || here.startsWith(base + "/")) && (!best || base.length > best.base.length)) best = { base, got };
  }
  return best?.got ?? null;
}

/** Our entry in an `mcpServers` map: `uniworks` since the rename (UNHU-558), `unhuman` on a folder connected before it. */
const ours = (servers) => servers?.uniworks ?? servers?.unhuman;

/** Our server in the nearest `.mcp.json` in `dir` or above it: Claude Code reads them all, the nearest wins. */
function projectServer(dir) {
  for (let d = path.resolve(dir); ; d = path.dirname(d)) {
    const entry = ours(readJson(path.join(d, ".mcp.json"))?.mcpServers);
    if (entry || d === path.dirname(d)) return entry ?? null;
  }
}

/** Our server Claude Code loads for `dir`: local scope of the nearest registered ancestor wins, then the
 *  nearest `.mcp.json`, then user scope. */
function registered(dir) {
  const cj = readJson(path.join(process.env.CLAUDE_CONFIG_DIR || home, ".claude.json"));
  return nearest(cj?.projects, dir, (p) => ours(p?.mcpServers)) ?? projectServer(dir) ?? ours(cj?.mcpServers) ?? null;
}

/** The Authorization header that server's helper would print, or null. */
function credential(entry, dir, links) {
  // An old user-scope registration of a personal token: those are turned off, so the folder is not connected.
  if (String(entry.headersHelper ?? "").includes(".unhuman/mcp-headers.json")) return null;
  const key = nearest(links, dir); // the rule of wsync-cli's headersHelper
  return authOf(entry.headers) ?? (key ? `Bearer ${key}` : null);
}

/** One `initialize`: the cheapest call that proves the key and returns the instructions. */
async function check(url, auth) {
  const r = await initialize(url, auth);
  return r.instructions !== undefined ? summary(r.instructions) : MSG[r.fail];
}

async function main() {
  let input = {};
  try {
    input = JSON.parse(fs.readFileSync(0, "utf8"));
  } catch {
    /* no stdin: use the environment */
  }
  const dir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const wsync = readJson(path.join(home, ".wsync", "config.json"));
  const server = `${String(wsync?.server || DEFAULT_SERVER).replace(/\/+$/, "")}/mcp`;
  const entry = registered(dir);
  const auth = entry && credential(entry, dir, wsync?.links);
  return auth ? await check(entry.url || server, auth) : MSG.notConnected;
}

main()
  .catch(() => MSG.unreachable)
  .then((text) => {
    process.stdout.write(JSON.stringify({ systemMessage: text, hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: text } }));
  })
  .finally(() => {
    process.exitCode = 0;
  });

#!/usr/bin/env node
/**
 * soul-society — Zero-dependency remote CLI & MCP Stdio Bridge for soulsociety.md
 * Runs natively on Node 18+ and Bun with zero external npm dependencies.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir, platform } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";

const DEFAULT_REGISTRY = (process.env.SOUL_SOCIETY_URL || "https://soulsociety.md").replace(/\/+$/, "");
const DEFAULT_TOKEN = (process.env.SOUL_SOCIETY_TOKEN || "").trim();

function authHeaders(flags) {
  const tok = String(flags?.token || DEFAULT_TOKEN || "").trim();
  return tok ? { Authorization: `Bearer ${tok}` } : {};
}

const C = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
};

function parseFlags(args) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq !== -1) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
      } else if (args[i + 1] && !args[i + 1].startsWith("--")) {
        flags[a.slice(2)] = args[++i];
      } else {
        flags[a.slice(2)] = true;
      }
    } else {
      positional.push(a);
    }
  }
  return { flags, positional };
}

function registryUrl(flags) {
  const raw = String(flags.registry || DEFAULT_REGISTRY).replace(/\/+$/, "");
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`Invalid registry URL: ${raw}`);
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`Registry URL must use https:// or http://`);
  }
  return raw;
}

function printHelp() {
  console.log(`
${C.bold}soul-society${C.reset} ${C.dim}— Universal SOUL.md Registry Connector (soulsociety.md)${C.reset}

${C.bold}Usage:${C.reset}
  npx soul-society init [--dry-run] [--token ss_...] [--registry URL]
      Auto-detects Claude Desktop, Cursor, Windsurf & Antigravity and registers the Soul Society MCP server.

  npx soul-society search <query...> [--division ID] [--limit N]
      Search Purified SOUL.md personalities by vibe, role, or archetype.

  npx soul-society equip <@owner/slug> [--out ./SOUL.md] [--backup] [--token ss_...]
      Download a Purified SOUL.md and write it (plus .soul.json) into your workspace.

  npx soul-society mcp [--token ss_...] [--registry URL]
      Run the Stdio JSON-RPC 2.0 MCP bridge forwarding tool calls to the hosted registry.

  npx soul-society chatgpt-action
      Print the OpenAPI 3.1 JSON schema for creating a ChatGPT Custom GPT Action.

${C.dim}Environment: SOUL_SOCIETY_URL (default: https://soulsociety.md), SOUL_SOCIETY_TOKEN (optional ss_... PAT)${C.reset}
`);
}

function getClientConfigTargets() {
  const home = homedir();
  const os = platform();
  const targets = [];

  if (os === "darwin") {
    targets.push({
      name: "Claude Desktop",
      path: join(home, "Library", "Application Support", "Claude", "claude_desktop_config.json"),
      detectDir: join(home, "Library", "Application Support", "Claude"),
    });
  } else if (os === "win32") {
    const appData = process.env.APPDATA || join(home, "AppData", "Roaming");
    targets.push({
      name: "Claude Desktop",
      path: join(appData, "Claude", "claude_desktop_config.json"),
      detectDir: join(appData, "Claude"),
    });
  } else {
    targets.push({
      name: "Claude Desktop",
      path: join(home, ".config", "Claude", "claude_desktop_config.json"),
      detectDir: join(home, ".config", "Claude"),
    });
  }

  targets.push(
    { name: "Cursor", path: join(home, ".cursor", "mcp.json"), detectDir: join(home, ".cursor") },
    { name: "Windsurf", path: join(home, ".codeium", "windsurf", "mcp_config.json"), detectDir: join(home, ".codeium", "windsurf") },
    { name: "Antigravity", path: join(home, ".gemini", "antigravity", "mcp_config.json"), detectDir: join(home, ".gemini", "antigravity") }
  );
  return targets;
}

function buildMcpEntry(baseUrl, token) {
  const entry = {
    command: "npx",
    args: ["-y", "soul-society", "mcp"],
  };
  const env = {};
  if (baseUrl !== "https://soulsociety.md") env.SOUL_SOCIETY_URL = baseUrl;
  if (token) env.SOUL_SOCIETY_TOKEN = token;
  if (Object.keys(env).length > 0) entry.env = env;
  return entry;
}

async function cmdInit(flags) {
  const baseUrl = registryUrl(flags);
  const dryRun = Boolean(flags["dry-run"]);
  const token = typeof flags.token === "string" ? flags.token.trim() : DEFAULT_TOKEN;
  const mcpEntry = buildMcpEntry(baseUrl, token);
  const targets = getClientConfigTargets();

  console.log(`${C.bold}Soul Society MCP Auto-Installer${C.reset} ${C.dim}(${baseUrl})${C.reset}\n`);

  let updated = 0;
  for (const t of targets) {
    if (!existsSync(t.detectDir) && !existsSync(t.path)) {
      console.log(`  ${C.dim}– ${t.name} not detected (${t.path})${C.reset}`);
      continue;
    }

    let current = {};
    if (existsSync(t.path)) {
      try {
        current = JSON.parse(readFileSync(t.path, "utf8"));
      } catch {
        console.log(`  ${C.yellow}! Skipped ${t.name}: existing JSON could not be parsed (${t.path})${C.reset}`);
        continue;
      }
    }

    if (!current.mcpServers || typeof current.mcpServers !== "object") {
      current.mcpServers = {};
    }
    current.mcpServers["soul-society"] = mcpEntry;

    if (dryRun) {
      console.log(`  ${C.green}[dry-run] Would configure ${t.name}${C.reset} -> ${t.path}`);
    } else {
      mkdirSync(dirname(t.path), { recursive: true });
      if (existsSync(t.path)) {
        writeFileSync(`${t.path}.bak`, readFileSync(t.path, "utf8"), "utf8");
      }
      writeFileSync(t.path, JSON.stringify(current, null, 2) + "\n", "utf8");
      console.log(`  ${C.green}✓ Configured ${t.name}${C.reset} -> ${t.path}`);
    }
    updated++;
  }

  if (updated === 0) {
    console.log(`\n${C.yellow}No local MCP client folders detected automatically.${C.reset}`);
    console.log(`Add this snippet manually to your client's MCP config:\n`);
    console.log(JSON.stringify({ mcpServers: { "soul-society": mcpEntry } }, null, 2));
  } else {
    console.log(`\n${C.bold}Next:${C.reset} Restart your AI app and say:`);
    console.log(`  "Use Soul Society to talk like William Shakespeare"`);
  }
}

async function cmdSearch(positional, flags) {
  const query = positional.join(" ").trim();
  const baseUrl = registryUrl(flags);
  const params = new URLSearchParams({ purified: "1", sort: "pulls" });
  if (query) params.set("q", query);
  if (flags.division) params.set("division", String(flags.division));

  const res = await fetch(`${baseUrl}/api/v1/souls?${params.toString()}`);
  if (!res.ok) throw new Error(`Registry returned HTTP ${res.status}`);
  const data = await res.json();
  const limit = Number(flags.limit || 10);
  const souls = (data.souls || []).slice(0, limit);

  if (!souls.length) {
    console.log(`No Purified souls matched "${query}".`);
    return;
  }

  console.log(`${C.bold}Soul Society${C.reset} ${C.dim}(${souls.length} matches from ${baseUrl})${C.reset}\n`);
  for (let i = 0; i < souls.length; i++) {
    const s = souls[i];
    console.log(`${String(i + 1).padStart(2, " ")}. ${C.bold}${s.id}${C.reset} — ${s.title}`);
    console.log(`    ${s.tagline}`);
    console.log(`    ${C.dim}Purified · ~${s.tokenEstimate} tok · ♥ ${s.resonance} · ↓ ${s.pulls}${C.reset}`);
  }
  console.log(`\n${C.dim}Equip any soul:${C.reset} npx soul-society equip ${souls[0].id}`);
}

async function cmdEquip(positional, flags) {
  const rawSlug = positional[0];
  if (!rawSlug) {
    throw new Error("Usage: npx soul-society equip <@owner/slug> [--out ./SOUL.md]");
  }
  const clean = rawSlug.trim().replace(/^@+/, "");
  if (!/^[a-zA-Z0-9_-]{1,60}\/[a-zA-Z0-9_-]{1,60}$/.test(clean)) {
    throw new Error(`Invalid soul identifier "${rawSlug}". Expected @owner/slug.`);
  }
  const baseUrl = registryUrl(flags);

  const metaRes = await fetch(`${baseUrl}/api/v1/souls/${clean}`, { headers: authHeaders(flags) });
  if (!metaRes.ok) throw new Error(`Soul "${rawSlug}" not found at ${baseUrl}`);
  const soul = await metaRes.json();
  if (typeof soul?.soulMd !== "string" || !/^[a-z0-9_-]{1,60}$/.test(String(soul?.owner || "")) || !/^[a-z0-9_-]{1,60}$/.test(String(soul?.slug || ""))) {
    throw new Error("Invalid soul payload returned by registry.");
  }

  if (soul.purify?.status === "hollow") {
    throw new Error(`Security block: ${soul.id} failed the Purified scanner and will not be written.`);
  }

  const outPath = resolve(String(flags.out || "./SOUL.md"));
  mkdirSync(dirname(outPath), { recursive: true });
  if (flags.backup && existsSync(outPath)) {
    writeFileSync(`${outPath}.bak`, readFileSync(outPath, "utf8"), "utf8");
  }
  writeFileSync(outPath, soul.soulMd.trimEnd() + "\n", "utf8");

  const manifestPath = resolve(dirname(outPath), ".soul.json");
  writeFileSync(
    manifestPath,
    JSON.stringify(
      {
        id: soul.id,
        title: soul.title,
        version: soul.version,
        division: soul.division,
        purifyScore: soul.purify?.score ?? 100,
        source: `${baseUrl}/@${soul.owner}/${soul.slug}`,
        equippedAt: new Date().toISOString(),
      },
      null,
      2
    ) + "\n",
    "utf8"
  );

  // Increment pull count asynchronously (best effort)
  await fetch(`${baseUrl}/api/v1/souls/${soul.owner}/${soul.slug}/equip`, { method: "POST" }).catch(() => {});

  console.log(`${C.green}✓ Equipped ${soul.title} (${soul.id})${C.reset}`);
  console.log(`  ${C.dim}SOUL.md  ->${C.reset} ${outPath}`);
  console.log(`  ${C.dim}Manifest ->${C.reset} ${manifestPath}`);
  console.log(`  ${C.dim}Security ->${C.reset} Purified (${soul.purify?.score ?? 100}/100 · ~${soul.purify?.tokenEstimate ?? 250} tokens)`);
}

async function cmdMcpBridge(flags) {
  const endpoint = `${registryUrl(flags)}/mcp`;
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });

  for await (const line of rl) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let payload;
    try {
      payload = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n"
      );
      continue;
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders(flags) },
        body: JSON.stringify(payload),
      });
      if (res.status === 202 || res.status === 204) continue;
      const text = await res.text();
      if (text.trim()) {
        process.stdout.write(text.trim() + "\n");
      }
    } catch (err) {
      if (payload?.id !== undefined) {
        process.stdout.write(
          JSON.stringify({
            jsonrpc: "2.0",
            id: payload.id,
            error: { code: -32000, message: `Unable to reach ${endpoint}: ${err instanceof Error ? err.message : String(err)}` },
          }) + "\n"
        );
      }
    }
  }
}

function cmdChatGptAction() {
  const schemaPath = resolve(dirname(fileURLToPath(import.meta.url)), "../openapi-chatgpt-action.json");
  console.log(readFileSync(schemaPath, "utf8"));
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const { flags, positional } = parseFlags(rest);

  try {
    switch (cmd) {
      case "init":
        await cmdInit(flags);
        break;
      case "search":
      case "find":
        await cmdSearch(positional, flags);
        break;
      case "equip":
      case "pull":
        await cmdEquip(positional, flags);
        break;
      case "mcp":
        await cmdMcpBridge(flags);
        break;
      case "chatgpt-action":
        cmdChatGptAction();
        break;
      case "help":
      case "--help":
      case "-h":
      case undefined:
        printHelp();
        break;
      default:
        console.error(`${C.red}Unknown command:${C.reset} ${cmd}`);
        printHelp();
        process.exit(1);
    }
  } catch (err) {
    console.error(`${C.red}Error:${C.reset} ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}

main();

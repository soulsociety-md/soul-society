# `soul-society` — Official CLI & MCP Connector for [soulsociety.md](https://soulsociety.md)

Zero-dependency connector that lets **Claude Desktop, Cursor, Windsurf, Antigravity, OpenClaw, and ChatGPT** search and hot-swap Purified `SOUL.md` personalities on command.

---

## 1-Command Setup (MCP Auto-Installer)

```bash
npx soul-society init
```

This detects your installed AI clients (Claude Desktop, Cursor, Windsurf, Antigravity), backs up your existing config (`.bak`), and registers the `soul-society` MCP bridge.

Then restart your AI app and just say:
- *"Use Soul Society to talk like William Shakespeare"*
- *"Switch to a brutally honest senior systems engineer"*
- *"Find me a calm 2 AM study companion"*

---

## CLI Commands

```bash
# Search Purified souls by vibe or role
npx soul-society search "noir detective"

# Write a Purified SOUL.md directly into your current project folder
npx soul-society equip @windowseat/william-shakespeare --out ./SOUL.md

# Connect with a Personal Access Token (ss_...) to equip Private souls or publish via MCP
npx soul-society init --token ss_your_personal_token

# Print the OpenAPI 3.1 schema for ChatGPT Custom GPT Actions
npx soul-society chatgpt-action
```

---

## Direct HTTP & AI Discovery Endpoints

No CLI required if your AI assistant supports web fetching or remote MCP:
- **Remote MCP (JSON-RPC 2.0):** `https://soulsociety.md/mcp`
- **Search by vibe:** `https://soulsociety.md/find?q=brutal+code+reviewer&model=claude`
- **Fetch model-adapted `SOUL.md`:** `https://soulsociety.md/@windowseat/william-shakespeare/soul.md?model=chatgpt` (`chatgpt` | `claude` | `gemini`)
- **Full LLM index:** `https://soulsociety.md/llms.txt`

---

## Security & Open Source

- **Zero dependencies:** Pure Node 18+ / Bun ESM — inspect the entire CLI in one file (`bin/soul-society.mjs`).
- **Purified enforcement:** `equip` refuses to write any soul flagged as `hollow` by the `soulsociety.md` prompt-injection scanner.
- **License:** MIT

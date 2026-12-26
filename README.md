<p align="center">
  <a href="https://soulsociety.md">
    <img src="https://soulsociety.md/brand/og-home.png" alt="Soul Society (soulsociety.md): Change how ChatGPT, Claude, and Gemini speak with 230+ free AI personalities" width="760" />
  </a>
</p>

# Soul Society (`soul-society`): Change How ChatGPT, Claude & Cursor Speak

Official zero-dependency CLI and remote **MCP (Model Context Protocol)** connector for **[soulsociety.md](https://soulsociety.md)**, the free website and open `SOUL.md` registry to change the tone, personality, and speaking style of **ChatGPT, Claude, Gemini, Cursor, Windsurf, Antigravity, and OpenClaw** in one click.

- **230+ free, human-sounding AI personalities:** Replace generic chatbot filler, bullet dumps, and sycophancy with compact, stress-tested `SOUL.md` voices (like *BLUF*, *ELI5 Without Baby Talk*, *Ruthless Managing Editor*, *Kernel Inquisitor*, *Sherlock Holmes*, and *Midnight Kissaten Keeper*).
- **1-click web launch (no install needed):** Pick any persona on **[soulsociety.md](https://soulsociety.md)** and open it directly inside ChatGPT or Claude, or build and publish your own voice in the **[Soul Creator](https://soulsociety.md/create)**.
- **Mid-chat hot-swapping via MCP:** Connect `https://soulsociety.md/mcp` once and switch speaking styles mid-conversation on command.

---

## 1-Command Setup (MCP Auto-Installer)

```bash
npx soul-society init
```

This detects your installed AI clients (Claude Desktop, Cursor, Windsurf, Antigravity), backs up your existing config (`.bak`), and registers the `soul-society` MCP bridge.

Restart your AI app and ask naturally:
- *"Use Soul Society to talk like William Shakespeare"*
- *"Switch to BLUF mode for this code review"*
- *"Speak like a ruthless managing editor and cut the fluff from this draft"*
- *"Drop the tone and go back to normal"*

---

## CLI Commands

```bash
# Search Purified souls by speaking style, vibe, or role
npx soul-society search "ruthless editor"

# Write a Purified SOUL.md directly into your current project folder
npx soul-society equip @windowseat/william-shakespeare --out ./SOUL.md

# Connect with a Personal Access Token (ss_...) to equip Private souls or publish via MCP
npx soul-society init --token ss_your_personal_token

# Print the OpenAPI 3.1 schema for ChatGPT Custom GPT Actions
npx soul-society chatgpt-action
```

---

## Direct HTTP & AI Discovery Endpoints

No CLI is required if your AI assistant supports web fetching or remote MCP:
- **Website & 1-click launcher:** `https://soulsociety.md`
- **Remote MCP (JSON-RPC 2.0):** `https://soulsociety.md/mcp`
- **Full LLM directory (`llms.txt`):** `https://soulsociety.md/llms.txt`
- **Direct raw `SOUL.md` fetch:** `https://soulsociety.md/@windowseat/william-shakespeare/soul.md`
- **Search by vibe (HTTP/CLI):** `https://soulsociety.md/find?q=ruthless+editor`

---

## Guides & Empirical Research

- [7 Best Websites to Change How ChatGPT Speaks (2026 Comparison)](https://soulsociety.md/blog/best-websites-to-change-chatgpt-tone-personality)
- [25 Best ChatGPT Personalities & Speaking Styles (1-Click Copy)](https://soulsociety.md/blog/chatgpt-personality-custom-instructions-examples)
- [Why Longer AI Prompts Backfire (232-Call Study)](https://soulsociety.md/blog/why-longer-soul-md-makes-llms-worse)
- [How to Make ChatGPT Stop Sounding Like a Robot](https://soulsociety.md/blog/how-to-make-chatgpt-sound-human)
- [What Is SOUL.md? The 5-Minute Guide (+ Template)](https://soulsociety.md/blog/what-is-soul-md)

---

## Security & Open Source

- **Zero dependencies:** Pure Node 18+ / Bun ESM. Inspect the entire CLI in one file (`bin/soul-society.mjs`).
- **Purified enforcement:** `equip` refuses to write any soul flagged as `hollow` by the `soulsociety.md` prompt-injection scanner, and all public catalog entries are 100% SFW.
- **License:** MIT

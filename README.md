# Learning MCP

> Stay current with AI — automatically. No feeds to check, no newsletters to skim.

A Model Context Protocol (MCP) server that runs daily and fetches:
- **Latest Claude announcements** — new models, features, API changes
- **Top new & trending GitHub repos** — filtered for AI/LLM usage so the noise stays out

Pipe it into your Claude chat and your context is always fresh.

---

## Why this exists

The AI space moves fast enough that a week of not paying attention means missing something that changes how you build. This MCP removes that cognitive overhead — Claude just knows what's new when you talk to it.

---

## What it fetches

| Source | What |
|---|---|
| Anthropic | Claude release notes, model announcements, API updates |
| GitHub | New repos trending in AI/LLM, top forked repos updated in last 24hrs |

---

## Connect to Claude

This MCP server is compatible with Claude.ai's MCP connector.

1. Clone and run the server:
```bash
git clone https://github.com/TanishaKothari-45/learning-mcp.git
cd learning-mcp
npm install
npm start
```

2. In Claude.ai → Settings → Connectors → Add MCP server → paste your server URL

3. Ask Claude anything like:
   - *"What did Anthropic ship this week?"*
   - *"What are people building with Claude right now?"*
   - *"Any new LLM repos blowing up on GitHub?"*

---

## Tech Stack

| Layer | Technology |
|---|---|
| Protocol | Model Context Protocol (MCP) |
| Runtime | Node.js |
| Data sources | Anthropic docs, GitHub API |
| Refresh | Daily (configurable) |

---

## License

MIT

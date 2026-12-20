# Growsquid MCP server 🐙

Free SEO and AI search tools for AI agents. Ask Claude *"Check my website example.com"* and get a full check as an answer.

Made by [Growsquid](https://growsquid.com). Same tools as on the website, now inside your AI assistant.

## Tools

| Tool | What it does |
|---|---|
| `check_website` | SEO check of a page: score plus prioritized findings (title, description, headings, speed basics, alt texts, links, social preview, structured data, robots.txt, sitemap) |
| `check_ai_crawlers` | Can ChatGPT, Claude, Perplexity, Google, Copilot and others read your site? Search vs. training crawlers, llms.txt status, robots.txt lines to fix |
| `create_llms_txt` | Draft `llms.txt` from your home page and sitemap |
| `snippet_length` | Do your title and meta description fit into Google results? |
| `fancy_text` | Bold, italic, script and more for Instagram and LinkedIn |

## Install

Requires [Node.js](https://nodejs.org) 18 or newer.

**Claude Desktop:** Settings › Developer › Edit Config, then add:

```json
{
  "mcpServers": {
    "growsquid": {
      "command": "npx",
      "args": ["-y", "github:migurapas/growsquid-mcp"]
    }
  }
}
```

Restart Claude Desktop.

**Claude Code:**

```sh
claude mcp add growsquid -- npx -y github:migurapas/growsquid-mcp
```

**Other MCP clients:** run `npx -y github:migurapas/growsquid-mcp` as a stdio server.

## Try it

- "Check my website example.com and tell me the three most important fixes."
- "Can ChatGPT and Perplexity read example.com?"
- "Write an llms.txt for example.com."
- "Make this LinkedIn hook bold: Ship it today."

## How it works

`check_website`, `check_ai_crawlers` and `create_llms_txt` call the public Growsquid API on growsquid.com, with the same fair use limits as the website. `snippet_length` and `fancy_text` run locally. No account, no API key, no tracking.

## License

MIT, see [LICENSE](LICENSE).

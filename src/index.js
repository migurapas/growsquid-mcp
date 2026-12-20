#!/usr/bin/env node
// Growsquid MCP server: free SEO and AI search tools for AI agents (Claude, Claude Code and other MCP clients).
// The checks run on growsquid.com (same tools as on the website, same fair use limits). Text tools run locally.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { STYLES, applyStyle } from './fonts.js';
import { snippetReport } from './snippet.js';

const API = (process.env.GROWSQUID_API || 'https://growsquid.com').replace(/\/$/, '');
const VERSION = '0.1.0';

async function call(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': `growsquid-mcp/${VERSION}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(60000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Growsquid answered with status ${res.status}`);
  return data;
}

const text = (t) => ({ content: [{ type: 'text', text: t }] });
const fail = (e) => ({ content: [{ type: 'text', text: `Error: ${e instanceof Error ? e.message : String(e)}` }], isError: true });
const icon = { good: '✅', warn: '⚠️', bad: '❌' };

const server = new McpServer({ name: 'growsquid', version: VERSION });

server.registerTool(
  'check_website',
  {
    title: 'Website SEO check',
    description:
      'Checks one web page for common SEO problems (HTTPS, speed, title, meta description, headings, text, alt texts, links, social preview, structured data, robots.txt, sitemap) and returns a score with prioritized findings.',
    inputSchema: { url: z.string().describe('Website or page address, for example example.com') },
  },
  async ({ url }) => {
    try {
      const r = await call('/api/check', { url });
      const lines = [`SEO score for ${r.finalUrl}: ${r.score}/100 (checked in ${r.ms} ms)`, ''];
      for (const f of r.findings) lines.push(`${icon[f.level]} [${f.group}] ${f.title}: ${f.detail}`);
      lines.push('', `Full report: https://growsquid.com/tools/website-check?url=${encodeURIComponent(url)}`);
      return text(lines.join('\n'));
    } catch (e) {
      return fail(e);
    }
  },
);

server.registerTool(
  'check_ai_crawlers',
  {
    title: 'AI crawler check',
    description:
      "Checks a website's robots.txt for AI crawlers: whether ChatGPT, Claude, Perplexity, Google, Copilot and others may read it (search and answers vs. training), whether an llms.txt exists, and returns robots.txt lines to fix blocked AI assistants.",
    inputSchema: { url: z.string().describe('Website address, for example example.com') },
  },
  async ({ url }) => {
    try {
      const r = await call('/api/ai-crawlers', { url });
      const lines = [`AI crawler access for ${r.site} (robots.txt: ${r.robotsStatus})`, '', 'Shows the site in AI answers:'];
      for (const b of r.bots.filter((x) => x.kind === 'answers')) lines.push(`${b.allowed ? '✅' : '❌'} ${b.product} (${b.token})${b.rule ? `, rule: ${b.rule}` : ''}`);
      lines.push('', 'AI training (site owner’s choice):');
      for (const b of r.bots.filter((x) => x.kind === 'training')) lines.push(`${b.allowed ? '✅ allowed' : '🚫 opted out'} ${b.product} (${b.token})`);
      lines.push('', `llms.txt: ${r.llmsTxt ? 'found' : 'missing'}`);
      if (r.fix) lines.push('', 'Lines to add to robots.txt (or remove these bots from the Disallow rules):', r.fix);
      return text(lines.join('\n'));
    } catch (e) {
      return fail(e);
    }
  },
);

server.registerTool(
  'create_llms_txt',
  {
    title: 'llms.txt generator',
    description:
      'Reads a website (home page and sitemap) and returns a draft llms.txt: site name, short summary and the most important pages with descriptions. Review the draft before publishing it at /llms.txt.',
    inputSchema: { url: z.string().describe('Website address, for example example.com') },
  },
  async ({ url }) => {
    try {
      const r = await call('/api/llms-txt', { url });
      return text(`Draft llms.txt for ${r.site} (${r.pages} pages read). Review it, then upload it as ${r.site}/llms.txt:\n\n${r.text}`);
    } catch (e) {
      return fail(e);
    }
  },
);

server.registerTool(
  'snippet_length',
  {
    title: 'Google snippet length',
    description: 'Estimates whether a page title and meta description fit into Google search results without being cut off (pixel width based).',
    inputSchema: {
      title: z.string().describe('The page title'),
      description: z.string().optional().describe('The meta description'),
    },
  },
  async ({ title, description }) => text(snippetReport(title, description ?? '')),
);

server.registerTool(
  'fancy_text',
  {
    title: 'Fancy text for Instagram and LinkedIn',
    description: `Converts text into bold, italic and other Unicode styles that work in Instagram bios, captions and LinkedIn posts. Styles: ${Object.keys(STYLES).join(', ')}.`,
    inputSchema: {
      text: z.string().max(3000).describe('The text to style'),
      style: z.enum(Object.keys(STYLES)).describe('The style to apply'),
    },
  },
  async ({ text: input, style }) => {
    try {
      return text(applyStyle(input, style));
    } catch (e) {
      return fail(e);
    }
  },
);

await server.connect(new StdioServerTransport());

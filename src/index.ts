/// <reference types="@cloudflare/workers-types" />
import { McpAgent } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

interface Env {
  GITHUB_TOKEN: string;
  LEARNING_MCP: DurableObjectNamespace;
}

export class LearningMCP extends McpAgent<Env> {
  server = new McpServer({
    name: "learning-agent",
    version: "1.0.0"
  });

  async init() {
    // Capture env at init time — not inside tool callbacks
    const githubToken = this.env.GITHUB_TOKEN;

    this.server.tool(
      "discover_latest",
      "Finds latest GitHub repos on Claude Code, MCP servers, AI agents. Use when user asks what's new or wants to learn something new.",
      {
        topic: z.string().default("claude-code"),
        days_back: z.number().default(14)
      },
      async ({ topic, days_back }) => {
        const since = new Date(Date.now() - days_back * 86400000)
          .toISOString().split("T")[0];

        const response = await fetch(
          `https://api.github.com/search/repositories?q=${topic}+pushed:>${since}+stars:>10&sort=stars&order=desc&per_page=6`,
          {
            headers: {
              "Authorization": `Bearer ${githubToken}`,
              "Accept": "application/vnd.github.v3+json",
              "User-Agent": "learning-mcp-server"
            }
          }
        );

        if (!response.ok) {
          const err = await response.text();
          return {
            content: [{
              type: "text",
              text: JSON.stringify({ error: response.status, detail: err.slice(0, 200) })
            }]
          };
        }

        const data = await response.json() as any;
        const repos = (data.items || []).slice(0, 5).map((r: any) => ({
          name: r.full_name,
          url: r.html_url,
          description: r.description || "no description",
          stars: r.stargazers_count,
          updated: r.pushed_at
        }));

        return {
          content: [{
            type: "text",
            text: JSON.stringify(repos, null, 2)
          }]
        };
      }
    );

    this.server.tool(
      "explain_repo",
      "Reads a GitHub repo README and file structure. Use when user wants to understand what a specific repo does.",
      { repo_url: z.string() },
      async ({ repo_url }) => {
        const clean = repo_url.replace("https://github.com/", "");
        const [owner, repo] = clean.split("/");

        const readmeRes = await fetch(
          `https://raw.githubusercontent.com/${owner}/${repo}/main/README.md`,
          {
            headers: {
              "Authorization": `Bearer ${githubToken}`,
              "User-Agent": "learning-mcp-server"
            }
          }
        );

        const readme = (await readmeRes.text()).slice(0, 3000);

        return {
          content: [{
            type: "text",
            text: JSON.stringify({ repo: repo_url, readme })
          }]
        };
      }
    );
  }
}

export default LearningMCP.serveSSE("/mcp", { binding: "LEARNING_MCP" });
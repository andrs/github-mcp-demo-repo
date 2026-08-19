# Claude Code Workflow & MCP Examples

A hands-on reference repository showcasing AI-assisted software development using **Claude Code** and the **Model Context Protocol (MCP)**. This project demonstrates automated GitHub issue workflows, Playwright browser automation, and custom agent rules.

---

## 📁 Repository Structure

| Directory / File | Description |
| :--- | :--- |
| `assets-claude-mcp-servers/` | Custom MCP server configurations, agent rules (`AGENTS.md`), and skills (`SKILL.md`). |
| `mcp_examples/github-mcp-demo-repo/` | Lightweight web application (`index.html`, `package.json`) used for GitHub MCP integration demos. |
| `mcp_examples/.playwright-mcp/` | End-to-end browser testing and UI automation configurations. |
| `mcp_examples/.claude/` | Local Claude Code configurations (`settings.local.json`) and custom skill definitions. |
| `Claude-Code-Cheat-Sheet-...pdf` | Quick reference cheat sheet for Claude CLI command syntax and MCP setup. |

---

## ⚡ Key Workflows

* **GitHub MCP Integration:** Demonstrates how Claude Code creates feature branches (`feature/<issue-number>-<description>`), writes conventional commit messages, and drafts Pull Requests based on GitHub issues.
* **Browser Testing with Playwright:** Runs headful/headless browser verifications against local frontend code directly through Claude Code.
* **Agent Guidelines (`AGENTS.md`):** Enforces working styles for AI collaborators, including scoped code editing, mandatory plan approvals before code execution, and post-implementation summaries.

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18+ recommended)
* **Claude Code CLI**
* **GitHub Personal Access Token (PAT)** with `repo` and `workflow` scopes

### Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd cloude-code-workflow
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Claude Code:**
   - Set up your GitHub PAT in Claude Code settings
   - Review `AGENTS.md` for agent guidelines
   - Customize MCP server configurations in `assets-claude-mcp-servers/`

---

## 📖 Documentation

- **AGENTS.md** - Agent working guidelines and scoped code editing rules
- **SKILL.md** - Custom skill definitions for automation
- **Claude-Code-Cheat-Sheet** - Quick reference for CLI commands

---

## 🤝 Contributing

This repository serves as a reference for AI-assisted development workflows. Feel free to adapt the patterns and configurations to your use case.

---

## 📝 License

MIT License - See LICENSE file for details

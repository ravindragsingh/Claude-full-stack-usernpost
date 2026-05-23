# Agent Teams — Master Reference Guide

> Source: https://code.claude.com/docs/en/agent-teams  
> Requires: Claude Code v2.1.32+ | Feature flag: `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`

---

## Table of Contents

1. [Overview](#overview)
2. [When to Use Agent Teams](#when-to-use-agent-teams)
3. [Agent Teams vs Subagents](#agent-teams-vs-subagents)
4. [Enabling Agent Teams](#enabling-agent-teams)
5. [Starting a Team](#starting-a-team)
6. [Controlling Your Team](#controlling-your-team)
   - [Display Modes](#display-modes)
   - [Specifying Teammates & Models](#specifying-teammates--models)
   - [Plan Approval](#plan-approval)
   - [Talking to Teammates Directly](#talking-to-teammates-directly)
   - [Task Assignment](#task-assignment)
   - [Shutting Down Teammates](#shutting-down-teammates)
   - [Cleaning Up](#cleaning-up)
   - [Quality Gates with Hooks](#quality-gates-with-hooks)
7. [Architecture](#architecture)
   - [Components](#components)
   - [Subagent Definitions for Teammates](#subagent-definitions-for-teammates)
   - [Permissions](#permissions)
   - [Context & Communication](#context--communication)
   - [Token Usage](#token-usage)
8. [Use Case Examples](#use-case-examples)
9. [Best Practices](#best-practices)
10. [Troubleshooting](#troubleshooting)
11. [Known Limitations](#known-limitations)

---

## Overview

Agent teams let you coordinate multiple Claude Code instances working together. One session acts as the **team lead**, coordinating work, assigning tasks, and synthesizing results. **Teammates** work independently in their own context windows and can communicate directly with each other.

Unlike subagents (which run within a single session and only report back to the main agent), you can interact with individual teammates directly without going through the lead.

---

## When to Use Agent Teams

Best suited for tasks where parallel exploration adds real value:

| Use Case | Why It Works |
|----------|--------------|
| Research & review | Multiple teammates investigate different aspects simultaneously, then share and challenge findings |
| New modules or features | Each teammate owns a separate piece without stepping on others |
| Debugging competing hypotheses | Teammates test different theories in parallel and converge faster |
| Cross-layer coordination | Changes spanning frontend, backend, and tests — each owned by a different teammate |

**Avoid agent teams for:**
- Sequential tasks
- Same-file edits
- Work with many dependencies
- Routine tasks (single session is more cost-effective)

---

## Agent Teams vs Subagents

| | Subagents | Agent Teams |
|---|---|---|
| **Context** | Own context window; results return to caller | Own context window; fully independent |
| **Communication** | Report results back to main agent only | Teammates message each other directly |
| **Coordination** | Main agent manages all work | Shared task list with self-coordination |
| **Best for** | Focused tasks where only the result matters | Complex work requiring discussion and collaboration |
| **Token cost** | Lower: results summarized back to main context | Higher: each teammate is a separate Claude instance |

**Rule of thumb:** Use subagents for quick focused workers. Use agent teams when teammates need to share findings, challenge each other, and coordinate on their own.

---

## Enabling Agent Teams

Set `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` in your shell or in `settings.json`:

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

Settings file locations:

| File | Scope |
|------|-------|
| `~/.claude/settings.json` | Global (all projects) |
| `.claude/settings.json` | Project-wide (committed to git) |
| `.claude/settings.local.json` | Project-local (not committed) |

---

## Starting a Team

Describe the task and team structure in natural language:

```
I'm designing a CLI tool that helps developers track TODO comments across
their codebase. Create an agent team to explore this from different angles: one
teammate on UX, one on technical architecture, one playing devil's advocate.
```

Claude will:
1. Create a team with a shared task list
2. Spawn teammates for each role
3. Have teammates explore the problem
4. Synthesize findings
5. Clean up the team when finished

The lead's terminal lists all teammates and their current work. Use **Shift+Down** to cycle through teammates and message them directly.

---

## Controlling Your Team

### Display Modes

| Mode | Description | Requirement |
|------|-------------|-------------|
| **In-process** (default) | All teammates run inside your main terminal. Shift+Down to cycle. | Any terminal |
| **Split panes** | Each teammate gets its own pane — see everyone's output at once. | tmux or iTerm2 |

Default is `"auto"` — uses split panes if already inside tmux, otherwise in-process.

Override in `~/.claude/settings.json`:
```json
{
  "teammateMode": "in-process"
}
```

Force for a single session:
```bash
claude --teammate-mode in-process
```

**Split pane setup:**
- **tmux**: install via your system package manager
- **iTerm2**: install the `it2` CLI and enable the Python API in iTerm2 → Settings → General → Magic

> Note: Split panes are NOT supported in VS Code's integrated terminal, Windows Terminal, or Ghostty.

---

### Specifying Teammates & Models

Claude decides teammate count based on the task, or you can specify:

```
Create a team with 4 teammates to refactor these modules in parallel.
Use Sonnet for each teammate.
```

Teammates don't inherit the lead's model by default. To change the default teammate model, set **Default teammate model** in `/config`.

---

### Plan Approval

Require teammates to plan before implementing:

```
Spawn an architect teammate to refactor the authentication module.
Require plan approval before they make any changes.
```

**Flow:**
1. Teammate works in read-only plan mode
2. Sends plan approval request to the lead
3. Lead reviews and approves or rejects with feedback
4. If rejected → teammate revises and resubmits
5. Once approved → teammate begins implementation

Influence the lead's judgment in your prompt:
- `"only approve plans that include test coverage"`
- `"reject plans that modify the database schema"`

---

### Talking to Teammates Directly

**In-process mode:**
- **Shift+Down** — cycle through teammates
- **Enter** — view a teammate's session
- **Escape** — interrupt their current turn
- **Ctrl+T** — toggle the task list

**Split-pane mode:**
- Click into a teammate's pane to interact directly

---

### Task Assignment

The shared task list coordinates work. Task states: **pending → in progress → completed**.

Tasks can have dependencies — a pending task with unresolved dependencies cannot be claimed until those are completed.

| Method | How |
|--------|-----|
| Lead assigns | Tell the lead which task to give to which teammate |
| Self-claim | Teammate picks up the next unassigned, unblocked task after finishing one |

Task claiming uses file locking to prevent race conditions.

---

### Shutting Down Teammates

```
Ask the researcher teammate to shut down
```

The lead sends a shutdown request. The teammate can approve (exits gracefully) or reject with an explanation.

---

### Cleaning Up

```
Clean up the team
```

This removes shared team resources. Cleanup fails if any teammates are still running — shut them down first.

> **Always use the lead to clean up.** Teammates should not run cleanup as their team context may not resolve correctly.

---

### Quality Gates with Hooks

| Hook | Trigger | Use |
|------|---------|-----|
| `TeammateIdle` | Teammate about to go idle | Exit code 2 to send feedback and keep teammate working |
| `TaskCreated` | Task being created | Exit code 2 to prevent creation and send feedback |
| `TaskCompleted` | Task being marked complete | Exit code 2 to prevent completion and send feedback |

---

## Architecture

### Components

| Component | Role |
|-----------|------|
| **Team lead** | Main Claude Code session; creates the team, spawns teammates, coordinates work |
| **Teammates** | Separate Claude Code instances working on assigned tasks |
| **Task list** | Shared list of work items that teammates claim and complete |
| **Mailbox** | Messaging system for communication between agents |

**Storage locations:**
- Team config: `~/.claude/teams/{team-name}/config.json`
- Task list: `~/.claude/tasks/{team-name}/`

> Do not hand-edit the team config — it's overwritten on every state update. Use subagent definitions for reusable roles instead.

The `members` array in the team config holds each teammate's name, agent ID, and agent type. Teammates can read this file to discover other team members.

---

### Subagent Definitions for Teammates

Reference a subagent type when spawning a teammate to reuse predefined roles (e.g., `security-reviewer`, `test-runner`):

```
Spawn a teammate using the security-reviewer agent type to audit the auth module.
```

- The teammate honors that definition's `tools` allowlist and `model`
- The definition body is **appended** to the teammate's system prompt (not a replacement)
- Team coordination tools (`SendMessage`, task tools) are always available even when `tools` restricts others

> Note: `skills` and `mcpServers` frontmatter fields in a subagent definition are **not** applied when running as a teammate. Teammates load from project and user settings.

---

### Permissions

- Teammates start with the lead's permission settings
- If the lead uses `--dangerously-skip-permissions`, all teammates do too
- You can change individual teammate modes after spawning, but not at spawn time

---

### Context & Communication

Each teammate loads on spawn:
- CLAUDE.md
- MCP servers
- Skills
- The spawn prompt from the lead

The lead's conversation history does **not** carry over to teammates.

**How teammates share information:**
- **Automatic message delivery** — messages delivered automatically, no polling needed
- **Idle notifications** — teammate notifies the lead automatically when it stops
- **Shared task list** — all agents see task status and can claim available work
- **Teammate messaging** — send to one teammate by name; to reach everyone, send one message per recipient

The lead assigns every teammate a name at spawn time. To get predictable names you can reference later, specify them in your spawn instruction.

---

### Token Usage

Token usage scales linearly with the number of active teammates — each has its own context window. Start with 3–5 teammates for most workflows.

**Worth the cost:** research, review, new feature work  
**Not worth the cost:** routine tasks, sequential work

---

## Use Case Examples

### Parallel Code Review

```
Create an agent team to review PR #142. Spawn three reviewers:
- One focused on security implications
- One checking performance impact
- One validating test coverage
Have them each review and report findings.
```

Each reviewer applies a different filter to the same PR. The lead synthesizes findings after all three finish.

---

### Competing Hypotheses Debugging

```
Users report the app exits after one message instead of staying connected.
Spawn 5 agent teammates to investigate different hypotheses. Have them talk to
each other to try to disprove each other's theories, like a scientific
debate. Update the findings doc with whatever consensus emerges.
```

The adversarial structure prevents anchoring bias. The theory that survives active attempts at disproof is the most likely root cause.

---

## Best Practices

### Give Teammates Enough Context

Teammates don't inherit the lead's conversation history. Include task-specific details in the spawn prompt:

```
Spawn a security reviewer teammate with the prompt: "Review the authentication module
at src/auth/ for security vulnerabilities. Focus on token handling, session
management, and input validation. The app uses JWT tokens stored in
httpOnly cookies. Report any issues with severity ratings."
```

### Choose an Appropriate Team Size

- Start with **3–5 teammates** for most workflows
- Aim for **5–6 tasks per teammate** to keep everyone productive
- Token costs and coordination overhead scale with team size
- Diminishing returns beyond a certain point — three focused teammates often outperform five scattered ones

### Size Tasks Appropriately

| Size | Problem |
|------|---------|
| Too small | Coordination overhead exceeds the benefit |
| Too large | Long stretches without check-ins, risk of wasted effort |
| Just right | Self-contained unit with a clear deliverable (a function, test file, review) |

### Keep Teammates Focused

If the lead starts implementing tasks itself instead of delegating:

```
Wait for your teammates to complete their tasks before proceeding
```

### Avoid File Conflicts

Two teammates editing the same file leads to overwrites. Assign each teammate a different set of files.

### Monitor and Steer

Check in on progress, redirect approaches that aren't working, and synthesize findings as they come in. Unattended teams increase the risk of wasted effort.

### Start with Research and Review

If new to agent teams, start with tasks that have clear boundaries and don't require writing code. These show the value of parallel exploration without coordination challenges.

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Teammates not appearing | Press Shift+Down — they may already be running but not visible. Verify tmux is in PATH: `which tmux`. For iTerm2, verify `it2` CLI and Python API are enabled. |
| Too many permission prompts | Pre-approve common operations in permission settings before spawning teammates. |
| Teammates stopping on errors | Check output with Shift+Down or click the pane. Give additional instructions directly or spawn a replacement. |
| Lead shuts down before work is done | Tell it to keep going, or tell it to wait for teammates before proceeding. |
| Orphaned tmux sessions | `tmux ls` then `tmux kill-session -t <session-name>` |
| Task status lagging | Check if work is actually done; update task status manually or tell the lead to nudge the teammate. |

---

## Known Limitations

| Limitation | Detail |
|------------|--------|
| No session resumption (in-process) | `/resume` and `/rewind` don't restore in-process teammates; the lead may try to message non-existent teammates — spawn new ones |
| Task status can lag | Teammates sometimes fail to mark tasks complete, blocking dependent tasks |
| Slow shutdown | Teammates finish their current request/tool call before shutting down |
| One team at a time | Clean up the current team before creating a new one |
| No nested teams | Teammates cannot spawn their own teams or teammates |
| Lead is fixed | The session that creates the team is the lead for its lifetime; no leadership transfer |
| Permissions set at spawn | All teammates start with the lead's permission mode; can't set per-teammate modes at spawn time |
| Split panes terminal support | Only tmux and iTerm2 — not VS Code integrated terminal, Windows Terminal, or Ghostty |

---

## Quick Reference

```bash
# Check version (requires v2.1.32+)
claude --version

# Force in-process mode for a session
claude --teammate-mode in-process

# Clean up orphaned tmux sessions
tmux ls
tmux kill-session -t <session-name>
```

```json
// ~/.claude/settings.json — global teammate mode
{
  "teammateMode": "in-process"
}
```

```json
// Enable agent teams
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

**Keyboard shortcuts (in-process mode):**

| Shortcut | Action |
|----------|--------|
| Shift+Down | Cycle to next teammate |
| Enter | View teammate's session |
| Escape | Interrupt teammate's current turn |
| Ctrl+T | Toggle task list |

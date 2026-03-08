/**
 * Week 2 Assignment: Claude Code + MCP + AWS in Action
 * Due: Sunday, March 8, 2026
 */

import type { Question } from '../types';

export const week2Assignment = {
  weekNumber: 2,
  title: 'Claude Code, MCP & Using AI on AWS',
  description:
    'This week you will install Claude Code, learn what MCP (Model Context Protocol) is, install a couple of MCPs, and use Claude to actually do something on your AWS account.',
  dueDate: '2026-03-08',
  totalPoints: 100,
  questions: [

    // ── Section 1: Claude Code Setup ──────────────────────────────────────────
    {
      id: 's1_header',
      type: 'section',
      label: '── SECTION 1: Claude Code Setup ──',
      required: false,
    },
    {
      id: 'r1',
      type: 'resources',
      label: 'Read these before you start',
      required: false,
      links: [
        {
          title: 'Claude Code — Getting Started',
          url: 'https://docs.anthropic.com/en/docs/claude-code/getting-started',
          description: 'Official guide to install Claude Code and log in for the first time.',
        },
        {
          title: 'Claude Code Overview (YouTube)',
          url: 'https://www.youtube.com/watch?v=AJpK3YTTKZ4',
          description: 'Official Anthropic video introducing Claude Code and how it works.',
        },
        {
          title: 'Claude Code — Common Commands',
          url: 'https://docs.anthropic.com/en/docs/claude-code/cli-reference',
          description: 'Reference list of all Claude Code CLI commands.',
        },
      ],
    },
    {
      id: 'q1',
      type: 'yesno',
      label: 'Did you install Claude Code on your laptop?\n(run: npm install -g @anthropic-ai/claude-code)',
      required: true,
    },
    {
      id: 'q1_screenshot',
      type: 'screenshot',
      label: 'Screenshot of your terminal showing: claude --version',
      required: true,
    },
    {
      id: 'q2',
      type: 'yesno',
      label: 'Did you log in and launch Claude Code for the first time?\n(cd into any folder, then run: claude)',
      required: true,
    },
    {
      id: 'q2_screenshot',
      type: 'screenshot',
      label: 'Screenshot of Claude Code running in your terminal for the first time',
      required: true,
    },
    {
      id: 'q3',
      type: 'text',
      label: 'In your own words — what is Claude Code and how is it different from the Claude website?',
      required: true,
    },

    // ── Section 2: Understanding MCP ─────────────────────────────────────────
    {
      id: 's2_header',
      type: 'section',
      label: '── SECTION 2: Understanding MCP ──',
      required: false,
    },
    {
      id: 'r2',
      type: 'resources',
      label: 'Read these to understand MCP',
      required: false,
      links: [
        {
          title: 'What is MCP? — Official Introduction',
          url: 'https://modelcontextprotocol.io/introduction',
          description: 'The official MCP site explaining what Model Context Protocol is and why it exists.',
        },
        {
          title: 'Claude Code + MCP — Anthropic Docs',
          url: 'https://docs.anthropic.com/en/docs/claude-code/mcp',
          description: 'How to add and manage MCPs inside Claude Code using /mcp and the CLI.',
        },
        {
          title: 'MCP Explained in Plain English (Blog)',
          url: 'https://www.anthropic.com/news/model-context-protocol',
          description: 'Anthropic\'s announcement post — good plain-English explanation of why MCP matters.',
        },
      ],
    },
    {
      id: 'q4',
      type: 'text',
      label: 'What is MCP (Model Context Protocol)? Explain it in 2–3 sentences in your own words.',
      required: true,
    },
    {
      id: 'q5',
      type: 'text',
      label: 'Why do you think MCPs are useful? Give one real-world example of what an MCP could help you do.',
      required: true,
    },

    // ── Section 3: Installing MCPs ───────────────────────────────────────────
    {
      id: 's3_header',
      type: 'section',
      label: '── SECTION 3: Installing MCPs ──',
      required: false,
    },
    {
      id: 'r3',
      type: 'resources',
      label: 'How to install these MCPs',
      required: false,
      links: [
        {
          title: 'Filesystem MCP — GitHub',
          url: 'https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem',
          description: 'Official filesystem MCP. Lets Claude read and write files on your computer.',
        },
        {
          title: 'AWS Documentation MCP — awslabs',
          url: 'https://github.com/awslabs/mcp/tree/main/src/aws-documentation-mcp-server',
          description: 'Official AWS MCP server from AWS Labs. Lets Claude search AWS docs and services.',
        },
        {
          title: 'MCP Server List — All Available MCPs',
          url: 'https://github.com/modelcontextprotocol/servers',
          description: 'Browse all official MCP servers — filesystem, GitHub, Postgres, Slack, and more.',
        },
      ],
    },
    {
      id: 'q6',
      type: 'yesno',
      label: 'MCP #1 — Did you install the Filesystem MCP?\n\nRun this in your terminal:\nclaude mcp add filesystem -- npx -y @modelcontextprotocol/server-filesystem $HOME',
      required: true,
    },
    {
      id: 'q6_screenshot',
      type: 'screenshot',
      label: 'Screenshot showing the Filesystem MCP installed\n(type /mcp inside Claude Code to see your list)',
      required: true,
    },
    {
      id: 'q7',
      type: 'yesno',
      label: 'MCP #2 — Did you install the AWS Documentation MCP?\n\nRun this in your terminal:\nclaude mcp add awsdocs -- npx -y @aws/aws-documentation-mcp-server',
      required: true,
    },
    {
      id: 'q7_screenshot',
      type: 'screenshot',
      label: 'Screenshot showing both MCPs listed when you run /mcp inside Claude Code',
      required: true,
    },
    {
      id: 'q8',
      type: 'text',
      label: 'List all the MCPs you installed. Did you try any extra ones on your own?',
      required: true,
    },

    // ── Section 4: Claude + AWS in Action ────────────────────────────────────
    {
      id: 's4_header',
      type: 'section',
      label: '── SECTION 4: Claude Code + AWS in Action ──',
      required: false,
    },
    {
      id: 'r4',
      type: 'resources',
      label: 'Helpful references for this section',
      required: false,
      links: [
        {
          title: 'AWS CLI Command Reference',
          url: 'https://docs.aws.amazon.com/cli/latest/reference/',
          description: 'Full list of AWS CLI commands — useful if Claude needs help knowing the right command.',
        },
        {
          title: 'Claude Code — Running Terminal Commands',
          url: 'https://docs.anthropic.com/en/docs/claude-code/getting-started#running-your-first-task',
          description: 'How to ask Claude Code to run commands in your terminal on your behalf.',
        },
      ],
    },
    {
      id: 'q9',
      type: 'yesno',
      label: 'Did you use Claude Code to run an AWS task in your terminal?\n\nOpen your terminal, run: claude\nThen ask Claude to help you with one of these (pick any one):\n• "List all my S3 buckets"\n• "Show me my IAM users"\n• "Create a new S3 bucket called my-test-bucket-[yourname]"\n• "Show me my current AWS region and account ID"',
      required: true,
    },
    {
      id: 'q9a',
      type: 'text',
      label: 'What exact prompt did you type to Claude? (copy it here)',
      required: true,
    },
    {
      id: 'q9_screenshot',
      type: 'screenshot',
      label: 'Screenshot of Claude Code running the AWS task in your terminal',
      required: true,
    },
    {
      id: 'q10',
      type: 'text',
      label: 'What was the result? Did it work? If something went wrong, describe what happened.',
      required: true,
    },

    // ── Section 5: Reflection ─────────────────────────────────────────────────
    {
      id: 's5_header',
      type: 'section',
      label: '── SECTION 5: Reflection ──',
      required: false,
    },
    {
      id: 'q11',
      type: 'text',
      label: 'What surprised you most about Claude Code or MCP this week?',
      required: true,
    },
    {
      id: 'q12',
      type: 'text',
      label: 'How do you think tools like Claude Code could help you as you continue learning AWS?',
      required: true,
    },
    {
      id: 'q13',
      type: 'text',
      label: 'Week 2 Feeling Check — How confident do you feel after this week? (1–5) and why?',
      required: true,
    },

  ] satisfies Question[],
};

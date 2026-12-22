window.COURSE = {
  title: "Agentic Coding with Claude Code",
  // lessons: [id, title, reading minutes, optional hands-on minutes (otherwise estimated from the Try it steps)]
  modules: [
    { id: "m1", title: "Foundations", blurb: "What changes when an AI agent, not you, types most of the code, and what stays your job.", lessons: [
      ["m1-1", "What agentic engineering means", 8],
      ["m1-2", "Autocomplete, chat, agent: three ways to work with AI", 9],
      ["m1-3", "Why fundamentals matter more, not less", 8],
      ["m1-4", "How to take this course", 6]
    ]},
    { id: "m2", title: "Claude Code basics", blurb: "Install it, understand the agent loop, and drive a session with confidence.", lessons: [
      ["m2-1", "Install and sign in", 8],
      ["m2-2", "How Claude Code works: the loop and its tools", 10],
      ["m2-3", "Anatomy of a session", 9],
      ["m2-4", "Permission modes", 9],
      ["m2-5", "Slash commands you will use daily", 10],
      ["m2-6", "Models and effort levels", 8],
      ["m2-7", "Keyboard shortcuts and input tricks", 7],
      ["m2-8", "Your first real task, end to end", 12]
    ]},
    { id: "m3", title: "Context management", blurb: "The context window is the agent's working memory. Learn to fill it well and keep it clean.", lessons: [
      ["m3-1", "What the context window is", 8],
      ["m3-2", "Filling context well", 10],
      ["m3-3", "Controlling context: /context, /compact, /clear", 9],
      ["m3-4", "Good prompts and bad prompts", 11]
    ]},
    { id: "m4", title: "The core workflow", blurb: "Explore, plan, build, verify: the loop that turns an agent into a reliable teammate.", lessons: [
      ["m4-1", "Why workflow beats raw prompting", 7],
      ["m4-2", "The loop: explore, plan, build, verify", 10],
      ["m4-3", "Planning with plan mode", 10],
      ["m4-4", "Executing the plan", 9],
      ["m4-5", "Verifying the work", 10],
      ["m4-6", "Checkpoints, rewind and git safety nets", 8]
    ]},
    { id: "m5", title: "CLAUDE.md and memory", blurb: "Give Claude the project knowledge a new senior hire would need on day one.", lessons: [
      ["m5-1", "What CLAUDE.md is and where it lives", 9],
      ["m5-2", "Generating one with /init", 7],
      ["m5-3", "What belongs in it, and what does not", 10],
      ["m5-4", "Keeping memory accurate over time", 8]
    ]},
    { id: "m6", title: "Settings, permissions and safety", blurb: "Decide what Claude may do without asking, and make that decision once.", lessons: [
      ["m6-1", "The settings.json layers", 8],
      ["m6-2", "Permission rules that save you clicks", 10],
      ["m6-3", "Sandboxing and safe autonomy", 9],
      ["m6-4", "Secure code and your data", 11]
    ]},
    { id: "m7", title: "Subagents", blurb: "Hand side work to isolated helpers so the main session stays focused.", lessons: [
      ["m7-1", "What subagents are", 8],
      ["m7-2", "When to use a subagent, and when not to", 8],
      ["m7-3", "Creating a subagent", 10],
      ["m7-4", "Build a code-reviewer subagent", 12]
    ]},
    { id: "m8", title: "Skills", blurb: "Package know-how into folders Claude loads only when it needs them.", lessons: [
      ["m8-1", "What skills are", 8],
      ["m8-2", "Installing and running skills", 8],
      ["m8-3", "Anatomy of a great skill", 10],
      ["m8-4", "Skills worth having", 10],
      ["m8-5", "Writing your own skill", 12]
    ]},
    { id: "m9", title: "Hooks", blurb: "Turn rules you keep repeating into code that runs every single time.", lessons: [
      ["m9-1", "What hooks are", 7],
      ["m9-2", "Hook events and how hooks decide", 11],
      ["m9-3", "Hooks worth shipping", 11],
      ["m9-4", "Setting up hooks safely", 8]
    ]},
    { id: "m10", title: "MCP and plugins", blurb: "Connect Claude to browsers, databases and services, and bundle your setup for the team.", lessons: [
      ["m10-1", "What MCP is", 8],
      ["m10-2", "Choosing MCP servers", 9],
      ["m10-3", "Setting up Playwright MCP", 11],
      ["m10-4", "Plugins: bundling it all", 9]
    ]},
    { id: "m11", title: "Spec-driven development", blurb: "Agree on what to build in a written spec before an agent writes a line.", lessons: [
      ["m11-1", "Why specs, and how SDD works", 9],
      ["m11-2", "Installing OpenSpec", 8],
      ["m11-3", "Building a new feature from a spec", 13],
      ["m11-4", "Changing an existing feature", 10]
    ]},
    { id: "m12", title: "Automation and GitHub", blurb: "Run Claude without a human at the keyboard: scripts, CI and pull requests.", lessons: [
      ["m12-1", "Headless mode: claude -p", 9],
      ["m12-2", "The GitHub app and @claude", 10],
      ["m12-3", "Automated pull request review", 10]
    ]},
    { id: "m13", title: "Parallel development", blurb: "Run several agents at once without them tripping over each other.", lessons: [
      ["m13-1", "Why work in parallel", 7],
      ["m13-2", "Git worktrees", 10],
      ["m13-3", "Running parallel sessions", 11],
      ["m13-4", "Reviewing and merging parallel work", 9]
    ]},
    { id: "m14", title: "Capstone project", blurb: "Build a small but real app from an empty folder using everything in the course.", lessons: [
      ["m14-1", "The project brief", 8, 20],
      ["m14-2", "Setting up the repo and Claude", 12, 45],
      ["m14-3", "Writing the spec and data model", 12, 60],
      ["m14-4", "Building the core feature", 14, 120],
      ["m14-5", "Testing, review and the pull request", 12, 60],
      ["m14-6", "Shipping and your retrospective", 8, 30]
        ]},
    { id: "m15", title: "Real-world playbooks", blurb: "Step-by-step recipes for the work you actually do: bugs, tests, refactors, upgrades and docs.", lessons: [
      ["m15-1", "Onboarding to an unfamiliar codebase", 10],
      ["m15-2", "Fixing a bug from an issue report", 11],
      ["m15-3", "Adding tests to untested code", 11],
      ["m15-4", "Refactoring safely at scale", 11],
      ["m15-5", "Upgrading dependencies and frameworks", 10],
      ["m15-6", "Docs, PR descriptions and changelogs", 8]
    ]},
    { id: "m16", title: "Claude Code at work", blurb: "Run it in your IDE and team, keep costs predictable, fix problems, and build your own agents.", lessons: [
      ["m16-1", "Where Claude Code runs: terminal, IDE, desktop and web", 9],
      ["m16-2", "Managing cost and usage", 9],
      ["m16-3", "Rolling out Claude Code to a team", 11],
      ["m16-4", "Troubleshooting and staying current", 9],
      ["m16-5", "Building your own agents with the Agent SDK", 10]
    ]}
  ]
};

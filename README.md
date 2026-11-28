# Skills

Claude Code skills for goal tracking with leading and lagging indicators.

- **Leading indicators**: the daily or weekly actions that drive a goal.
- **Lagging indicators**: the results that show whether those actions are working.

## Layout

```
skills/
  <skill-name>/
    SKILL.md    # name + description (frontmatter) and instructions
```

## Using these skills in Claude Code

Copy or symlink a skill folder into `~/.claude/skills/` (personal) or
`<project>/.claude/skills/` (per project). Claude reads each skill's
`description` and loads it when a task matches.

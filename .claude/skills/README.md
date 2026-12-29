# Installed Claude Code skills

Installed 2026-12-29 at Rahul's request, from the five repos in the
@kiru.tech reel. Copies are vendored (not symlinks, not submodules) so a
Claude Code session that clones this repo gets the exact versions below.
Update by re-copying from upstream; do not edit these files in place.

| Skill(s) | Upstream | Vendored commit | Licence |
| --- | --- | --- | --- |
| `hallmark` | github.com/Nutlope/hallmark | `04977e1` (2026-11-11) | MIT |
| `security-audit` | github.com/cloudflare/security-audit-skill | `ff8913c` (2026-12-17) | see upstream |
| `impeccable` | github.com/pbakaus/impeccable | `98b3a9d` (2026-12-29) | Apache-2.0 |
| `ponytail`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help`, `ponytail-review`, `ponytail-task-to-pr` | github.com/DietrichGebert/ponytail | `c018488` (2026-12-14) | MIT |
| `ask-matt`, `code-review`, `codebase-design`, `diagnosing-bugs`, `domain-modeling`, `grill-me`, `grill-with-docs`, `grilling`, `handoff`, `implement`, `implement-spec`, `improve-codebase-architecture`, `pr`, `prototype`, `research`, `retro`, `setup-matt-pocock-skills`, `tdd`, `teach`, `to-questionnaire`, `to-spec`, `to-tickets`, `triage`, `wait-what`, `wayfinder`, `wizard`, `writing-for-agents` | github.com/mattpocock/skills | `558baad` (2026-12-28) | MIT |

Notes:

- Ponytail and Matt Pocock also ship as auto-updating Claude Code plugins
  (`/plugin marketplace add DietrichGebert/ponytail`, then
  `/plugin install ponytail@ponytail`;
  `claude plugin install mattpocock-skills@claude-plugins-official`).
  Install one form per machine, not both, or every skill appears twice.
  The vendored copies here are the project form; Ponytail's lifecycle hooks
  only run in the plugin form.
- Matt Pocock's `deprecated`, `in-progress` and `misc` skills were not
  vendored. Engineering + productivity only.
- Hallmark's browser checks need `puppeteer-core` + Chrome; its static
  checks (`node .claude/skills/hallmark/scripts/sloplint.mjs <path>`) run
  without them.

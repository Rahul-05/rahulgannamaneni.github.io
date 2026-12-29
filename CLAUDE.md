# Portfolio — rahulraog.com

React 19 + Vite 8 + GSAP. Sections: Hero / Work / Interaction & Animation /
About / Testimonials / Contact. The page never scrolls natively: sections
are stacked panels and wheel/touch goes to the active section first
(`src/App.jsx`). Design reference is follow.art — giant variable-font
wordmarks, comic character preloader, dark palette. This design is
established; improve it, do not redesign it into a template.

## Skills installed for this repo (`.claude/skills/`)

Use them; do not just have them installed.

- Design work, new UI, or "does this look AI-made": `hallmark`
  (`/hallmark audit <path>` reports only) and `impeccable`
  (pre-ship UI review; detector: `./.claude/skills/impeccable/scripts/impeccable detect src/`
  — the vendored copy, never unpinned `npx impeccable`).
- Security review of a change or the whole site: `security-audit`.
  Verify every finding a second time before reporting it.
- Writing or trimming code: `ponytail` (least code that works),
  `ponytail-review` for a diff, `ponytail-audit` for the whole repo.
- Engineering process: Matt Pocock's skills — `code-review` before
  committing, `diagnosing-bugs` for anything broken,
  `improve-codebase-architecture` for structural work, `tdd` when adding
  behaviour that can be tested, `grill-with-docs` before large changes.

Provenance and update notes: `.claude/skills/README.md`.

## Rules

- Copy must match the master resume (Nov 4, 2026 PDF, hosted at
  `/resume.pdf`). Never invent outcomes, metrics, or employers.
- 7 projects, 15 lab demos. Testimonials order is fixed in `src/data.js`.
- Verify before pushing: `npm run build`, `./scripts/build-site.sh`,
  preview and check the changed routes return 200.
- Deploy: merge to `source`, push, build, rsync `dist/` into the `master`
  checkout, commit, push, then verify https://rahulraog.com serves the new
  bundle hash. Pushing `source` alone does not deploy.
- `.claude/skills/` is vendored third-party code. Never edit it in place;
  re-copy from upstream to update.

## Audit waivers (2026-12-29, all five skills run)

Accepted on the record, do not "fix" without Rahul's say-so:

- Hallmark spacing scale (24b) and tracked-caps labels (67): the layout is
  tuned by eye in vh/clamp and tracked caps are the label voice. Tokenised
  colours (48) were fixed; re-spacing wholesale was not worth the risk.
- Hallmark container cap (44d): wordmarks and grounds stay full-bleed at
  1920px; grids were not capped.
- Impeccable bounce-easing / gradient-text / grid-background detector hits:
  overshoot is the motion signature; the other two are inside lab demos
  simulating product UI.
- Cloudflare F5 (mise iframe sandbox): mise is Rahul's own code; sandboxing
  risks breaking the live demo for blast-radius only. Revisit if mise ever
  loads third-party code.
- Ponytail "coming soon" tile (~90 lines, currently unused): kept, PACT AI
  may land as a soon tile.
- Architecture refactors done Dec 29, 2026 as their own change:
  `src/usePanSection.js` (Projects/Lab pan+dwell, Lab's ResizeObserver
  and moveTo routing now cover both) and `src/fitWidth.js`
  (Wordmark/FitText/Hero headline fitting, 98.5% rule in one place).
- Cloudflare F1 (101 raw CPP screenshots, ~167MB, in the public source
  branch): Rahul decided Dec 29, 2026 to keep them as they are. Do not
  re-flag or delete without his say-so.

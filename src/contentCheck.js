// Dev-only content joins check (Matt Pocock: one small seam that catches
// a whole class of silent typos). Correctness here depends on string keys
// agreeing across files — project.sections <-> CASE_CONTENT, lab id <->
// DEMOS, role icon <-> TechIcon labels, image path <-> IMAGE_SIZES — and
// every mismatch used to fail silently: a missing icon, placeholder copy,
// layout shift. The mise "Product Strategy" chip shipped iconless exactly
// this way. Imported dynamically from main.jsx under import.meta.env.DEV,
// so production never pays for it.
import { PROJECTS, LAB_ITEMS } from './data.js';
import { CASE_CONTENT } from './caseContent.js';
import { DEMOS } from './components/lab/index.js';
import { TECH_GLYPHS, TECH_LABEL } from './components/TechIcon.jsx';
import { IMAGE_SIZES } from './imageSizes.js';

export function checkContent() {
  const problems = [];
  for (const p of PROJECTS) {
    if (!CASE_CONTENT[p.sections])
      problems.push(`project ${p.n} (${p.slug}): sections key "${p.sections}" has no CASE_CONTENT entry`);
    for (const r of p.roles || [])
      if (!TECH_GLYPHS.includes(r.icon))
        problems.push(`project ${p.n} (${p.slug}): role icon "${r.icon}" has no TechIcon glyph`);
    for (const t of p.stack || [])
      if (!TECH_LABEL[t] || !TECH_GLYPHS.includes(t))
        problems.push(`project ${p.n} (${p.slug}): stack "${t}" missing TechIcon glyph or label`);
    for (const art of [p.card, p.cover])
      if (art && !IMAGE_SIZES[art])
        problems.push(`project ${p.n} (${p.slug}): image ${art} missing from IMAGE_SIZES (layout shift)`);
  }
  for (const item of LAB_ITEMS)
    if (!DEMOS[item.id])
      problems.push(`lab item "${item.id}" has no DEMOS component`);
  for (const id of Object.keys(DEMOS))
    if (!LAB_ITEMS.some((i) => i.id === id))
      problems.push(`DEMOS["${id}"] has no LAB_ITEMS entry (dead demo chunk)`);
  if (problems.length) {
    console.error(
      `[contentCheck] ${problems.length} content join problem(s):\n- ${problems.join('\n- ')}`,
    );
  }
  return problems;
}

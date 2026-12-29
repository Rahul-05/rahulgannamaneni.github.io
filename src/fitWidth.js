import gsap from 'gsap';

// Fit one line of display type to its container by driving the variable
// font's own `wdth` axis (Anybody runs 50–150) instead of stretching with
// scaleX, so letterforms are redrawn at the right width, not distorted.
// Whatever sub-1% is left over goes to scaleX. This was triplicated in
// Wordmark, FitText and Hero — the Nov 28 clipped-headline fix had to be
// applied in all three places, which is how this module earned its keep.
const AXIS_MIN = 50;
const AXIS_MAX = 150;

export function fitVariableWidth(el, avail, { weight = 900, origin = 'left bottom', scaleY } = {}) {
  if (!el || !avail) return;
  // Fit to 98.5% of the box, not 100%: glyph ink overhangs its measured
  // advance at 900 weight, and a line fitted to exactly 100% had its
  // first and last letters clipped by the section edge (Hero R/O,
  // TESTIMONIALS final S). The 1.5% is the breathing room.
  const target = avail * 0.985;
  gsap.set(el, scaleY === undefined ? { scaleX: 1 } : { scaleX: 1, scaleY });

  const widthAt = (wdth) => {
    el.style.fontVariationSettings = `"wdth" ${wdth}, "wght" ${weight}`;
    return el.getBoundingClientRect().width;
  };

  // widest setting still narrower than the target, by binary search
  let lo = AXIS_MIN;
  let hi = AXIS_MAX;
  if (widthAt(AXIS_MAX) <= target) lo = AXIS_MAX;
  else if (widthAt(AXIS_MIN) >= target) lo = AXIS_MIN;
  else {
    for (let i = 0; i < 14; i += 1) {
      const mid = (lo + hi) / 2;
      if (widthAt(mid) <= target) lo = mid;
      else hi = mid;
    }
  }

  const natural = widthAt(lo);
  gsap.set(el, {
    scaleX: natural > 0 ? target / natural : 1,
    ...(scaleY === undefined ? {} : { scaleY }),
    transformOrigin: origin,
  });
}

// Re-fit when the real font lands and when the box changes. fonts.ready
// can resolve before the variable face is actually in, and a fit taken
// against the fallback face is too narrow — the real face then overflows
// and clips the edge letters. So: fonts.ready, resize, load, and once
// more 600ms after mount. Returns the cleanup.
export function onRefit(fn) {
  document.fonts?.ready.then(fn);
  window.addEventListener('resize', fn);
  window.addEventListener('load', fn);
  const timer = setTimeout(fn, 600);
  return () => {
    window.removeEventListener('resize', fn);
    window.removeEventListener('load', fn);
    clearTimeout(timer);
  };
}

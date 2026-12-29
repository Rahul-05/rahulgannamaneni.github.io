// One gate for the OS reduced-motion setting, shared by every animated
// system on the page. Before this, App and Preloader checked it and the
// hero ring, wordmark wave and section entrances did not — so reduced
// motion was only half honoured (Impeccable P1-2).
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

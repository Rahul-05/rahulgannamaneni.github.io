import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const DWELL_MS = 700; // beat at each end before the section hands over
const PAN_SPEED = 1.15; // wheel delta -> track travel

// Pan/dwell behaviour for a section whose grid is taller than its
// viewport: wheel/touch input slides the track until it runs out of
// travel, holds a beat at each end so the first/last row is readable,
// then passes to the virtual-scroll engine. Projects and Lab each
// implemented this and had already diverged — Lab gained the moveTo
// routing and ResizeObserver below, Projects never did, so its pan
// limit could go stale after fonts/covers settled. One module now.
//
// Interface (what App's section handle needs, plus Lab's filter reset):
//   atEnd()    -> scroll cue visibility
//   onDelta(dy)-> 'consumed' | 'pass'
//   enter(dir) -> reset to top (or bottom when arriving from below)
//   reset()    -> back to top after content swaps (Lab filters)
export function usePanSection(trackRef) {
  const pos = useRef({ y: 0, max: 0, hitAt: 0 });
  const slideTo = useRef(null);

  // Every move goes through slideTo. gsap.set on a target that already
  // has a quickTo tween running does not stop that tween, so a hard set
  // during a pan was being overwritten on the next tick — which is how
  // switching Lab filters used to leave the track parked at the old
  // grid's offset, with the new one panned entirely above the viewport.
  const moveTo = (y) => {
    pos.current.y = gsap.utils.clamp(-pos.current.max, 0, y);
    slideTo.current?.(pos.current.y);
  };

  const measure = () => {
    const track = trackRef.current;
    const view = track?.parentElement;
    if (!track || !view) return;
    pos.current.max = Math.max(0, track.scrollHeight - view.clientHeight);
    moveTo(pos.current.y);
  };

  useGSAP(() => {
    slideTo.current = gsap.quickTo(trackRef.current, 'y', {
      duration: 0.5,
      ease: 'power3',
    });
    measure();
    window.addEventListener('resize', measure);
    // Cards size themselves after mount (live Lab pieces, lazy covers,
    // font swap), so track height is not final at commit. Watching it
    // keeps the pan limit honest instead of stranding the last row.
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    return () => {
      window.removeEventListener('resize', measure);
      ro.disconnect();
    };
  });

  // Stable identity: every method closes over refs only, so callers can
  // safely list the returned object in effect dependencies.
  return useMemo(
    () => ({
      // the scroll cue only appears once there is nothing left to pan
      atEnd: () => pos.current.y <= -pos.current.max + 1,

      onDelta(dy) {
        const s = pos.current;
        const atEnd = (dy > 0 && s.y <= -s.max + 1) || (dy < 0 && s.y >= -1);
        if (atEnd) {
          // Hold briefly on first arriving at an end, so the last (or
          // first) row is actually readable before the page moves on. A
          // second deliberate scroll after the beat hands over.
          if (!s.hitAt) {
            s.hitAt = performance.now();
            return 'consumed';
          }
          if (performance.now() - s.hitAt < DWELL_MS) return 'consumed';
          return 'pass';
        }
        s.hitAt = 0;
        moveTo(s.y - dy * PAN_SPEED);
        return 'consumed';
      },

      enter(dir) {
        measure();
        pos.current.hitAt = 0;
        // arriving from below starts at the bottom of the stack
        pos.current.y = dir < 0 ? -pos.current.max : 0;
        // kill + recreate quickTo before the hard set, or a pan tween
        // still in flight overwrites the reset on its next tick
        gsap.killTweensOf(trackRef.current);
        slideTo.current = gsap.quickTo(trackRef.current, 'y', {
          duration: 0.5,
          ease: 'power3',
        });
        gsap.set(trackRef.current, { y: pos.current.y });
      },

      reset() {
        pos.current.hitAt = 0;
        measure();
        moveTo(0);
      },
    }),
    // moveTo/measure close over refs only; identity must not change
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
}

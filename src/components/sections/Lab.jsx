import { forwardRef, Suspense, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { EMAIL, LAB_FILTERS, LAB_ITEMS } from '../../data.js';
import Wordmark from '../Wordmark.jsx';
import { DEMOS } from '../lab/index.js';
import LabModal from '../lab/LabModal.jsx';
import './lab.css';
import { usePanSection } from '../../usePanSection.js';

// Interaction & Animation: a filterable grid of live pieces. Each card runs
// the real component as its hero, so the grid is the thing itself rather than
// a picture of it; View opens the same piece at full size with the writing.
// Every piece lives in its own file under components/lab/.
const Lab = forwardRef(function Lab(_, ref) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const pan = usePanSection(trackRef);
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null); // item shown in the popup

  const shown = useMemo(
    () => (filter === 'all' ? LAB_ITEMS : LAB_ITEMS.filter((i) => i.kinds.includes(filter))),
    [filter],
  );

  // The reset has to happen after React has swapped the grid in, otherwise it
  // measures the outgoing set. useLayoutEffect runs after the commit and
  // before paint, so the pan limit is right on the first frame.
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    pan.reset();
    gsap.fromTo(
      rootRef.current.querySelectorAll('.lab-card'),
      { y: 26, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.04, ease: 'power3.out' },
    );
  }, [filter, pan]);

  useImperativeHandle(ref, () => ({
    el: () => rootRef.current,
    atEnd: pan.atEnd,

    onDelta(dy) {
      // the popup scrolls itself, so the section stops taking input
      if (open) return 'consumed';
      return pan.onDelta(dy);
    },

    onEnter(dir) {
      pan.enter(dir);

      const q = gsap.utils.selector(rootRef);
      gsap.fromTo(
        q('.lab-word'),
        { y: 56, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power4.out', delay: 0.35 },
      );
      gsap.fromTo(
        q('.lab-filter'),
        { y: 18, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.5,
          stagger: 0.04,
          ease: 'power3.out',
          delay: 0.5,
        },
      );
      gsap.fromTo(
        q('.lab-card'),
        { y: 34, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.6,
          stagger: 0.05,
          ease: 'power3.out',
          delay: 0.55,
        },
      );
    },
  }));

  return (
    <section className="section lab" ref={rootRef}>
      <div className="lab-headline">
        <Wordmark as="h2" text="INTERACTION" className="lab-word" vary={false} />
        <span className="lab-script">&amp; animation</span>
      </div>

      <div className="lab-filters" aria-label="Filter experiments">
        {LAB_FILTERS.map((f) => {
          const count =
            f.id === 'all'
              ? LAB_ITEMS.length
              : LAB_ITEMS.filter((i) => i.kinds.includes(f.id)).length;
          return (
            <button
              key={f.id}
              aria-pressed={filter === f.id}
              className={`lab-filter ${filter === f.id ? 'is-on' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
              <span className="lab-filter-n">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="lab-viewport">
        <div className="lab-track" ref={trackRef}>
          <div className="lab-grid">
            {shown.map((item) => {
              const Demo = DEMOS[item.id];
              return (
                <article className="lab-card" key={item.id}>
                  {/* Every card is the same size now, so the piece is a preview
                    of itself and the popup is where you use one. The stage
                    is deliberately NOT data-native-input: on a phone a touch
                    here has to scroll the grid. Drag-driven pieces get their
                    gestures in the popup, which does carry the flag. */}
                  <div className="lab-stage">
                    {Demo ? (
                      <Suspense fallback={null}>
                        <Demo />
                      </Suspense>
                    ) : null}

                    {/* On a phone the mock fills the card, so there is
                        nowhere left to start a scroll from. Rather than fight
                        the page for the gesture, a touch anywhere on the
                        stage opens the popup -- which is where the piece is
                        properly operable at that width anyway. Display:none
                        on pointer devices, so it costs the desktop nothing. */}
                    <button
                      className="lab-stage-tap"
                      onClick={() => setOpen(item)}
                      aria-label={`Open ${item.title}`}
                    />
                  </div>

                  <div className="lab-card-body">
                    <h3 className="lab-card-title">{item.title}</h3>
                    <p className="lab-card-note">{item.note}</p>
                    {/* Capped at two rows' worth. The card is an index entry
                        and every card has to be the same height; the full set
                        is in the popup. Kinds lead so the filter a visitor
                        just clicked is always the chip they can see. */}
                    <div className="lab-chips">
                      <div className="lab-chip-set">
                        {item.kinds.slice(0, 2).map((k) => (
                          <span className="lab-chip" key={k}>
                            {LAB_FILTERS.find((f) => f.id === k)?.label || k}
                          </span>
                        ))}
                        {item.tools.slice(0, 1).map((t) => (
                          <span className="lab-chip lab-chip--tool" key={t}>
                            {t}
                          </span>
                        ))}
                        {/* three chips and an overflow count: enough to fit on
                            one line beside the action at every card width, so
                            the button never drops to a second row */}
                        {item.kinds.length + item.tools.length > 3 && (
                          <span className="lab-chip lab-chip--more">
                            +{item.kinds.length + item.tools.length - 3}
                          </span>
                        )}
                      </div>

                      {/* on the chip row, not over the piece -- the stage is
                          running a live interface and a button parked in its
                          corner was covering part of it */}
                      <button
                        className="lab-view"
                        onClick={() => setOpen(item)}
                        aria-label={`Open ${item.title}`}
                      >
                        View
                        <svg viewBox="0 0 14 14" aria-hidden="true">
                          <path d="M4 10 10 4M4.6 4H10v5.4" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
            {/* 15 demos in a 4-column grid left the last row with an empty
                orange slot. This tile fills it — a real action (email me
                an interaction to build), not a fake demo. */}
            <article className="lab-card lab-card--cta">
              <div className="lab-stage lab-stage--cta" aria-hidden="true">
                <span className="lab-cta-mark">→</span>
              </div>
              <div className="lab-card-body">
                <h3 className="lab-card-title">An interaction you want to see?</h3>
                <p className="lab-card-note">
                  The best lab pieces start as a real itch. Tell me one.
                </p>
                <div className="lab-chips">
                  <div className="lab-chip-set">
                    <span className="lab-chip">Your brief</span>
                  </div>
                  <a className="lab-view" href={`mailto:${EMAIL}?subject=Lab%20idea`}>
                    Tell me
                    <svg viewBox="0 0 14 14" aria-hidden="true">
                      <path d="M4 10 10 4M4.6 4H10v5.4" />
                    </svg>
                  </a>
                </div>
              </div>
            </article>
          </div>
          <div className="lab-tail" aria-hidden="true" />
        </div>
      </div>

      <LabModal item={open} onClose={() => setOpen(null)} />
    </section>
  );
});

export default Lab;

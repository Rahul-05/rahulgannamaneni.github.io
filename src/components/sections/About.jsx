import { forwardRef, useImperativeHandle, useRef } from 'react';
import gsap from 'gsap';
import { ABOUT, RESUME_URL } from '../../data.js';
import Wordmark from '../Wordmark.jsx';
import TechIcon from '../TechIcon.jsx';
import { Sparkle } from '../Scribbles.jsx';
import './about.css';

// About, the headline runs full width in two justified lines, with the
// written intro and the capability list sharing the space beneath it.
const About = forwardRef(function About(_, ref) {
  const rootRef = useRef(null);
  const hitAt = useRef(0);

  useImperativeHandle(ref, () => ({
    el: () => rootRef.current,
    // On phones this section is taller than the screen and scrolls
    // natively (about.css overflow-y:auto) — but the virtual-scroll
    // Observer preventDefaults every swipe, so without this the bottom
    // was unreachable (Impeccable P1-1). Consume deltas to scroll this
    // element while it has travel; pass at the ends after a beat.
    // On desktop it fits one screen, max is 0, and this always passes.
    onDelta(dy) {
      const el = rootRef.current;
      if (!el) return 'pass';
      const max = el.scrollHeight - el.clientHeight;
      if (max <= 1) return 'pass';
      const atStart = el.scrollTop <= 1;
      const atEnd = el.scrollTop >= max - 1;
      if ((dy > 0 && atEnd) || (dy < 0 && atStart)) {
        if (!hitAt.current) {
          hitAt.current = performance.now();
          return 'consumed';
        }
        if (performance.now() - hitAt.current < 700) return 'consumed';
        return 'pass';
      }
      hitAt.current = 0;
      el.scrollTop += dy;
      return 'consumed';
    },
    atEnd() {
      const el = rootRef.current;
      if (!el) return true;
      const max = el.scrollHeight - el.clientHeight;
      return max <= 1 || el.scrollTop >= max - 1;
    },
    onEnter(dir) {
      const el = rootRef.current;
      if (el) el.scrollTop = dir < 0 ? el.scrollHeight : 0;
      hitAt.current = 0;
      const q = gsap.utils.selector(rootRef);
      gsap.fromTo(
        q('.about-word'),
        { y: 70, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.95, stagger: 0.1, ease: 'power4.out', delay: 0.3 },
      );
      gsap.fromTo(
        q('.about-sparkle'),
        { scale: 0, rotation: -90 },
        { scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.7)', delay: 0.85 },
      );
      gsap.fromTo(
        q('.about-lead, .about-body, .about-resume, .about-stat'),
        { y: 34, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out', delay: 0.6 },
      );
      gsap.fromTo(
        q('.about-cap'),
        { y: 30, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out', delay: 0.75 },
      );
    },
  }));

  return (
    <section className="section about" ref={rootRef}>
      <div className="about-headline">
        {/* one heading, two fitted lines */}
        <h2 className="about-h" aria-label="Design, build and ship">
          <Wordmark as="span" text="DESIGN, BUILD" className="about-word" vary={false} />
          <Wordmark as="span" text="AND SHIP" className="about-word" vary={false} />
        </h2>
        <Sparkle className="about-sparkle" color="#0ae448" />
      </div>

      <div className="about-grid">
        <div className="about-intro">
          <p className="about-lead">{ABOUT.lead}</p>
          <p className="about-body">{ABOUT.body}</p>

          <a className="about-resume" href={RESUME_URL} target="_blank" rel="noreferrer">
            <TechIcon name="resume" />
            Open my resume
            <span className="about-resume-arrow">↗</span>
          </a>

          <dl className="about-stats">
            {ABOUT.stats.map((s) => (
              <div className="about-stat" key={s.k}>
                <dt>{s.k}</dt>
                <dd>{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ul className="about-caps">
          {ABOUT.capabilities.map((c) => (
            <li className="about-cap" key={c.n}>
              <span className="about-cap-n">{c.n}</span>
              <span className="about-cap-title">{c.title}</span>
              <span className="about-cap-note">{c.note}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
});

export default About;

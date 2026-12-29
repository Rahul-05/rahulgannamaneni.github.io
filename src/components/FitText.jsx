import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { fitVariableWidth, onRefit } from '../fitWidth.js';

// Justifies one line of display type to span its container exactly, by
// driving the variable font's width axis (see fitWidth.js for why, and
// for the 98.5% rule). This component is the thin adapter for callers
// that hand it arbitrary children; Wordmark and Hero fit their own
// letter spans through the same module.
export default function FitText({
  children,
  className = '',
  scaleY = 1,
  weight = 900,
  as: Tag = 'div',
}) {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      const fit = () => {
        const root = rootRef.current;
        const inner = root?.querySelector('.fit-inner');
        if (inner) {
          fitVariableWidth(inner, root.clientWidth, { weight, scaleY, origin: 'left top' });
        }
      };
      fit();
      return onRefit(fit);
    },
    // NOTE: `children` is deliberately not a dependency, when it is an
    // array of spans the dep list changes length between renders, which
    // React rejects. Re-fitting is covered by onRefit's listeners.
    { scope: rootRef },
  );

  return (
    <Tag className={`fit ${className}`} ref={rootRef}>
      <span className="fit-inner">{children}</span>
    </Tag>
  );
}

// A one-line hint on how to get around. It fades after 7 seconds or at the
// first touch, click or key press.
import { useEffect, useState } from 'react';

export const touchScreen = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

export function Hint() {
  const [shown, setShown] = useState(true);
  useEffect(() => {
    const hide = () => setShown(false);
    const t = setTimeout(hide, 7000);
    addEventListener('pointerdown', hide, { once: true });
    addEventListener('keydown', hide, { once: true });
    return () => {
      clearTimeout(t);
      removeEventListener('pointerdown', hide);
      removeEventListener('keydown', hide);
    };
  }, []);

  return (
    <p className={`hint${shown ? '' : ' hide'}`} aria-hidden={!shown}>
      {touchScreen ? 'Tap the floor to walk · tap furniture to move it' : 'Click the floor to walk · click furniture to move it · drag to look around'}
    </p>
  );
}

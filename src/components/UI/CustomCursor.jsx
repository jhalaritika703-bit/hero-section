import { useEffect, useRef } from 'react';

/**
 * CustomCursor
 * ------------
 * A minimal gold ring that trails the real pointer with a light amount of
 * damping (via requestAnimationFrame lerp, not CSS transitions on
 * position — CSS transitions on fast-moving transforms tend to look
 * laggy/janky rather than smooth). Scales up over anything interactive
 * by listening for mouseover on elements matching a small selector list.
 *
 * Progressive enhancement: only activates on fine-pointer (mouse/trackpad)
 * devices, and only flips on the `has-custom-cursor` body class (which
 * hides the native cursor) once it has actually started running — so a
 * script error never leaves someone stuck without any visible cursor.
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const pos = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });
  const raf = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return undefined;

    document.body.classList.add('has-custom-cursor');

    function handleMove(e) {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
    }

    function handleOver(e) {
      if (e.target.closest?.('a, button, .nav-links span, [data-cursor-hover]')) {
        dotRef.current?.classList.add('is-hovering');
      }
    }
    function handleOut(e) {
      if (e.target.closest?.('a, button, .nav-links span, [data-cursor-hover]')) {
        dotRef.current?.classList.remove('is-hovering');
      }
    }

    function tick() {
      // Lightweight lerp toward the real pointer — gives the ring a
      // faint, weighted trailing quality rather than snapping 1:1.
      pos.current.x += (target.current.x - pos.current.x) * 0.22;
      pos.current.y += (target.current.y - pos.current.y) * 0.22;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`;
      }
      raf.current = requestAnimationFrame(tick);
    }

    window.addEventListener('pointermove', handleMove);
    document.addEventListener('mouseover', handleOver);
    document.addEventListener('mouseout', handleOut);
    raf.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseover', handleOver);
      document.removeEventListener('mouseout', handleOut);
      cancelAnimationFrame(raf.current);
      document.body.classList.remove('has-custom-cursor');
    };
  }, []);

  return <div ref={dotRef} className="custom-cursor" aria-hidden />;
}

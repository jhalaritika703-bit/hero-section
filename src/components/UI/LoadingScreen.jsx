import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * LoadingScreen
 * -------------
 * Minimal, elegant preloader. Since our scene has no heavy external
 * assets (textures are procedural), this is a short artificial delay to
 * let the WebGL context and fonts settle before revealing the scene —
 * avoids a jarring pop-in of the first frame.
 *
 * The mark tracks in from a wider letter-spacing on entrance (a common
 * luxury-editorial typographic move) and a faint numeric counter gives
 * the wait a sense of purpose without resorting to a generic spinner.
 */
export default function LoadingScreen({ onComplete }) {
  const [visible, setVisible] = useState(true);
  const [fill, setFill] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1400;
    let raf;
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      setFill(t);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setVisible(false), 250);
      }
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          className="loading-screen"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.span
            className="loading-mark"
            initial={{ letterSpacing: '0.9em', opacity: 0 }}
            animate={{ letterSpacing: '0.4em', opacity: 1 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            ATELIER
          </motion.span>
          <div className="loading-bar">
            <div
              className="loading-bar-fill"
              style={{ transform: `scaleX(${fill})` }}
            />
          </div>
          <span className="loading-percent">{String(Math.round(fill * 100)).padStart(2, '0')}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

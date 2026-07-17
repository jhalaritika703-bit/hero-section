import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { useScrollStore } from '../../lib/scrollStore';

const CHAPTERS = ['Entrance', 'The Monolith', 'Floating Wall', 'Feature Room'];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.3 + i * 0.15, duration: 1.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

/**
 * HeroOverlay
 * -----------
 * The DOM layer sitting above the WebGL canvas: brand mark, nav, hero
 * copy and a chapter index that highlights based on scroll progress.
 * All copy fades gently on entrance via Framer Motion and then fades out
 * as the user scrolls past the first viewport, so it never competes
 * visually with the 3D scene during the deeper "walkthrough" chapters.
 */
export default function HeroOverlay() {
  const progress = useScrollStore((s) => s.progress);
  const activeChapter = useScrollStore((s) => s.activeChapter);
  const setActiveChapter = useScrollStore((s) => s.setActiveChapter);

  useEffect(() => {
    const idx = Math.min(
      CHAPTERS.length - 1,
      Math.floor(progress * CHAPTERS.length)
    );
    if (idx !== activeChapter) setActiveChapter(idx);
  }, [progress, activeChapter, setActiveChapter]);

  // Fade the introductory copy out over the first 25% of scroll so the
  // gallery itself becomes the focus once the journey begins.
  const introOpacity = Math.max(0, 1 - progress / 0.22);

  return (
    <div className="hero-overlay">
      <div className="top-bar">
        <motion.span
          className="brand-mark"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
        >
          Atelier
        </motion.span>
        <motion.nav
          className="nav-links"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={1}
        >
          <span>Collections</span>
          <span>Artists</span>
          <span>Private Viewing</span>
          <span>Contact</span>
        </motion.nav>
      </div>

      <div className="hero-copy" style={{ opacity: introOpacity }}>
        <motion.span
          className="hero-eyebrow"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={2}
        >
          A Gallery Without Walls
        </motion.span>
        <motion.h1
          className="hero-title"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={3}
        >
          Where every piece <em>finds its light</em>.
        </motion.h1>
        <motion.p
          className="hero-subtitle"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={4}
        >
          Step into a curated collection of contemporary works, presented in
          an intimate space designed around each piece. Scroll to walk
          through the exhibition.
        </motion.p>

        <motion.button
          className="enter-cta"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          custom={5}
          onClick={() => {
            window.scrollTo({ top: window.innerHeight * 0.9, behavior: 'smooth' });
          }}
        >
          Enter the gallery
          <span className="enter-cta-arrow">&rarr;</span>
        </motion.button>
      </div>

      <motion.div
        className="scroll-cue"
        initial={{ opacity: 0 }}
        animate={{ opacity: progress < 0.05 ? 1 : 0 }}
        transition={{ duration: 0.6 }}
      >
        <span>Scroll to enter</span>
        <div className="line" />
      </motion.div>

      <div className="scroll-rail">
        <div
          className="scroll-rail-fill"
          style={{ height: `${progress * 100}%` }}
        />
      </div>

      <div className="chapter-index">
        {CHAPTERS.map((chapter, i) => (
          <span key={chapter} className={`chapter ${i === activeChapter ? 'active' : ''}`}>
            {String(i + 1).padStart(2, '0')} — {chapter}
          </span>
        ))}
      </div>
    </div>
  );
}

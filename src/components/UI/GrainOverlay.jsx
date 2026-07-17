/**
 * GrainOverlay
 * ------------
 * A very fine animated noise texture layered above the entire experience.
 * Pure CSS/SVG (see .grain-overlay in global.css) — no canvas, no runtime
 * cost. This one small touch is what separates "3D scene in a browser"
 * from "cinematic film transfer" and is a staple of premium editorial
 * sites for exactly that reason.
 */
export default function GrainOverlay() {
  return <div className="grain-overlay" aria-hidden />;
}

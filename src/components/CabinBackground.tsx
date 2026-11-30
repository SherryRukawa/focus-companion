// The living cabin: the illustration as a full-screen background, with
// slow, layered atmosphere on top of it. This layer is purely visual
// (aria-hidden, pointer-events none) and separate from the interactive
// app layer, so it can be tuned or optimized on its own.
//
// Positions are percentages of the viewport, matched to the
// 1600x960 illustration: moon upper right of the window, candle lower
// left, lantern lower right, fireflies in the forest below the window.
// The image is shown with object-fit cover, so on very wide or tall
// screens the edges crop a little; the glows are soft radial gradients,
// so a small shift never looks wrong.

const STARS: { left: number; top: number; size: number; delay: number; dur: number }[] = [
  { left: 31, top: 4, size: 2, delay: 0, dur: 3.4 },
  { left: 35, top: 9, size: 1.5, delay: 1.2, dur: 4.1 },
  { left: 39, top: 3, size: 2.5, delay: 0.6, dur: 2.8 },
  { left: 43, top: 12, size: 1.5, delay: 2.1, dur: 3.9 },
  { left: 47, top: 6, size: 2, delay: 0.4, dur: 3.2 },
  { left: 51, top: 15, size: 1.5, delay: 1.7, dur: 4.4 },
  { left: 55, top: 5, size: 2.5, delay: 0.9, dur: 3.0 },
  { left: 59, top: 10, size: 1.5, delay: 2.6, dur: 3.7 },
  { left: 63, top: 17, size: 2, delay: 0.2, dur: 4.0 },
  { left: 68, top: 4, size: 1.5, delay: 1.5, dur: 3.5 },
  { left: 71, top: 12, size: 2, delay: 2.9, dur: 3.1 },
  { left: 33, top: 20, size: 1.5, delay: 0.8, dur: 4.2 },
  { left: 41, top: 24, size: 2, delay: 2.2, dur: 3.3 },
  { left: 49, top: 21, size: 1.5, delay: 1.1, dur: 3.8 },
  { left: 57, top: 26, size: 2, delay: 0.5, dur: 3.6 },
  { left: 66, top: 22, size: 1.5, delay: 1.9, dur: 4.3 },
  { left: 37, top: 16, size: 1.5, delay: 2.4, dur: 3.4 },
  { left: 53, top: 8, size: 2, delay: 0.1, dur: 3.9 },
];

const FIREFLIES: { left: number; top: number; delay: number; dur: number }[] = [
  { left: 8, top: 30, delay: 0, dur: 9 },
  { left: 22, top: 62, delay: 2.4, dur: 11 },
  { left: 38, top: 18, delay: 1.2, dur: 10 },
  { left: 52, top: 70, delay: 3.6, dur: 12 },
  { left: 66, top: 42, delay: 0.8, dur: 9.5 },
  { left: 78, top: 24, delay: 2.9, dur: 11.5 },
  { left: 88, top: 58, delay: 1.7, dur: 10.5 },
  { left: 30, top: 84, delay: 4.1, dur: 12.5 },
  { left: 60, top: 88, delay: 0.5, dur: 9.8 },
  { left: 12, top: 74, delay: 3.2, dur: 10.8 },
];

export default function CabinBackground() {
  return (
    <div className="cabin" aria-hidden="true">
      <img className="cabin-img" src="/cabin.jpg" alt="" />
      <div className="cabin-sky">
        {STARS.map((s, i) => (
          <span
            key={i}
            className="cabin-star"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.dur}s`,
            }}
          />
        ))}
        <span className="cabin-cloud cloud-a" />
        <span className="cabin-cloud cloud-b" />
        <span className="cabin-shooting" />
      </div>
      <div className="cabin-glow cabin-glow-moon" />
      <div className="cabin-glow cabin-glow-candle" />
      <div className="cabin-glow cabin-glow-lantern" />
      <div className="cabin-fireflies">
        {FIREFLIES.map((f, i) => (
          <span
            key={i}
            className="cabin-firefly"
            style={{
              left: `${f.left}%`,
              top: `${f.top}%`,
              animationDelay: `${f.delay}s`,
              animationDuration: `${f.dur}s`,
            }}
          />
        ))}
      </div>
      <div className="cabin-vignette" />
    </div>
  );
}

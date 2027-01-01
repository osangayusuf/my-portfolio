import type { CSSProperties } from "react";

// Fixed offsets, so the server and browser agree on every letter.
const KNOCKS = [
  [-9, 0.02, -0.05],
  [7, -0.03, -0.07],
  [-5, 0.01, 0.09],
  [12, 0.02, -0.03],
  [-8, -0.02, 0.06],
  [6, 0.02, -0.08],
  [-13, 0.0, 0.04],
  [9, 0.02, 0.02],
];

/** A word whose letters can be knocked crooked. Screen readers get it whole. */
export default function Jumble({ children, broken = false }: { children: string; broken?: boolean }) {
  return (
    <span className={broken ? "jumble jumble-broken" : "jumble"}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {[...children].map((c, i) => {
          const [r, x, y] = KNOCKS[i % KNOCKS.length];
          return (
            <span key={i} className="jumble-letter" style={{ "--r": `${r}deg`, "--x": `${x}em`, "--y": `${y}em` } as CSSProperties}>
              {c}
            </span>
          );
        })}
      </span>
    </span>
  );
}

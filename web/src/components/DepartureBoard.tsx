import { useEffect, useRef, useState } from 'react';
import type { Copy } from '../i18n';

// Split-flap departures board. Flips through a few cities and always lands on "???":
// the destination is a secret until 72h before take-off.
const CELLS = 9;
const DESTINATIONS = ['LISBOA', 'ROMA', 'PARIS', 'IBIZA', 'LONDON', 'BERLIN', 'PRAHA', 'PORTO'];
const SECRET = '???';
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ?';

const pad = (word: string) => {
  const left = Math.floor((CELLS - word.length) / 2);
  return (' '.repeat(left) + word).padEnd(CELLS, ' ').slice(0, CELLS);
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function FlapRow({ word, reduced }: { word: string; reduced: boolean }) {
  const target = pad(word);
  const [shown, setShown] = useState(target);
  const frame = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (reduced) {
      setShown(target);
      return;
    }
    // Each cell scrambles for a few ticks, staggered left to right, then settles.
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      let done = true;
      const next = target
        .split('')
        .map((ch, i) => {
          const settleAt = 260 + i * 70;
          if (elapsed >= settleAt) return ch;
          done = false;
          return ch === ' ' && elapsed > settleAt - 120 ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      setShown(next);
      if (!done) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [target, reduced]);

  return (
    <div className="flaps" aria-hidden="true">
      {shown.split('').map((ch, i) => (
        <span key={i} className={`flap${ch === '?' ? ' flap--secret' : ''}`}>
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </div>
  );
}

export function DepartureBoard({ t }: { t: Copy['board'] }) {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  // Sequence: city, city, city, ???, (hold) and loop with the next cities.
  const sequence = useRef<string[]>([]);
  if (sequence.current.length === 0) {
    for (let i = 0; i < DESTINATIONS.length; i += 2) sequence.current.push(DESTINATIONS[i], DESTINATIONS[i + 1], SECRET);
  }
  const word = reduced ? SECRET : sequence.current[index % sequence.current.length];

  useEffect(() => {
    if (reduced) return;
    const delay = word === SECRET ? 4200 : 1500;
    const id = window.setTimeout(() => setIndex((i) => i + 1), delay);
    return () => window.clearTimeout(id);
  }, [index, word, reduced]);

  return (
    <figure className="board" role="img" aria-label={t.aria}>
      <div className="board__head">
        <span className="board__label">{t.label}</span>
        <span className="board__flight">VV 001</span>
      </div>
      <div className="board__main">
        <span className="board__key">{t.destination}</span>
        <FlapRow word={word} reduced={reduced} />
      </div>
      <dl className="board__rows">
        <div>
          <dt>{t.from}</dt>
          <dd>BCN</dd>
        </div>
        <div>
          <dt>{t.budget}</dt>
          <dd>{t.budgetValue}</dd>
        </div>
        <div>
          <dt>{t.reveal}</dt>
          <dd className="board__reveal">{t.revealValue}</dd>
        </div>
      </dl>
      <figcaption className="board__caption">{t.caption}</figcaption>
    </figure>
  );
}

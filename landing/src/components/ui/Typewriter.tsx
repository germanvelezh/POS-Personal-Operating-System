"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

// Terminal-style line that types and deletes real work phrases.
// With reduced motion it renders the first phrase statically.
export function Typewriter({ phrases }: { phrases: string[] }) {
  const reduced = useReducedMotion();
  const [text, setText] = useState("");
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const phrase = phrases[round % phrases.length];
    let pos = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (!deleting) {
        pos += 1;
        setText(phrase.slice(0, pos));
        if (pos === phrase.length) {
          deleting = true;
          timer = setTimeout(tick, 2100);
        } else {
          timer = setTimeout(tick, 40 + Math.random() * 35);
        }
      } else {
        pos -= 1;
        setText(phrase.slice(0, pos));
        if (pos === 0) {
          setRound((r) => r + 1);
        } else {
          timer = setTimeout(tick, 20);
        }
      }
    };

    timer = setTimeout(tick, round === 0 ? 900 : 350);
    return () => clearTimeout(timer);
  }, [round, phrases, reduced]);

  const display = reduced ? phrases[0] : text;

  return (
    <span aria-hidden className="inline-flex items-baseline gap-0.5">
      <span>{display}</span>
      <span className="cursor-blink -mb-0.5 inline-block h-4 w-[7px] self-center bg-terracotta" />
    </span>
  );
}

import { cn } from "@/lib/cn";
import { Reveal } from "./Reveal";

type Props = {
  eyebrow: string;
  title: string;
  lead?: string;
  dark?: boolean;
  id?: string;
};

// Section header with the site's signature mono eyebrow (`~/historia`),
// echoing the terminal motif from the hero.
export function SectionHeading({ eyebrow, title, lead, dark, id }: Props) {
  return (
    <Reveal>
      <p
        className={cn(
          "font-mono text-[13px] tracking-wide",
          dark ? "text-terracotta" : "text-terracotta-ink"
        )}
      >
        ~/{eyebrow}
      </p>
      <h2
        id={id}
        className={cn(
          "mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-[-0.01em] sm:text-4xl",
          dark ? "text-bone" : "text-navy"
        )}
      >
        {title}
      </h2>
      {lead ? (
        <p
          className={cn(
            "mt-4 max-w-xl text-base leading-relaxed",
            dark ? "text-bone/70" : "text-muted"
          )}
        >
          {lead}
        </p>
      ) : null}
    </Reveal>
  );
}

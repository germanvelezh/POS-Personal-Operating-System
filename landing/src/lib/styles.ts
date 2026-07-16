// Shared button recipes. Primary uses navy text on terracotta (AA 5:1);
// hover goes lighter (not darker) to preserve contrast.

const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors duration-200";

export const btn = {
  primary: `${btnBase} bg-terracotta px-6 py-3 text-navy hover:bg-terracotta-soft`,
  outlineDark: `${btnBase} border border-bone/25 px-6 py-3 text-bone hover:border-terracotta hover:text-terracotta`,
  outlineLight: `${btnBase} border border-ink/20 px-6 py-3 text-ink hover:border-terracotta-ink hover:text-terracotta-ink`
};

export const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";

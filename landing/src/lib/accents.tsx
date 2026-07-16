// Renders content strings where *wrapped segments* become accent <em> spans.
// Used by the hero headline and the manifesto quote.

export function renderAccents(text: string, accentClass: string) {
  return text.split(/(\*[^*]+\*)/g).map((part, i) =>
    part.startsWith("*") && part.endsWith("*") ? (
      <em key={i} className={accentClass}>
        {part.slice(1, -1)}
      </em>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export function stripAccents(text: string) {
  return text.replace(/\*/g, "");
}

// Splits a marked string into words while keeping the accent flag per word,
// so the hero can animate a word-by-word reveal.
export function splitAccentWords(text: string) {
  const words: { text: string; accent: boolean }[] = [];
  for (const part of text.split(/(\*[^*]+\*)/g)) {
    if (!part) continue;
    const accent = part.startsWith("*") && part.endsWith("*");
    const clean = accent ? part.slice(1, -1) : part;
    for (const word of clean.split(/\s+/)) {
      if (word) words.push({ text: word, accent });
    }
  }
  return words;
}

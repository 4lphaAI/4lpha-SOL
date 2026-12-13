// Small checks on the model's written answer, kept free of imports so they are easy to test.

/**
 * True when a written answer stops in the middle: its last line ends on a colon, comma, semicolon or
 * dash, or is a heading or a bold label with nothing under it. This happens when the model writes part
 * of the answer and calls a button or card tool in the same step, and the turn then ends.
 */
export function endsMidAnswer(text: string): boolean {
  const lines = text.trimEnd().split("\n");
  const last = lines[lines.length - 1]?.trim() ?? "";
  if (!last) return false;
  if (/^#{1,6}\s/.test(last)) return true;
  if (/^\*\*[^*]+\*\*\s*[:：]?$/.test(last)) return true;
  return /[:：,;\-–]$/.test(last);
}

/** The note that asks the model to finish an answer that stopped mid-sentence. */
export const CONTINUE_NOTE =
  "Your answer above stopped in the middle of a sentence or a word. Continue it from exactly where it stopped: if it stopped mid-word, start with the rest of that word. Use the same language, finish the answer shape briefly, do not repeat anything you already wrote and do not call a tool.";

// Small words that are never meant twice in a row. The model sometimes doubles one when it echoes the
// user's question ("nên long SOL không" -> "..., nên nên chờ").
const DOUBLED_WORD = /(^|[\s(“"'])(nên|và|của|để|nhưng|the|and|of|to)\s+\2(?=[\s,.;:!?)”"']|$)/giu;

/** Collapses an accidentally doubled small word, keeping the first one's case. */
export function collapseDoubledWords(text: string): string {
  return text.replace(DOUBLED_WORD, "$1$2");
}

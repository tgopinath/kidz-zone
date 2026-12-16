/** Word positions for read-along highlighting (pure, unit-tested). */
/** Words of a text with their character offsets. */
export function splitWords(text: string): { w: string; at: number }[] {
  const out: { w: string; at: number }[] = []
  const re = /\S+/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) out.push({ w: m[0], at: m.index })
  return out
}

/** Index of the word that contains (or follows) a character offset. */
export function wordAt(words: { at: number }[], charIndex: number): number {
  let i = 0
  while (i + 1 < words.length && words[i + 1].at <= charIndex) i++
  return i
}


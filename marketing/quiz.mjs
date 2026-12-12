/**
 * Mini-test items of the "Como estudar X" guides. Quiz items are authored as { q, right, wrong: [3], why } and
 * normalised to { q, options: [4], answer, why }, with the right answer spread across positions A–D.
 * Flashcard items ({ front, back }) need nothing.
 */

/** Deterministic position for the right answer: varies by seed and question, never random per build. */
function answerSlot(seed, index, size) {
  let h = 0;
  for (const ch of `${seed}#${index}`) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return h % size;
}

/**
 * `seed` places the right answers. A guide whose questions came from a retired /praticar/ page keeps that page's
 * slug as its seed, so the options stay in the order they had.
 */
export function normaliseQuiz({ slug, seed = slug, items }) {
  return items.map((item, i) => {
    if (!item.right || item.wrong?.length !== 3) throw new Error(`${slug} item ${i + 1}: needs right + 3 wrong`);
    const slot = answerSlot(seed, i, 4);
    const options = [...item.wrong];
    options.splice(slot, 0, item.right);
    return { q: item.q, options, answer: slot, why: item.why };
  });
}

/** The guide's mini-test, ready for practiceSection(): { slug, mode, items }. */
export function miniTest(guide) {
  const { mode = 'quiz', seed, items } = guide.quiz;
  if (mode === 'flashcards') {
    for (const [i, item] of items.entries()) if (!item.front || !item.back) throw new Error(`${guide.slug} card ${i + 1}: needs front + back`);
    return { slug: guide.slug, mode, items };
  }
  return { slug: guide.slug, mode: 'quiz', items: normaliseQuiz({ slug: guide.slug, seed, items }) };
}

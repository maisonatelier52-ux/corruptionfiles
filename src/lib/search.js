// Search helpers shared by the index route (server) and the header search (browser).
// No data imports here, so nothing large ends up in the browser JavaScript.

/** Lowercase, no accents or punctuation, single spaces. */
export function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const STOP_WORDS = new Set(["a", "an", "and", "in", "of", "on", "or", "the", "to"]);

/** Words to search for. Filler words are ignored unless nothing else was typed. */
export function queryTerms(query) {
  const all = normalizeText(query).split(" ").filter(Boolean);
  const useful = all.filter((term) => !STOP_WORDS.has(term));
  return useful.length ? useful : all;
}

/** Pre-computes the searchable fields once, when the index is first loaded. */
export function prepareIndex(items) {
  // The leading space lets " term" mean "a word that starts with term".
  const field = (value) => ` ${normalizeText(value)}`;
  return items.map((item) => ({
    ...item,
    _title: field(item.title),
    _topics: field(item.topics),
    _meta: field(`${item.categoryLabel} ${item.author}`),
    _excerpt: field(item.excerpt),
    _body: ` ${item.words}`,
  }));
}

/**
 * Articles matching every typed word, best first. Title matches count most,
 * then keywords and subheadings, category/author, summary and article text.
 * Equal scores are ordered newest first.
 */
export function searchArticles(index, query) {
  const terms = queryTerms(query);
  if (!terms.length || normalizeText(query).length < 2) return [];
  const phrase = ` ${normalizeText(query)}`;
  const results = [];

  for (const item of index) {
    let score = 0;
    const matchesAll = terms.every((term) => {
      const word = ` ${term}`;
      let points = 0;
      if (item._title.includes(word)) points = 20;
      else if (term.length > 2 && item._title.includes(term)) points = 8; // "care" in "Medicare"
      if (item._topics.includes(word)) points += 6;
      if (item._meta.includes(word)) points += 5;
      if (item._excerpt.includes(word)) points += 3;
      if (!points && item._body.includes(word)) points = 1;
      score += points;
      return points > 0;
    });
    if (!matchesAll) continue;
    if (item._title.includes(phrase)) score += 30;
    results.push({ item, score });
  }

  return results
    .sort((a, b) => b.score - a.score || b.item.time - a.item.time)
    .map((r) => r.item);
}

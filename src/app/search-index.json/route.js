import articlesData from "@/data/articles.json";
import { getArticleCards } from "@/lib/article-archive";
import { normalizeText } from "@/lib/search";
import { parseDate } from "@/lib/seo";

// Built once at deploy time from articles.json, so new articles are searchable
// automatically. The browser downloads it only when a reader opens the search.
export const dynamic = "force-static";

/**
 * Words found only in the article text, each listed once, to keep the file small
 * (words already in the title, summary or topics are searched there).
 */
function bodyWords(blocks = [], alreadyIndexed = "") {
  const skip = new Set(normalizeText(alreadyIndexed).split(" "));
  const text = blocks.map((b) => b.text || "").join(" ").replace(/<[^>]*>/g, " ");
  return [...new Set(normalizeText(text).split(" "))]
    .filter((word) => word.length > 2 && !skip.has(word))
    .join(" ");
}

export function GET() {
  const bySlug = new Map((articlesData.articles || []).map((a) => [a.slug, a]));

  const items = getArticleCards().map((card) => {
    const article = bySlug.get(card.slug) || {};
    const blocks = article.body?.blocks || [];
    const topics = [
      ...(article.metaKeywords || []),
      ...blocks.filter((b) => b.type === "heading").map((b) => b.text),
    ].join(" ");
    return {
      slug: card.slug,
      category: card.category,
      categoryLabel: card.categoryLabel,
      categoryColor: card.categoryColor,
      title: card.title,
      excerpt: card.excerpt,
      author: card.author,
      date: card.date,
      time: parseDate(card.date)?.getTime() ?? 0,
      image: card.image,
      topics,
      words: bodyWords(blocks, `${card.title} ${card.excerpt} ${topics}`),
    };
  });

  // A data file for the search box, not a page for search engines.
  return Response.json(items, { headers: { "X-Robots-Tag": "noindex" } });
}

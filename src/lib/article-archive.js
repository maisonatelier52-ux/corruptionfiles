import articlesData from "@/data/articles.json";
import { parseDate } from "@/lib/seo";

// Article JSON is the source of truth for searchable category, author and
// latest-news archives. Homepage editorial placements remain independently
// curated, without affecting article discovery on archive pages.
export function getArticleCards() {
  return (articlesData.articles || [])
    .filter((a) => a?.slug && a?.category)
    .map((a) => ({
      id: a.id,
      slug: a.slug,
      category: a.category,
      categoryLabel: a.categoryLabel,
      categoryColor: a.categoryColor,
      title: a.heading || a.metaTitle || a.slug,
      excerpt: a.excerpt || a.metaDescription || "",
      image: a.image || a.heroImage || "/og-twitter.webp",
      alt: a.alt || a.heading,
      date: a.date,
      updated: a.updated,
      author: typeof a.author === "object" ? a.author?.name : a.author,
      authorSlug: typeof a.author === "object" ? a.author?.slug : undefined,
      isSponsored: Boolean(a.isSponsored),
      hasVideo: Boolean(a.hasVideo),
    }))
    .sort((a, b) => (parseDate(b.date)?.getTime() ?? 0) - (parseDate(a.date)?.getTime() ?? 0));
}

export function getCategoryArticleCards(category) {
  return getArticleCards().filter((article) => article.category === category);
}

export function getAuthorArticleCards(authorName) {
  const wanted = (authorName || "").trim().toLowerCase();
  return getArticleCards().filter((article) => (article.author || "").trim().toLowerCase() === wanted);
}

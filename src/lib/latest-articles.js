import { getArticleCards } from "@/lib/article-archive";

/** Latest headlines displayed in the header ticker. */
export function getTickerArticles(count = 4) {
  return getArticleCards()
    .filter((a) => a.title && a.date)
    .slice(0, count)
    .map(({ slug, title, category }) => ({ slug, title, category }));
}

/** Latest article cards for the sidebar, excluding the currently open story. */
export function getLatestArticles(count = 4, excludeSlug) {
  return getArticleCards()
    .filter((a) => a.title && a.date && a.image && a.slug !== excludeSlug)
    .slice(0, count);
}

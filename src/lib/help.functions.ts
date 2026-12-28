import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createPublicClient } from "./help.server";
import { rankByTitle, searchTerms } from "./help-text";

/** Topics and the published article index (no article text). */
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const db = createPublicClient();
  const [collections, articles] = await Promise.all([
    db
      .from("collections")
      .select("id, slug, title, description, icon")
      .order("position")
      .order("title"),
    db
      .from("articles")
      .select("id, collection_id, slug, title, section, featured")
      .eq("published", true)
      .order("position")
      .order("title"),
  ]);
  if (collections.error) throw new Error(collections.error.message);
  if (articles.error) throw new Error(articles.error.message);
  return { collections: collections.data, articles: articles.data };
});

export const getArticle = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ slug: z.string() }).parse(input))
  .handler(async ({ data }) => {
    const { data: article, error } = await createPublicClient()
      .from("articles")
      .select("id, collection_id, slug, title, summary, body, updated_at")
      .eq("slug", data.slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return article;
  });

export const searchArticles = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ query: z.string().max(200) }).parse(input))
  .handler(async ({ data }) => {
    const terms = searchTerms(data.query);
    if (terms.length === 0) return [];
    let request = createPublicClient()
      .from("articles")
      .select("id, slug, title, summary")
      .eq("published", true);
    // Every word must appear somewhere in the article.
    for (const term of terms) {
      request = request.or(
        `title.ilike.%${term}%,summary.ilike.%${term}%,body.ilike.%${term}%`,
      );
    }
    const { data: results, error } = await request.order("title").limit(20);
    if (error) throw new Error(error.message);
    return rankByTitle(results, terms);
  });

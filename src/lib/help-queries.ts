import { queryOptions } from "@tanstack/react-query";
import { getArticle, getCatalog, searchArticles } from "./help.functions";

export const catalogQuery = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getCatalog(),
  staleTime: 30_000,
});

export const articleQuery = (slug: string) =>
  queryOptions({
    queryKey: ["article", slug],
    queryFn: () => getArticle({ data: { slug } }),
    staleTime: 30_000,
  });

export const searchQuery = (query: string) =>
  queryOptions({
    queryKey: ["search", query],
    queryFn: () => searchArticles({ data: { query } }),
    staleTime: 30_000,
  });

export type Catalog = Awaited<ReturnType<typeof getCatalog>>;
export type CatalogCollection = Catalog["collections"][number];
export type CatalogArticle = Catalog["articles"][number];

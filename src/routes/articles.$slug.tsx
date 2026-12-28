import CopyIcon from "@mui/icons-material/ContentCopyRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArticleBody } from "@/components/help/ArticleBody";
import { Feedback } from "@/components/help/Feedback";
import { HelpShell } from "@/components/help/HelpShell";
import { ArticleRows, Crumbs } from "@/components/help/parts";
import { LoadError, NotFound } from "@/components/help/states";
import { TableOfContents } from "@/components/help/TableOfContents";
import { articleQuery, catalogQuery } from "@/lib/help-queries";
import { extractHeadings, updatedLabel } from "@/lib/help-text";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/articles/$slug")({
  loader: async ({ context, params }) => {
    const [article] = await Promise.all([
      context.queryClient.ensureQueryData(articleQuery(params.slug)),
      context.queryClient.ensureQueryData(catalogQuery),
    ]);
    if (!article) throw notFound();
    return { title: article.title, summary: article.summary };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} | ${SITE.name}` : SITE.name;
    const description = loaderData?.summary || SITE.description;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: ArticlePage,
  errorComponent: ({ reset }: ErrorComponentProps) => <LoadError reset={reset} />,
  notFoundComponent: NotFound,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data: article } = useSuspenseQuery(articleQuery(slug));
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const headings = useMemo(() => extractHeadings(article?.body ?? ""), [article?.body]);
  if (!article) return <NotFound />;

  const collection = catalog.collections.find((c) => c.id === article.collection_id);
  const related = catalog.articles
    .filter((a) => a.collection_id === article.collection_id && a.id !== article.id)
    .slice(0, 4);

  return (
    <HelpShell
      activeCollectionId={article.collection_id}
      activeSlug={article.slug}
      aside={headings.length > 0 ? <TableOfContents headings={headings} /> : null}
    >
      {() => (
        // Keyed so that the copy button and feedback reset between articles.
        <article key={article.id}>
          <Crumbs title={article.title} {...(collection ? { collection } : {})} />
          <Typography variant="h1">{article.title}</Typography>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 2,
              alignItems: "center",
              justifyContent: "space-between",
              mt: 2,
            }}
          >
            <Typography sx={{ color: "text.secondary", fontSize: 13 }}>
              {updatedLabel(article.updated_at)}
            </Typography>
            <CopyButton text={`# ${article.title}\n\n${article.body}`} />
          </Box>
          <Divider sx={{ my: 3 }} />
          <ArticleBody markdown={article.body} />
          {related.length > 0 && (
            <Box sx={{ mt: 6 }}>
              <Typography variant="h3" component="h2" sx={{ mb: 1 }}>
                Related articles
              </Typography>
              <ArticleRows articles={related} />
            </Box>
          )}
          <Feedback articleId={article.id} />
        </article>
      )}
    </HelpShell>
  );
}

function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy for LLM");
  return (
    <Button
      variant="outlined"
      color="inherit"
      size="small"
      startIcon={<CopyIcon />}
      sx={{ borderColor: "divider" }}
      onClick={() => {
        navigator.clipboard.writeText(text).then(
          () => setLabel("Copied"),
          () => setLabel("Couldn’t copy"),
        );
      }}
    >
      {label}
    </Button>
  );
}

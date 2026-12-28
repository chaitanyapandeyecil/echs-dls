import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { HelpShell } from "@/components/help/HelpShell";
import { ArticleRows, Crumbs } from "@/components/help/parts";
import { groupBySection } from "@/components/help/Sidebar";
import { LoadError, NotFound } from "@/components/help/states";
import { catalogQuery } from "@/lib/help-queries";
import { articleCount } from "@/lib/help-text";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/collections/$slug")({
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQuery);
    const collection = catalog.collections.find((c) => c.slug === params.slug);
    if (!collection) throw notFound();
    return collection;
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} | ${SITE.name}` : SITE.name;
    const description = loaderData?.description || SITE.description;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: CollectionPage,
  errorComponent: ({ reset }: ErrorComponentProps) => <LoadError reset={reset} />,
  notFoundComponent: NotFound,
});

function CollectionPage() {
  const { slug } = Route.useParams();
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const collection = catalog.collections.find((c) => c.slug === slug);
  if (!collection) return <NotFound />;
  const articles = catalog.articles.filter((a) => a.collection_id === collection.id);

  return (
    <HelpShell activeCollectionId={collection.id}>
      {() => (
        <>
          <Crumbs title={collection.title} />
          <Typography variant="h1">{collection.title}</Typography>
          <Typography sx={{ color: "text.secondary", fontSize: 17, mt: 2, maxWidth: 600 }}>
            {collection.description}
          </Typography>
          <Typography sx={{ color: "text.secondary", fontSize: 13, mt: 3, mb: 4 }}>
            {articleCount(articles.length)}
          </Typography>
          {groupBySection(articles).map(([section, items]) => (
            <Box key={section} sx={{ mb: 4 }}>
              {section && (
                <Typography variant="h3" component="h2" sx={{ mb: 1 }}>
                  {section}
                </Typography>
              )}
              <ArticleRows articles={items} />
            </Box>
          ))}
        </>
      )}
    </HelpShell>
  );
}

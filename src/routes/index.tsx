import SearchIcon from "@mui/icons-material/SearchRounded";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { HelpShell, Keys } from "@/components/help/HelpShell";
import { TopicIcon } from "@/components/help/icons";
import { RouterCardActionArea } from "@/components/help/links";
import { ArticleRows } from "@/components/help/parts";
import { LoadError, NotFound } from "@/components/help/states";
import { catalogQuery } from "@/lib/help-queries";
import { articleCount } from "@/lib/help-text";
import { SITE } from "@/lib/site";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  head: () => ({
    meta: [
      { title: SITE.name },
      { name: "description", content: SITE.description },
      { property: "og:title", content: SITE.name },
      { property: "og:description", content: SITE.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
  errorComponent: ({ reset }: ErrorComponentProps) => <LoadError reset={reset} />,
  notFoundComponent: NotFound,
});

function Home() {
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const featured = catalog.articles.filter((a) => a.featured).slice(0, 5);

  return (
    <HelpShell>
      {(openSearch) => (
        <>
          <Typography variant="h1" sx={{ maxWidth: 520, mb: 4 }}>
            {SITE.tagline}
          </Typography>
          <ButtonBase
            onClick={openSearch}
            sx={{
              display: "flex",
              width: "100%",
              maxWidth: 420,
              gap: 1.5,
              px: 2,
              py: 1.5,
              mb: 6,
              border: 1,
              borderColor: "divider",
              borderRadius: 2.5,
              color: "text.secondary",
              justifyContent: "flex-start",
              boxShadow: "0 1px 3px rgb(0 0 0 / 0.04)",
              fontFamily: "inherit",
              fontSize: 15,
            }}
          >
            <SearchIcon fontSize="small" />
            <Box component="span" sx={{ mr: "auto" }}>
              Search for articles…
            </Box>
            <Keys />
          </ButtonBase>

          <ArticleRows articles={featured} />

          <Typography variant="h2" sx={{ mt: 6, mb: 2 }}>
            Collections
          </Typography>
          <Box
            sx={{
              display: "grid",
              gap: 3,
              gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
            }}
          >
            {catalog.collections.map((collection) => (
              <Card
                key={collection.id}
                variant="outlined"
                sx={{ bgcolor: "transparent", borderRadius: 3, backgroundImage: "none" }}
              >
                <RouterCardActionArea
                  to="/collections/$slug"
                  params={{ slug: collection.slug }}
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "stretch",
                    justifyContent: "flex-start",
                  }}
                >
                  <Box sx={{ px: 3, py: 3, borderBottom: 1, borderColor: "divider" }}>
                    <TopicIcon name={collection.icon} />
                  </Box>
                  <Box sx={{ px: 3, py: 2, display: "flex", flexDirection: "column", flex: 1 }}>
                    <Typography variant="h3" component="h3" sx={{ fontSize: "1rem", mb: 2 }}>
                      {collection.title}
                    </Typography>
                    <Typography sx={{ color: "text.secondary", fontSize: 13.5, mb: 2 }}>
                      {collection.description}
                    </Typography>
                    <Typography sx={{ color: "text.secondary", fontSize: 12.5, mt: "auto" }}>
                      {articleCount(
                        catalog.articles.filter((a) => a.collection_id === collection.id).length,
                      )}
                    </Typography>
                  </Box>
                </RouterCardActionArea>
              </Card>
            ))}
          </Box>
        </>
      )}
    </HelpShell>
  );
}

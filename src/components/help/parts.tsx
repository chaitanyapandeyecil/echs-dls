import ChevronIcon from "@mui/icons-material/ChevronRightRounded";
import ArticleIcon from "@mui/icons-material/DescriptionOutlined";
import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import type { CatalogArticle, CatalogCollection } from "@/lib/help-queries";
import { RouterLink, RouterListItemButton } from "./links";

export function Crumbs({ collection, title }: { collection?: CatalogCollection; title: string }) {
  const link = { color: "text.secondary" } as const;
  return (
    <Breadcrumbs separator={<ChevronIcon sx={{ fontSize: 16 }} />} sx={{ fontSize: 13.5, mb: 2 }}>
      <RouterLink to="/" underline="hover" sx={link}>
        All Collections
      </RouterLink>
      {collection && (
        <RouterLink
          to="/collections/$slug"
          params={{ slug: collection.slug }}
          underline="hover"
          sx={link}
        >
          {collection.title}
        </RouterLink>
      )}
      <Typography sx={{ fontSize: "inherit", color: "text.primary" }}>{title}</Typography>
    </Breadcrumbs>
  );
}

export function ArticleRows({ articles }: { articles: CatalogArticle[] }) {
  return (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
      {articles.map((article) => (
        <Box component="li" key={article.id} sx={{ borderBottom: 1, borderColor: "divider" }}>
          <RouterListItemButton
            to="/articles/$slug"
            params={{ slug: article.slug }}
            sx={{ px: 0, py: 1.25, gap: 2, justifyContent: "space-between" }}
          >
            <Box component="span" sx={{ fontWeight: 600, fontSize: 14.5 }}>
              {article.title}
            </Box>
            <ArticleIcon sx={{ fontSize: 18, color: "text.secondary" }} />
          </RouterListItemButton>
        </Box>
      ))}
    </Box>
  );
}

import ExpandIcon from "@mui/icons-material/ExpandMoreRounded";
import ChevronIcon from "@mui/icons-material/ChevronRightRounded";
import Box from "@mui/material/Box";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import { useState } from "react";
import type { Catalog, CatalogArticle } from "@/lib/help-queries";
import { TopicIcon } from "./icons";
import { RouterListItemButton } from "./links";

type Props = {
  catalog: Catalog;
  activeCollectionId?: string;
  activeSlug?: string;
  onNavigate?: () => void;
};

export function Sidebar({ catalog, activeCollectionId, activeSlug, onNavigate }: Props) {
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  return (
    <List component="nav" aria-label="Topics" sx={{ px: 1.5, py: 2 }}>
      {catalog.collections.map((collection) => {
        const open = toggled[collection.id] ?? collection.id === activeCollectionId;
        const articles = catalog.articles.filter((a) => a.collection_id === collection.id);
        return (
          <Box component="li" key={collection.id} sx={{ listStyle: "none" }}>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <RouterListItemButton
                to="/collections/$slug"
                params={{ slug: collection.slug }}
                onClick={onNavigate}
                sx={{ borderRadius: 1.5, gap: 1.25, py: 0.75, px: 1, fontWeight: 600 }}
              >
                <TopicIcon name={collection.icon} sx={{ fontSize: 19 }} />
                <Box component="span" sx={{ fontSize: 14 }}>
                  {collection.title}
                </Box>
              </RouterListItemButton>
              <IconButton
                size="small"
                aria-label={`${open ? "Hide" : "Show"} articles in ${collection.title}`}
                aria-expanded={open}
                onClick={() => setToggled((t) => ({ ...t, [collection.id]: !open }))}
              >
                {open ? <ExpandIcon fontSize="small" /> : <ChevronIcon fontSize="small" />}
              </IconButton>
            </Box>
            <Collapse in={open} unmountOnExit>
              <Box sx={{ ml: 2.25, pl: 1, borderLeft: 1, borderColor: "divider" }}>
                {groupBySection(articles).map(([section, items]) => (
                  <Box key={section}>
                    {section && (
                      <Box sx={{ px: 1, pt: 1, pb: 0.25, fontSize: 13, fontWeight: 700 }}>
                        {section}
                      </Box>
                    )}
                    {items.map((article) => (
                      <RouterListItemButton
                        key={article.id}
                        to="/articles/$slug"
                        params={{ slug: article.slug }}
                        onClick={onNavigate}
                        selected={article.slug === activeSlug}
                        sx={{
                          borderRadius: 1.5,
                          py: 0.6,
                          px: 1,
                          fontSize: 13.5,
                          color: article.slug === activeSlug ? "text.primary" : "text.secondary",
                        }}
                      >
                        {article.title}
                      </RouterListItemButton>
                    ))}
                  </Box>
                ))}
              </Box>
            </Collapse>
          </Box>
        );
      })}
    </List>
  );
}

/** Keeps the first-seen order of the sub-groups inside a topic. */
export function groupBySection(articles: CatalogArticle[]): [string, CatalogArticle[]][] {
  const groups = new Map<string, CatalogArticle[]>();
  for (const article of articles) {
    const group = groups.get(article.section) ?? [];
    group.push(article);
    groups.set(article.section, group);
  }
  return [...groups];
}

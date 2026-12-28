import ArticleIcon from "@mui/icons-material/DescriptionOutlined";
import SearchIcon from "@mui/icons-material/SearchRounded";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import InputBase from "@mui/material/InputBase";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type KeyboardEvent } from "react";
import { searchQuery } from "@/lib/help-queries";
import { searchTerms } from "@/lib/help-text";

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(text.trim());
      setActive(0);
    }, 200);
    return () => clearTimeout(timer);
  }, [text]);

  const searchable = searchTerms(query).length > 0;
  const { data, isFetching, isError } = useQuery({
    ...searchQuery(query),
    enabled: open && searchable,
    placeholderData: keepPreviousData,
  });
  const results = searchable ? (data ?? []) : [];

  const go = (slug: string) => {
    onClose();
    setText("");
    void navigate({ to: "/articles/$slug", params: { slug } });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter") {
      const result = results[active];
      if (result) go(result.slug);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-label="Search articles"
      sx={{ "& .MuiDialog-container": { alignItems: "flex-start" } }}
      slotProps={{ paper: { sx: { mt: { xs: 2, sm: 10 }, mx: 2, width: "100%" } } }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 2,
          py: 1.5,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <SearchIcon sx={{ color: "text.secondary" }} />
        <InputBase
          autoFocus
          fullWidth
          placeholder="Search for articles…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          inputProps={{ "aria-label": "Search for articles", maxLength: 200 }}
        />
        {isFetching && <CircularProgress size={18} />}
      </Box>
      <Box sx={{ maxHeight: "60vh", overflowY: "auto" }}>
        {!searchable ? (
          <Message>Type at least two letters to search.</Message>
        ) : isError ? (
          <Message>Search isn’t working right now. Try again in a moment.</Message>
        ) : data && results.length === 0 ? (
          <Message>No articles match “{query}”.</Message>
        ) : (
          <List dense>
            {results.map((result, index) => (
              <ListItemButton
                key={result.id}
                selected={index === active}
                onClick={() => go(result.slug)}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <ArticleIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={result.title} secondary={result.summary} />
              </ListItemButton>
            ))}
          </List>
        )}
      </Box>
    </Dialog>
  );
}

function Message({ children }: { children: React.ReactNode }) {
  return (
    <Typography variant="body2" sx={{ color: "text.secondary", p: 3 }}>
      {children}
    </Typography>
  );
}

import DarkIcon from "@mui/icons-material/DarkModeOutlined";
import LightIcon from "@mui/icons-material/LightModeOutlined";
import MenuIcon from "@mui/icons-material/MenuRounded";
import SearchIcon from "@mui/icons-material/SearchRounded";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import MuiLink from "@mui/material/Link";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { useColorScheme } from "@mui/material/styles";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { catalogQuery } from "@/lib/help-queries";
import { SITE } from "@/lib/site";
import { SERIF } from "@/lib/theme";
import { LogoMark } from "./icons";
import { RouterLink } from "./links";
import { SearchDialog } from "./SearchDialog";
import { Sidebar } from "./Sidebar";

const HEADER = 60;
const SIDEBAR = 276;

type Props = {
  activeCollectionId?: string;
  activeSlug?: string;
  /** Right-hand column, shown on wide screens. */
  aside?: ReactNode;
  children: (openSearch: () => void) => ReactNode;
};

export function HelpShell({ activeCollectionId, activeSlug, aside, children }: Props) {
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const openSearch = () => setSearchOpen(true);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const sidebar = (
    <Sidebar
      catalog={catalog}
      {...(activeCollectionId ? { activeCollectionId } : {})}
      {...(activeSlug ? { activeSlug } : {})}
      onNavigate={() => setMenuOpen(false)}
    />
  );

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{ bgcolor: "background.default", borderBottom: 1, borderColor: "divider" }}
      >
        <Toolbar sx={{ minHeight: `${HEADER - 1}px !important`, gap: { xs: 0.5, sm: 2 } }}>
          <IconButton
            aria-label="Open topics"
            onClick={() => setMenuOpen(true)}
            sx={{ display: { md: "none" }, ml: -1 }}
          >
            <MenuIcon />
          </IconButton>
          <RouterLink
            to="/"
            underline="none"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              color: "text.primary",
              mr: "auto",
              minWidth: 0,
            }}
          >
            <LogoMark sx={{ color: "secondary.main" }} />
            <Typography
              component="span"
              noWrap
              sx={{ fontFamily: SERIF, fontWeight: 700, fontSize: 21 }}
            >
              {SITE.name}
            </Typography>
          </RouterLink>
          <Box sx={{ display: { xs: "none", sm: "flex" }, gap: 3 }}>
            <MuiLink
              href={SITE.websiteUrl}
              underline="hover"
              sx={{ color: "text.primary", fontSize: 14 }}
            >
              ecoglos.in
            </MuiLink>
            <RouterLink
              to="/articles/$slug"
              params={{ slug: SITE.contactArticle }}
              underline="hover"
              sx={{ color: "text.primary", fontSize: 14 }}
            >
              Contact us
            </RouterLink>
          </Box>
          <ModeToggle />
          <IconButton aria-label="Search" onClick={openSearch} sx={{ display: { sm: "none" } }}>
            <SearchIcon />
          </IconButton>
          <Button
            variant="outlined"
            color="inherit"
            onClick={openSearch}
            sx={{ display: { xs: "none", sm: "inline-flex" }, borderColor: "divider", gap: 2 }}
          >
            Search
            <Keys />
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        slotProps={{ paper: { sx: { width: SIDEBAR, bgcolor: "background.default" } } }}
      >
        {sidebar}
      </Drawer>

      <Box sx={{ display: "flex", alignItems: "flex-start" }}>
        <Box
          component="aside"
          sx={{
            display: { xs: "none", md: "block" },
            width: SIDEBAR,
            flexShrink: 0,
            position: "sticky",
            top: HEADER,
            height: `calc(100vh - ${HEADER}px)`,
            overflowY: "auto",
            borderRight: 1,
            borderColor: "divider",
          }}
        >
          {sidebar}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box
            component="main"
            sx={{ maxWidth: 878, mx: "auto", px: { xs: 2.5, sm: 3 }, py: { xs: 3, md: 5 } }}
          >
            {children(openSearch)}
          </Box>
          <Footer />
        </Box>
        {aside && (
          <Box
            sx={{
              display: { xs: "none", lg: "block" },
              width: 256,
              flexShrink: 0,
              position: "sticky",
              top: HEADER,
              maxHeight: `calc(100vh - ${HEADER}px)`,
              overflowY: "auto",
              py: 4,
              pr: 2,
            }}
          >
            {aside}
          </Box>
        )}
      </Box>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </Box>
  );
}

export function Keys() {
  return (
    <Box
      component="kbd"
      aria-hidden="true"
      sx={{
        fontFamily: "monospace",
        fontSize: 11,
        fontWeight: 400,
        px: 0.75,
        py: 0.25,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        color: "text.secondary",
        whiteSpace: "nowrap",
      }}
    >
      Ctrl K
    </Box>
  );
}

function ModeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();
  // `mode` is undefined until the browser has read the saved choice.
  const dark = (mode === "system" ? systemMode : mode) === "dark";
  return (
    <IconButton
      aria-label={dark ? "Use light mode" : "Use dark mode"}
      onClick={() => setMode(dark ? "light" : "dark")}
    >
      {dark ? <LightIcon fontSize="small" /> : <DarkIcon fontSize="small" />}
    </IconButton>
  );
}

function Footer() {
  const link = { color: "text.secondary", fontSize: 13 } as const;
  return (
    <Box
      component="footer"
      sx={{
        maxWidth: 878,
        mx: "auto",
        px: { xs: 2.5, sm: 3 },
        py: 4,
        display: "flex",
        flexWrap: "wrap",
        gap: 3,
        borderTop: 1,
        borderColor: "divider",
      }}
    >
      <MuiLink href={SITE.websiteUrl} underline="hover" sx={link}>
        ecoglos.in
      </MuiLink>
      <MuiLink href={SITE.instagramUrl} underline="hover" sx={link}>
        Instagram
      </MuiLink>
      <RouterLink to="/admin" underline="hover" sx={{ ...link, ml: "auto" }}>
        Team sign in
      </RouterLink>
    </Box>
  );
}

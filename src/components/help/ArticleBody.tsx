import Box from "@mui/material/Box";
import MuiLink from "@mui/material/Link";
import { useRouter } from "@tanstack/react-router";
import { useMemo } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { extractHeadings } from "@/lib/help-text";
import { SERIF } from "@/lib/theme";

const styles = {
  fontSize: 15.5,
  lineHeight: 1.65,
  overflowWrap: "break-word",
  "& h1, & h2, & h3": { fontFamily: SERIF, lineHeight: 1.3, scrollMarginTop: 80 },
  "& h2": { fontSize: "1.5rem", mt: 4, mb: 1.5 },
  "& h3": { fontSize: "1.15rem", mt: 3, mb: 1 },
  "& > :first-of-type": { mt: 0 },
  "& p": { my: 1.5 },
  "& ul, & ol": { pl: 3, my: 1.5 },
  "& ul": { listStyle: "disc" },
  "& ol": { listStyle: "decimal" },
  "& li": { my: 0.75 },
  "& blockquote": {
    m: 0,
    my: 2,
    px: 2,
    py: 0.25,
    borderLeft: 3,
    borderColor: "secondary.main",
    bgcolor: "action.hover",
    borderRadius: 1,
  },
  "& code": { fontSize: "0.9em", bgcolor: "action.hover", px: 0.5, borderRadius: 0.5 },
  "& pre": { p: 2, overflowX: "auto", border: 1, borderColor: "divider", borderRadius: 1 },
  "& pre code": { bgcolor: "transparent", p: 0 },
  "& table": { borderCollapse: "collapse", display: "block", overflowX: "auto" },
  "& th, & td": { border: 1, borderColor: "divider", px: 1.5, py: 0.75, textAlign: "left" },
  "& img": { maxWidth: "100%", height: "auto", borderRadius: 1 },
} as const;

/** Renders article Markdown. Raw HTML in the text is never executed. */
export function ArticleBody({ markdown }: { markdown: string }) {
  const router = useRouter();
  const components = useMemo<Components>(() => {
    const ids = new Map(extractHeadings(markdown).map((h) => [h.line, h.id]));
    return {
      h2: ({ node, children }) => <h2 id={ids.get(node?.position?.start.line ?? 0)}>{children}</h2>,
      h3: ({ node, children }) => <h3 id={ids.get(node?.position?.start.line ?? 0)}>{children}</h3>,
      a: ({ href = "", children }) => (
        <MuiLink
          href={href}
          sx={{ color: "inherit", fontWeight: 600, textDecorationColor: "currentColor" }}
          onClick={(event) => {
            // Links to other articles stay inside the app.
            if (!href.startsWith("/") || href.startsWith("//")) return;
            if (event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.preventDefault();
            router.history.push(href);
          }}
        >
          {children}
        </MuiLink>
      ),
    };
  }, [markdown, router]);

  return (
    <Box sx={styles}>
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </Markdown>
    </Box>
  );
}

import Box from "@mui/material/Box";
import MuiLink from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import type { Heading } from "@/lib/help-text";

export function TableOfContents({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState("");

  useEffect(() => {
    // The current section is the last heading that has scrolled past the header.
    const update = () => {
      let current = headings[0]?.id ?? "";
      for (const heading of headings) {
        const element = document.getElementById(heading.id);
        if (element && element.getBoundingClientRect().top < 120) current = heading.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [headings]);

  return (
    <Box component="nav" aria-label="On this page" sx={{ borderLeft: 1, borderColor: "divider" }}>
      <Typography sx={{ fontWeight: 700, fontSize: 13.5, pl: 2, mb: 1 }}>On this page</Typography>
      {headings.map((heading) => (
        <MuiLink
          key={heading.id}
          href={`#${heading.id}`}
          underline="none"
          sx={{
            display: "block",
            fontSize: 12.5,
            py: 0.5,
            pl: heading.level === 3 ? 4.5 : 3,
            ml: "-1px",
            borderLeft: 2,
            borderColor: active === heading.id ? "text.primary" : "transparent",
            color: active === heading.id ? "text.primary" : "text.secondary",
          }}
        >
          {heading.text}
        </MuiLink>
      ))}
    </Box>
  );
}

import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { useState, type ReactNode } from "react";
import { theme } from "@/lib/theme";

export function Providers({ children }: { children: ReactNode }) {
  // One style cache per request: a shared one would leak between server renders.
  const [cache] = useState(() => createCache({ key: "mui" }));
  return (
    <CacheProvider value={cache}>
      <ThemeProvider theme={theme} defaultMode="light">
        <CssBaseline enableColorScheme />
        {children}
      </ThemeProvider>
    </CacheProvider>
  );
}

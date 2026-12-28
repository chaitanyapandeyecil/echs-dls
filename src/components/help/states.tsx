import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { RouterButton } from "./links";

function Message({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeContent: "center",
        justifyItems: "center",
        textAlign: "center",
        gap: 2,
        px: 3,
      }}
    >
      <Typography variant="h1">{title}</Typography>
      <Typography sx={{ color: "text.secondary" }}>{text}</Typography>
      <Box sx={{ display: "flex", gap: 1 }}>
        {action}
        <RouterButton to="/" variant="contained">
          Go to the help center
        </RouterButton>
      </Box>
    </Box>
  );
}

export function NotFound() {
  return (
    <Message title="Page not found" text="This page doesn’t exist or the article has moved." />
  );
}

export function LoadError({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <Message
      title="This page didn’t load"
      text="Something went wrong on our end."
      action={
        <Button
          variant="outlined"
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Try again
        </Button>
      }
    />
  );
}

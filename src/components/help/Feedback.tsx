import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const CHOICES = [
  { rating: "no", emoji: "😞", label: "No" },
  { rating: "neutral", emoji: "😐", label: "Not sure" },
  { rating: "yes", emoji: "😃", label: "Yes" },
] as const;

export function Feedback({ articleId }: { articleId: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "failed">("idle");

  const send = async (rating: string) => {
    setState("sending");
    const { error } = await supabase
      .from("article_feedback")
      .insert({ article_id: articleId, rating });
    setState(error ? "failed" : "done");
  };

  return (
    <Box
      sx={{ mt: 6, py: 3, textAlign: "center", border: 1, borderColor: "divider", borderRadius: 2 }}
    >
      {state === "done" ? (
        <Typography role="status">Thanks for your feedback.</Typography>
      ) : (
        <>
          <Typography sx={{ color: "text.secondary", mb: 1 }}>
            Did this answer your question?
          </Typography>
          {CHOICES.map((choice) => (
            <IconButton
              key={choice.rating}
              aria-label={choice.label}
              disabled={state === "sending"}
              onClick={() => void send(choice.rating)}
              sx={{ fontSize: 30, mx: 0.5 }}
            >
              <span aria-hidden="true">{choice.emoji}</span>
            </IconButton>
          ))}
          {state === "failed" && (
            <Typography role="alert" variant="body2" sx={{ color: "error.main", mt: 1 }}>
              Your answer wasn’t saved. Please try again.
            </Typography>
          )}
        </>
      )}
    </Box>
  );
}

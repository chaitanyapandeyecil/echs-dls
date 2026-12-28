CREATE VIEW public.article_feedback_totals WITH (security_invoker = true) AS
SELECT article_id,
  count(*) FILTER (WHERE rating = 'yes')::int AS yes,
  count(*) FILTER (WHERE rating = 'neutral')::int AS neutral,
  count(*) FILTER (WHERE rating = 'no')::int AS no
FROM public.article_feedback
GROUP BY article_id;
REVOKE ALL ON public.article_feedback_totals FROM anon, authenticated;
GRANT SELECT ON public.article_feedback_totals TO authenticated;
GRANT ALL ON public.article_feedback_totals TO service_role;
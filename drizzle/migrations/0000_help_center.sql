CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- The first signed-in person to claim becomes the owner; later claims are refused.
CREATE FUNCTION public.claim_ownership()
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN false; END IF;
  LOCK TABLE public.user_roles IN EXCLUSIVE MODE;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN RETURN false; END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (auth.uid(), 'admin');
  RETURN true;
END $$;
REVOKE EXECUTE ON FUNCTION public.claim_ownership() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.claim_ownership() TO authenticated;

CREATE TABLE public.collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT 'folder',
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.collections TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.collections TO authenticated;
GRANT ALL ON public.collections TO service_role;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads topics" ON public.collections FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Owner adds topics" ON public.collections FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner edits topics" ON public.collections FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner deletes topics" ON public.collections FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES public.collections(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  summary text NOT NULL DEFAULT '',
  section text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  published boolean NOT NULL DEFAULT false,
  featured boolean NOT NULL DEFAULT false,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX articles_collection_id_idx ON public.articles (collection_id);
GRANT SELECT ON public.articles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.articles TO authenticated;
GRANT ALL ON public.articles TO service_role;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors read published articles" ON public.articles FOR SELECT TO anon USING (published);
CREATE POLICY "Signed-in read published, owner reads all" ON public.articles FOR SELECT TO authenticated USING (published OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner adds articles" ON public.articles FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner edits articles" ON public.articles FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "Owner deletes articles" ON public.articles FOR DELETE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE TABLE public.article_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  rating text NOT NULL CHECK (rating IN ('yes', 'neutral', 'no')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX article_feedback_article_id_idx ON public.article_feedback (article_id);
GRANT INSERT ON public.article_feedback TO anon;
GRANT SELECT, INSERT ON public.article_feedback TO authenticated;
GRANT ALL ON public.article_feedback TO service_role;
ALTER TABLE public.article_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone rates published articles" ON public.article_feedback FOR INSERT TO anon, authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.articles a WHERE a.id = article_id AND a.published));
CREATE POLICY "Owner reads feedback" ON public.article_feedback FOR SELECT TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

INSERT INTO public.collections (id, slug, title, description, icon, position) VALUES
  ('10000000-0000-0000-0000-000000000001', 'getting-started', 'Getting started', 'New to Ecoglos? Start here for the basics.', 'rocket', 1),
  ('10000000-0000-0000-0000-000000000002', 'account-and-sign-in', 'Account and sign-in', 'Create your account, sign in and keep your details up to date.', 'person', 2),
  ('10000000-0000-0000-0000-000000000003', 'safety-and-security', 'Safety and security', 'Simple steps that keep your account safe.', 'shield', 3),
  ('10000000-0000-0000-0000-000000000004', 'contact-and-support', 'Contact and support', 'Reach the Ecoglos team and report problems.', 'chat', 4);

INSERT INTO public.articles (collection_id, slug, title, summary, section, body, published, featured, position) VALUES
('10000000-0000-0000-0000-000000000001', 'welcome-to-ecoglos', 'Welcome to Ecoglos', 'Where Ecoglos is today and how to follow the launch.', 'Basics',
$md$## What is Ecoglos?

Ecoglos is getting ready to launch. This help center is where you will find guides and answers once it is live.

## Follow the launch

- **Website**: [ecoglos.in](https://ecoglos.in)
- **Instagram**: [@ecoglos.in](https://www.instagram.com/ecoglos.in)

## Next steps

Browse the topics on this site, or use the search box to find an answer.
$md$, true, true, 1),
('10000000-0000-0000-0000-000000000001', 'using-the-help-center', 'How to use this help center', 'Search, browse topics and tell us if an answer helped.', 'Using the help center',
$md$## Search for an answer

Press **Ctrl K** (or **Cmd K** on a Mac) anywhere to open search. Type a few words about your question.

## Browse by topic

Every article belongs to a topic. Pick a topic from the side menu or the home page to see all of its articles.

## Tell us if it helped

At the bottom of each article, choose the face that matches your experience. It helps us decide what to improve.
$md$, true, true, 2),
('10000000-0000-0000-0000-000000000002', 'create-your-account', 'Create your account', 'Sample steps for signing up.', 'Sign-up',
$md$> This is a sample article. Replace it with your real sign-up steps.

## Before you start

You need an email address you can open.

## Sign up

1. Open the Ecoglos website.
2. Choose **Sign up**.
3. Enter your email address and a password.
4. Open the confirmation email and follow the link.

## Didn't get the email?

Check your spam folder, then request a new one.
$md$, true, true, 1),
('10000000-0000-0000-0000-000000000002', 'reset-your-password', 'Reset your password', 'Sample steps for getting back into your account.', 'Sign-in problems',
$md$> This is a sample article. Replace it with your real password reset steps.

## Reset it

1. On the sign-in page, choose **Forgot password**.
2. Enter the email address for your account.
3. Open the email and choose a new password.

## Still locked out?

See [How to contact us](/articles/how-to-contact-us).
$md$, true, true, 2),
('10000000-0000-0000-0000-000000000003', 'keep-your-account-safe', 'Keep your account safe', 'Good habits for passwords and suspicious messages.', '',
$md$## Use a strong password

Use a long password that you do not use anywhere else. A password manager makes this easy.

## Spot suspicious messages

- Check the sender's address before opening links.
- Never share your password with anyone, including someone who says they are from support.

## If something looks wrong

Change your password straight away, then [contact us](/articles/how-to-contact-us).
$md$, true, false, 1),
('10000000-0000-0000-0000-000000000004', 'how-to-contact-us', 'How to contact us', 'Email or message the Ecoglos team.', '',
$md$## Email

Write to [socials@ecoglos.in](mailto:socials@ecoglos.in).

## Instagram

Follow and message [@ecoglos.in](https://www.instagram.com/ecoglos.in).

## What to include

- What you were trying to do
- What happened instead
- A screenshot, if you have one
$md$, true, true, 1),
('10000000-0000-0000-0000-000000000004', 'report-a-problem', 'Report a problem', 'What to send us when something is not working.', '',
$md$## Try these first

1. Reload the page.
2. Try another browser.
3. Check your internet connection.

## Send a report

If the problem stays, email [socials@ecoglos.in](mailto:socials@ecoglos.in) with the page address, the time it happened and a screenshot.
$md$, true, false, 2);
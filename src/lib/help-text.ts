export type Heading = { id: string; text: string; level: 2 | 3; line: number };

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** The level 2 and 3 headings of a Markdown article, for "On this page". */
export function extractHeadings(markdown: string): Heading[] {
  const headings: Heading[] = [];
  const used = new Map<string, number>();
  let inFence = false;
  markdown.split("\n").forEach((raw, index) => {
    if (raw.startsWith("```")) {
      inFence = !inFence;
      return;
    }
    const match = inFence ? null : /^(##|###)\s+(.+?)\s*#*$/.exec(raw);
    if (!match) return;
    const text = (match[2] ?? "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "");
    const base = slugify(text) || "section";
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    headings.push({
      id: count ? `${base}-${count + 1}` : base,
      text,
      level: match[1] === "##" ? 2 : 3,
      line: index + 1,
    });
  });
  return headings;
}

/** Words to search for. Punctuation is dropped so it cannot alter the database filter. */
export function searchTerms(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((term) => term.length > 1)
    .slice(0, 5);
}

/** Articles whose title matches more of the words come first. */
export function rankByTitle<T extends { title: string }>(results: T[], terms: string[]): T[] {
  const score = (item: T) => terms.filter((t) => item.title.toLowerCase().includes(t)).length;
  return [...results].sort((a, b) => score(b) - score(a));
}

export function updatedLabel(iso: string, now: Date = new Date()): string {
  const days = Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000);
  if (days < 1) return "Updated today";
  if (days === 1) return "Updated yesterday";
  if (days < 7) return `Updated ${days} days ago`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `Updated ${weeks === 1 ? "1 week" : `${weeks} weeks`} ago`;
  }
  const months = Math.floor(days / 30);
  return `Updated ${months === 1 ? "1 month" : `${months} months`} ago`;
}

export function articleCount(count: number): string {
  return count === 1 ? "1 article" : `${count} articles`;
}

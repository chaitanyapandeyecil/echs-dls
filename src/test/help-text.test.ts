import { describe, expect, it } from "vitest";
import { extractHeadings, rankByTitle, searchTerms } from "../lib/help-text";

describe("article headings", () => {
  it("lists sub-headings for On this page, skipping code and keeping ids unique", () => {
    const body = "## Setup\ntext\n```\n## not a heading\n```\n### Setup\n# Title";
    expect(extractHeadings(body).map((h) => [h.id, h.level])).toEqual([
      ["setup", 2],
      ["setup-2", 3],
    ]);
  });
});

describe("search", () => {
  it("drops punctuation that could change the database filter", () => {
    expect(searchTerms("reset, (password)% a")).toEqual(["reset", "password"]);
  });

  it("shows title matches first", () => {
    const results = [{ title: "Contact us" }, { title: "Reset your password" }];
    expect(rankByTitle(results, ["password"])[0]?.title).toBe("Reset your password");
  });
});

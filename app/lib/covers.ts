import { COVER_PALETTE, ISSUE_COVERS } from "~/content/site";

/** The typographic cover of an issue: hand-made if there is one, otherwise its first words on a palette color. */
export function coverFor(issue: { slug: string; title: string }, number: number) {
  const custom = ISSUE_COVERS[issue.slug];
  if (custom) return custom;
  const words = issue.title.split(/\s+/).slice(0, 3).join("\n");
  return { text: words, ...COVER_PALETTE[number % COVER_PALETTE.length] };
}

export const issueNumber = (number: number) => `No. ${String(number).padStart(2, "0")}`;

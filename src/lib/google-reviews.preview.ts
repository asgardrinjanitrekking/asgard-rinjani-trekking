import type { GoogleReview } from "./google-reviews";

const shortText = "Synthetic preview text for checking typography, attribution, and card spacing.";
const longText = [
  "This synthetic preview is deliberately longer than a typical card excerpt.",
  "It exercises wrapping across desktop, tablet, and narrow mobile viewports.",
  "Expand the card to check that longer text remains readable and that the reviewer details stay below it.",
  "Collapse it again to return to the compact layout.",
].join(" ");

export const previewReviews: readonly GoogleReview[] = Array.from({ length: 6 }, (_, index) => ({
  id: `preview-${index + 1}`,
  author: {
    name: `Preview Guest ${index + 1}`,
    profileUrl: null,
    ...(index === 2 && { photoUrl: "/images/logoweb-forest.png" }),
  },
  rating: index % 2 ? 4 : 5,
  text: index % 2 ? longText : shortText,
  ...(index % 2 === 0 && { publishedAt: "2026-11-12T00:00:00Z" }),
}));

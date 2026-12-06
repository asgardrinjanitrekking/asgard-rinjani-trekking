import { createReader, type EntryWithResolvedLinkedFiles } from "@keystatic/core/reader";
import { fields } from "@keystatic/core";
import { cmsImagePublicPath, createKeystaticConfig, packageRichTextOptions } from "../../keystatic.config";
import { getPublicImagePaths } from "./public-image-inventory.mjs";
import { publicImageDimensions } from "./public-image-dimensions";
import { getStartingPrices } from "./package-pricing";

type PackageRecord = EntryWithResolvedLinkedFiles<ReturnType<typeof createKeystaticConfig>["collections"]["packages"]>;
type Markdoc = PackageRecord["overview"]["content"];
type Renderable = Awaited<ReturnType<Markdoc["node"]["transform"]>>;
type MarkdocTag = Extract<Renderable, { readonly $$mdtype: "Tag" }>;
type Media = PackageRecord["heroMedia"]["image"];

const richTextTags = [
  "p", "strong", "em", "a", "ul", "ol", "li", "blockquote",
  "h2", "h3", "h4", "br", "code", "pre", "hr",
] as const;
type RichTextTag = (typeof richTextTags)[number];
const allowedRichTextTags: ReadonlySet<string> = new Set(richTextTags);
const markdocConfig = fields.markdoc.createMarkdocConfig({ options: packageRichTextOptions });

export type RichTextNode = string | {
  tag: RichTextTag;
  attributes?: Record<string, string | number>;
  children: RichTextNode[];
};

function isRichTextTag(tag: string): tag is RichTextTag {
  return allowedRichTextTags.has(tag);
}

function isMarkdocTag(value: Renderable): value is MarkdocTag {
  return !!value && typeof value === "object" && "$$mdtype" in value && value.$$mdtype === "Tag";
}

function richTextNodes(value: Renderable): RichTextNode[] {
  if (typeof value === "string" || typeof value === "number") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(richTextNodes);
  if (!isMarkdocTag(value)) return [];

  const children = value.children.flatMap(richTextNodes);
  if (!isRichTextTag(value.name)) return children;

  const attributes: Record<string, string | number> = {};
  const { href, title, start } = value.attributes;
  if (value.name === "a" && typeof href === "string") {
    const url = URL.parse(href, "https://example.invalid");
    if (url && ["https:", "http:", "mailto:", "tel:"].includes(url.protocol)) {
      attributes.href = href;
    }
    if (typeof title === "string") attributes.title = title;
  }
  if (value.name === "ol" && typeof start === "number") attributes.start = start;
  return [{ tag: value.name, attributes, children }];
}

function richText({ node }: Markdoc): RichTextNode[] {
  return node.children.flatMap((child) => {
    const rendered = child.transform(markdocConfig);
    if (rendered instanceof Promise) throw new Error("Unexpected asynchronous Markdoc content");
    return richTextNodes(rendered);
  });
}

export function inlineRichText(nodes: RichTextNode[]): RichTextNode[] {
  return nodes.flatMap((node) => typeof node !== "string" && node.tag === "p" ? node.children : [node]);
}

// The schema stores heading emphasis as literal <em> markers in plain text.
export function headingText(value: string): RichTextNode[] {
  return value.split(/(<em>.*?<\/em>|<br\s*\/?>)/gs).map((part) => {
    if (part.startsWith("<em>") && part.endsWith("</em>")) return { tag: "em", children: [part.slice(4, -5)] };
    if (/^<br\s*\/?>$/.test(part)) return { tag: "br", children: [] };
    return part;
  });
}

export function createCmsReader(projectRoot = process.cwd()) {
  const imagePaths = getPublicImagePaths(projectRoot);
  const reader = createReader(projectRoot, createKeystaticConfig(imagePaths));
  return { reader, imagePaths };
}

export async function readPackageRecord(slug: string, projectRoot = process.cwd()) {
  const { reader, imagePaths } = createCmsReader(projectRoot);
  const record = await reader.collections.packages.readOrThrow(slug, { resolveLinkedFiles: true });
  return { record, imagePaths };
}

export function imageUrl(media: Media, base: string, imagePaths: Set<string>, field: string): string {
  const prefix = media.discriminant === "existing" ? "images/" : cmsImagePublicPath;
  if (!media.value?.startsWith(prefix)) throw new Error(`Invalid image reference in ${field}`);

  const reference = media.value.slice(prefix.length);
  // Existing selections contain disk filenames. An uploaded URL can already be encoded.
  const path = imagePaths.has(reference) ? reference : decodeURIComponent(reference);
  if (!imagePaths.has(path)) throw new Error(`Image file not found for ${field}: ${reference}`);

  return `${base.replace(/\/+$/, "")}${cmsImagePublicPath}${path.split("/").map(encodeURIComponent).join("/")}`;
}

export async function loadPackagePage(slug: string, bookingId: string, base: string) {
  try {
    const { record, imagePaths } = await readPackageRecord(slug);
    if (record.bookingId !== bookingId) {
      throw new Error(`Expected booking ID "${bookingId}", received "${record.bookingId}"`);
    }
    for (const value of [record.title, record.heroHeading, record.breadcrumbLabel, record.seo.seoTitle, record.seo.seoDescription]) {
      if (!value.trim()) throw new Error("Package title, hero heading, breadcrumb, and SEO text are required");
    }
    const assets = new Set(imagePaths);
    const { heroMedia, gallery, routeMap, seo } = record;
    const routeMapSrc = routeMap.image.value || routeMap.alt || routeMap.caption
      ? imageUrl(routeMap.image, base, assets, "routeMap.image")
      : undefined;

    return {
      title: record.title,
      heading: record.heroHeading,
      route: record.heroRoute,
      bookingSummary: record.bookingSummary,
      difficulty: record.listingCard.difficulty,
      startingPrices: getStartingPrices(record.pricing),
      subtitle: record.subtitle,
      note: record.note,
      bookingId: record.bookingId,
      breadcrumbLabel: record.breadcrumbLabel,
      heroImage: imageUrl(heroMedia.image, base, assets, "heroMedia.image"),
      heroAlt: heroMedia.alt,
      gallery: gallery.map(({ image, alt }, i) => ({
        src: imageUrl(image, base, assets, `gallery[${i}].image`),
        alt,
      })),
      galleryTitle: record.galleryHeading,
      galleryDescription: record.galleryDescription,
      overview: { ...record.overview, content: richText(record.overview.content) },
      details: [...record.details],
      highlights: record.highlights,
      highlightsPresentation: record.highlightsPresentation,
      itineraryPresentation: record.itineraryPresentation,
      itinerary: record.itinerary.map(({ day, title, introduction, arrival, paragraphs, timeline, detailEntries, summaryFacts, routeStops }) => ({
        day,
        title,
        introduction: richText(introduction),
        pickupSchedule: arrival.pickupSchedule,
        transferTimes: arrival.transferTimes,
        recommendation: richText(arrival.recommendation),
        accommodation: richText(arrival.accommodation),
        detailEntries,
        paragraphs: paragraphs.map(richText),
        timeline: timeline.map(({ time, description }) => ({ time, description: inlineRichText(richText(description)) })),
        summaryFacts,
        routeStops,
      })),
      itineraryTimingNote: {
        ...record.itineraryTimingNote,
        paragraphs: record.itineraryTimingNote.paragraphs.flatMap(richText),
      },
      facilitiesPresentation: record.facilitiesPresentation,
      inclusionNote: richText(record.inclusionNote),
      inclusionGroups: record.inclusionGroups,
      exclusionGroups: record.exclusionGroups,
      additionalInformationPresentation: record.additionalInformationPresentation,
      additionalInformation: record.additionalInformation.map(({ heading, content }) => ({
        heading,
        content: richText(content),
      })),
      faqPresentation: record.faqPresentation,
      faq: record.faq.map(({ question, answer }) => ({ question, answer: richText(answer) })),
      routeShowcase: record.routeShowcase,
      routeMap: {
        ...routeMap,
        src: routeMapSrc,
        ...(routeMapSrc ? await publicImageDimensions(routeMapSrc) : {}),
      },
      seo: {
        title: seo.seoTitle,
        description: seo.seoDescription,
        ogImage: imageUrl(seo.socialImage, base, assets, "seo.socialImage"),
        ogImageAlt: seo.socialImageAlt,
      },
    };
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : String(cause);
    throw new Error(`Unable to render CMS package "${slug}": ${message}`, { cause });
  }
}

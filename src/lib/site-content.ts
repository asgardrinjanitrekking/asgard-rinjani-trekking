import { createCmsReader, imageUrl } from "./package-content";
import { getStartingPrices } from "./package-pricing";
import { whatsappLink } from "../data/site";

// Keep booking choices in their existing order, independently of the homepage selection.
const packageSlugs = [
  "3d2n-torean", "2d1n-crater-rim", "2d1n-second-summit",
  "2d1n-summit", "3d2n-sembalun-senaru", "4d3n-rinjani",
];

export async function loadPackagePresentations(base: string) {
  const { reader, imagePaths } = createCmsReader();
  const assets = new Set(imagePaths);
  return Promise.all(packageSlugs.map(async (slug) => {
    const { bookingId, listingCard, bookingPresentation, footerCard, pricing } = await reader.collections.packages.readOrThrow(slug);
    const detailHref = `${base.replace(/\/+$/, "")}/${slug}/`;
    return {
      slug, bookingId, detailHref,
      listing: {
        ...listingCard,
        summary: listingCard.description,
        startingPrice: getStartingPrices(pricing).trekOnly,
        image: imageUrl(listingCard.image, base, assets, `${slug}.listingCard.image`),
      },
      booking: {
        ...bookingPresentation,
        image: imageUrl(bookingPresentation.image, base, assets, `${slug}.bookingPresentation.image`),
      },
      footer: footerCard.featured ? {
        ...footerCard,
        image: imageUrl(footerCard.image, base, assets, `${slug}.footerCard.image`),
      } : null,
    };
  }));
}

export type PackagePresentation = Awaited<ReturnType<typeof loadPackagePresentations>>[number];

export async function loadBooking() {
  const { reader } = createCmsReader();
  return reader.singletons.booking.readOrThrow();
}

export type Booking = Awaited<ReturnType<typeof loadBooking>>;

export async function loadContact() {
  const { reader } = createCmsReader();
  try {
    const contact = await reader.singletons.contact.readOrThrow();
    const whatsappNumber = contact.whatsappNumber.trim().replace(/[+\s().-]/g, "");
    if (
      !contact.businessName.trim() || !contact.address.trim() || !contact.phone.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) ||
      !/^[1-9]\d{6,14}$/.test(whatsappNumber) ||
      !contact.whatsappDefaultMessage.trim() || !contact.whatsappBookingMessage.trim()
    ) {
      throw new Error("A business name, address, phone, email, WhatsApp number, and both WhatsApp messages are required");
    }
    const link = (message: string) => whatsappLink(whatsappNumber, message.replaceAll("{businessName}", contact.businessName));
    return {
      ...contact,
      whatsappNumber,
      footerBrandDescription: contact.footerBrandDescription.replaceAll("{businessName}", contact.businessName),
      enquiryHref: link(contact.whatsappDefaultMessage),
      bookingHref: link(contact.whatsappBookingMessage),
    };
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : String(cause);
    throw new Error(`Unable to render CMS contact information: ${message}`, { cause });
  }
}

export type Contact = Awaited<ReturnType<typeof loadContact>>;

export async function loadHomepage(base: string) {
  const { reader, imagePaths } = createCmsReader();
  try {
    const homepage = await reader.singletons.homepage.readOrThrow();
    if (!homepage.hero.heading.trim() || !homepage.heroSlides.length ||
        !homepage.seo.seoTitle.trim() || !homepage.seo.seoDescription.trim()) {
      throw new Error("The hero heading, slides, and SEO title and description are required");
    }
    const assets = new Set(imagePaths);
    const { about, contactPresentation, seo } = homepage;
    if (new Set(homepage.featuredPackageSlugs).size !== homepage.featuredPackageSlugs.length) {
      throw new Error("Featured packages must have unique slugs");
    }
    return {
      ...homepage,
      heroSlides: homepage.heroSlides.map(({ image, alt }, i) => ({
        src: imageUrl(image, base, assets, `heroSlides[${i}].image`),
        alt,
      })),
      gallery: homepage.gallery.map(({ image, alt, shape, caption }, i) => ({
        src: imageUrl(image, base, assets, `gallery[${i}].image`),
        alt,
        shape,
        caption,
      })),
      about: { ...about, src: imageUrl(about.image, base, assets, "about.image") },
      contactPresentation: {
        ...contactPresentation,
        backgroundUrl: imageUrl(contactPresentation.backgroundImage, base, assets, "contactPresentation.backgroundImage"),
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
    throw new Error(`Unable to render CMS homepage: ${message}`, { cause });
  }
}

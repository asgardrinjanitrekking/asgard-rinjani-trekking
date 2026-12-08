import { config, collection, fields, singleton } from '@keystatic/core';
import { minimumUsdPrice } from './src/lib/package-pricing';

const participantPrice = (count: number) => fields.number({
  label: `${count} ${count === 1 ? 'participant' : 'participants'}`,
  description: count === 1
    ? 'Base USD price per person. Applies to eligible group sizes without a group-specific rate.'
    : 'Optional USD price per person for this group size. Leave blank to use the base rate.',
  step: 0.01,
  validation: { min: minimumUsdPrice, max: Number.MAX_VALUE },
});

const servicePricing = (label: string) => fields.object({
  oneParticipant: participantPrice(1),
  twoParticipants: participantPrice(2),
  threeParticipants: participantPrice(3),
  fourParticipants: participantPrice(4),
}, { label, layout: [6, 6, 6, 6] });

const imagePathsSource = '__ASGARD_PUBLIC_IMAGE_PATHS_JSON__';
const existingImagePaths =
  imagePathsSource === '__ASGARD_PUBLIC_IMAGE_PATHS_JSON__'
    ? []
    : (JSON.parse(imagePathsSource) as string[]);

type ImageFieldUse = 'general' | 'gallery' | 'routeMap';

const isGalleryDerivative = (path: string) => path.startsWith('optimized/gallery/');
const isRouteMap = (path: string) =>
  path.startsWith('rinjani map/') || path.toLowerCase() === 'asgard-rinjani-3d2n-map.png.jpg';

const existingImageOptions = (existingImagePaths: string[], use: ImageFieldUse) => {
  const paths = existingImagePaths.filter((path) => {
    if (use === 'gallery') return !isGalleryDerivative(path);
    if (use === 'routeMap') return isRouteMap(path);
    return true;
  });

  return [
    { label: 'No image selected', value: '' },
    ...paths.map((path) => ({
      label: `${isGalleryDerivative(path) ? 'Generated gallery derivative (avoid as source): ' : ''}${path}`,
      value: `images/${path}`,
    })),
  ];
};

export const cmsImagePublicPath = '/images/';

const image = (label: string) =>
  fields.image({
    label,
    directory: 'public/images',
    publicPath: cmsImagePublicPath,
  });

const mediaImage = (existingImagePaths: string[], label: string, use: ImageFieldUse = 'general') =>
  fields.conditional(
    fields.select({
      label: `${label} source`,
      options: [
        { label: 'Select an existing image', value: 'existing' },
        { label: 'Upload a new image', value: 'upload' },
      ],
      defaultValue: 'existing',
    }),
    {
      existing: fields.select({
        label: `${label} from public/images`,
        description: 'Select an existing file. This does not upload, copy, rename, or move it.',
        options: existingImageOptions(existingImagePaths, use),
        defaultValue: '',
      }),
      upload: image(`${label} upload`),
    },
  );

export const packageRichTextOptions = {
  bold: true,
  italic: true,
  heading: [2, 3, 4],
  orderedList: true,
  unorderedList: true,
  link: true,
  blockquote: true,
} satisfies NonNullable<Parameters<typeof fields.markdoc>[0]["options"]>;

const richText = (label: string) => fields.markdoc({ label, options: packageRichTextOptions });

type ArrayItemPreview = {
  value?: unknown;
  fields?: Record<string, { value?: unknown } | undefined>;
};

const previewText = (value: unknown, seen = new Set<object>()): string => {
  if (typeof value === 'string') return value.replace(/\s+/g, ' ').trim();
  if (Array.isArray(value)) return value.map((item) => previewText(item, seen)).filter(Boolean).join(' ');
  if (!value || typeof value !== 'object' || seen.has(value)) return '';
  seen.add(value);
  const item = value as { text?: unknown; textContent?: unknown; value?: unknown; doc?: unknown; children?: unknown };
  if (typeof item.textContent === 'string') return item.textContent.replace(/\s+/g, ' ').trim();
  if (typeof item.text === 'string') return item.text.replace(/\s+/g, ' ').trim();
  if (item.doc !== undefined) return previewText(item.doc, seen);
  if (item.children !== undefined) return previewText(item.children, seen);
  if (item.value !== undefined) return previewText(item.value, seen);
  return '';
};

const itemFieldText = (props: unknown, key: string) =>
  previewText((props as ArrayItemPreview | undefined)?.fields?.[key]?.value);

const itemLabel = (props: unknown, keys: string[], fallback: string, maxLength = 100) => {
  const label = keys.map((key) => itemFieldText(props, key)).filter(Boolean).join(' · ') || fallback;
  return label.length > maxLength ? `${label.slice(0, maxLength - 1).trimEnd()}…` : label;
};

const textItemLabel = (props: unknown, fallback: string, maxLength = 100) => {
  const label = previewText((props as ArrayItemPreview | undefined)?.value) || fallback;
  return label.length > maxLength ? `${label.slice(0, maxLength - 1).trimEnd()}…` : label;
};

const seoFields = (existingImagePaths: string[]) => ({
  seoTitle: fields.text({ label: 'Page title', description: 'Used in browser tabs, search results and social previews.' }),
  seoDescription: fields.text({ label: 'Page description', description: 'Summarize this page for search results and social previews.', multiline: true }),
  socialImage: mediaImage(existingImagePaths, 'Social sharing image'),
  socialImageAlt: fields.text({ label: 'Social image alt text' }),
});

const packageSlugPattern =
  /^(2d1n-crater-rim|2d1n-second-summit|2d1n-summit|3d2n-sembalun-senaru|3d2n-torean|4d3n-rinjani)$/;
const bookingIdPattern =
  /^(torean|senaru-crater-rim|second-summit|summit|sembalun-senaru|4d3n-rinjani)$/;
const businessNamePlaceholder = 'Use {businessName} to insert the Business name from Contact and WhatsApp.';
const headingFormatting = 'Use <em>…</em> for emphasis and <br> for a line break where needed.';

export const createKeystaticConfig = (existingImagePaths: string[]) => config({
  storage: {
    kind: 'local',
  },
  ui: {
    brand: { name: 'Asgard Rinjani Trekking' },
    navigation: {
      'Website content': ['homepage', 'packages'],
      'Shared settings': ['contact', 'booking'],
    },
  },
  singletons: {
    homepage: singleton({
      label: 'Homepage',
      path: 'src/content/cms/homepage',
      schema: {
        hero: fields.object({
          eyebrow: fields.text({ label: 'Hero eyebrow' }),
          elevation: fields.text({ label: 'Hero elevation' }),
          heading: fields.text({ label: 'Hero heading', description: headingFormatting }),
          description: fields.text({ label: 'Hero description', description: businessNamePlaceholder, multiline: true }),
          packagesLinkLabel: fields.text({ label: 'Hero packages link' }),
          aboutLinkLabel: fields.text({ label: 'Hero about link' }),
          scrollLabel: fields.text({ label: 'Hero scroll link' }),
        }, { label: 'Hero banner', layout: [6, 6, 12, 12, 4, 4, 4] }),
        heroSlides: fields.array(
          fields.object({
            image: mediaImage(existingImagePaths, 'Slide image'),
            title: fields.text({ label: 'Slide title' }),
            description: fields.text({ label: 'Slide description', multiline: true }),
            alt: fields.text({ label: 'Image alt text' }),
          }, { layout: [12, 12, 12, 12] }),
          { label: 'Hero slideshow', description: 'Images appear in this order. The first image opens the slideshow. Titles and descriptions are editor references.', itemLabel: (props) => itemLabel(props, ['title', 'alt'], 'Hero slide') },
        ),
        introduction: fields.object({
          eyebrow: fields.text({ label: 'Eyebrow' }),
          heading: fields.text({ label: 'Heading' }),
          linkLabel: fields.text({ label: 'About link label' }),
          paragraphs: fields.array(
            fields.text({ label: 'Paragraph', multiline: true }),
            { label: 'Introduction paragraphs', itemLabel: (props) => textItemLabel(props, 'Introduction paragraph') },
          ),
        }, { label: 'Introduction', layout: [4, 8, 12, 12] }),
        about: fields.object({
          eyebrow: fields.text({ label: 'Eyebrow' }),
          heading: fields.text({ label: 'Heading' }),
          image: mediaImage(existingImagePaths, 'About image'),
          imageAlt: fields.text({ label: 'Image alt text' }),
          imageCaption: fields.text({ label: 'Photo caption' }),
          imageLocation: fields.text({ label: 'Photo location' }),
          paragraphs: fields.array(
            fields.text({ label: 'Paragraph', multiline: true }),
            { label: 'About paragraphs', itemLabel: (props) => textItemLabel(props, 'About paragraph') },
          ),
          values: fields.array(
            fields.object({
              title: fields.text({ label: 'Value title' }),
              description: fields.text({ label: 'Description', multiline: true }),
            }),
            { label: 'Service and value items', itemLabel: (props) => itemLabel(props, ['title'], 'Service or value') },
          ),
          closingHeading: fields.text({ label: 'Closing heading' }),
          closingEyebrow: fields.text({ label: 'Closing eyebrow' }),
          closingDescription: fields.text({ label: 'Closing description', multiline: true }),
          closingLinkLabel: fields.text({ label: 'Closing link label' }),
        }, { label: 'About and photo', layout: [4, 8, 12, 12, 6, 6, 12, 12, 8, 4, 12, 12] }),
        packagesPresentation: fields.object({
          eyebrow: fields.text({ label: 'Packages eyebrow' }),
          heading: fields.text({ label: 'Packages heading' }),
          description: fields.text({ label: 'Packages description', multiline: true }),
        }, { label: 'Trekking packages section', layout: [4, 8, 12] }),
        featuredPackageSlugs: fields.array(
          fields.text({ label: 'Existing package slug', validation: { isRequired: true, pattern: { regex: packageSlugPattern } } }),
          {
            label: 'Featured packages',
            description: 'The cards appear in the order shown here. Use an existing package slug from Trekking packages.',
            itemLabel: (props) => textItemLabel(props, 'Featured package'),
          },
        ),
        reasons: fields.object({
          eyebrow: fields.text({ label: 'Eyebrow' }),
          heading: fields.text({ label: 'Heading' }),
          items: fields.array(
            fields.object({
              numberLabel: fields.text({ label: 'Number and label' }),
              title: fields.text({ label: 'Title' }),
              description: fields.text({ label: 'Description', multiline: true }),
            }, { layout: [5, 7, 12] }),
            { label: 'Reasons', itemLabel: (props) => itemLabel(props, ['numberLabel', 'title'], 'Reason') },
          ),
        }, { label: 'Reasons to trek with us', layout: [4, 8, 12] }),
        galleryPresentation: fields.object({
          eyebrow: fields.text({ label: 'Gallery eyebrow' }),
          heading: fields.text({ label: 'Gallery heading' }),
          description: fields.text({ label: 'Gallery description', multiline: true }),
        }, { label: 'Gallery section', layout: [4, 8, 12] }),
        gallery: fields.array(
          fields.object({
            image: mediaImage(existingImagePaths, 'Gallery image', 'gallery'),
            alt: fields.text({ label: 'Alt text' }),
            caption: fields.text({ label: 'Caption' }),
            shape: fields.text({ label: 'Layout shape' }),
          }, { layout: [12, 12, 8, 4] }),
          { label: 'Homepage gallery images', description: 'Drag to set the display order. A caption appears in the lightbox when provided.', itemLabel: (props) => itemLabel(props, ['alt', 'caption'], 'Gallery image') },
        ),
        trekFeaturesPresentation: fields.object({
          eyebrow: fields.text({ label: 'Trek features eyebrow' }),
          heading: fields.text({ label: 'Trek features heading' }),
          description: fields.text({ label: 'Trek features description', multiline: true }),
        }, { label: 'Trek support section', layout: [4, 8, 12] }),
        trekFeatures: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            description: fields.text({ label: 'Description', multiline: true }),
            icon: fields.text({ label: 'Icon key' }),
          }),
          { label: 'Trek features', itemLabel: (props) => itemLabel(props, ['title'], 'Trek feature') },
        ),
        contactPresentation: fields.object({
          eyebrow: fields.text({ label: 'Eyebrow' }),
          heading: fields.text({ label: 'Heading' }),
          description: fields.text({ label: 'Description', multiline: true }),
          contactLinkLabel: fields.text({ label: 'Contact link label' }),
          backgroundImage: mediaImage(existingImagePaths, 'Contact background image'),
        }, { label: 'Contact section', layout: [4, 8, 12, 12, 12] }),
        googleReviews: fields.object({
          eyebrow: fields.text({ label: 'Eyebrow' }),
          heading: fields.text({ label: 'Section heading' }),
          subtitle: fields.text({ label: 'Subtitle' }),
          reviewHeading: fields.text({ label: 'Empty-state heading' }),
          description: fields.text({ label: 'Empty-state description', multiline: true }),
          readLabel: fields.text({ label: 'Read reviews button label' }),
          listingUrl: fields.url({ label: 'Google Maps listing URL', description: 'Use the verified public Google Maps listing for Asgard Rinjani Trekking.' }),
          writeLabel: fields.text({ label: 'Leave a review button label' }),
          submissionUrl: fields.url({ label: 'Google review submission URL', description: 'Use the review link from the Asgard Google Business Profile.' }),
        }, { label: 'Google Reviews', layout: [4, 8, 12, 12, 12, 4, 8, 4, 8] }),
        seo: fields.object(seoFields(existingImagePaths), { label: 'SEO settings', layout: [12, 12, 12, 12] }),
      },
    }),
    contact: singleton({
      label: 'Contact and WhatsApp',
      path: 'src/content/cms/contact',
      schema: {
        businessName: fields.text({ label: 'Business information — Business name', description: 'Used across the website and wherever a supported message includes {businessName}.' }),
        address: fields.text({ label: 'Address', multiline: true }),
        phone: fields.text({ label: 'Display phone number', description: 'Shown on the website in the format entered here.' }),
        email: fields.text({
          label: 'Email address',
          validation: {
            isRequired: true,
            pattern: { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter an email address such as name@example.com.' },
          },
        }),
        homepageLocationLabel: fields.text({ label: 'Homepage location label' }),
        emailLabel: fields.text({ label: 'Email label' }),
        whatsappLabel: fields.text({ label: 'WhatsApp label' }),
        whatsappNumber: fields.text({
          label: 'WhatsApp settings — International number',
          description: 'Include the country code. Common separators and a leading plus sign are allowed.',
          validation: {
            isRequired: true,
            pattern: {
              regex: /^[+\s().-]*[1-9](?:[+\s().-]*\d){6,14}[+\s().-]*$/,
              message: 'Enter an international number with 7 to 15 digits, including the country code.',
            },
          },
        }),
        whatsappDefaultMessage: fields.text({ label: 'Enquiry message', description: businessNamePlaceholder, multiline: true }),
        whatsappBookingMessage: fields.text({ label: 'Header and floating button message', description: businessNamePlaceholder, multiline: true }),
        whatsappBookingLabel: fields.text({ label: 'WhatsApp booking link label' }),
        whatsappFloatingLabel: fields.text({ label: 'Floating WhatsApp button label' }),
        footerBrandHeading: fields.text({ label: 'Footer settings — Brand heading' }),
        footerBrandDescription: fields.text({ label: 'Footer brand description', description: businessNamePlaceholder, multiline: true }),
        footerNavigationHeading: fields.text({ label: 'Footer navigation heading' }),
        footerContactHeading: fields.text({ label: 'Footer contact heading' }),
        footerLocationLabel: fields.text({ label: 'Footer location label' }),
        footerPopularTreksHeading: fields.text({ label: 'Footer popular treks heading' }),
      },
    }),
    booking: singleton({
      label: 'Shared booking copy',
      path: 'src/content/cms/booking',
      schema: {
        packageCardKicker: fields.text({ label: 'Booking card — Kicker' }),
        groupPrivateText: fields.text({ label: 'Group and private booking text', multiline: true }),
        bookingCardNote: fields.text({ label: 'Booking card note', multiline: true }),
        trekOnly: fields.object({
          label: fields.text({ label: 'Trek Only label' }),
          description: fields.text({ label: 'Trek Only description', multiline: true }),
        }, { label: 'Booking options — Trek Only', layout: [12, 12] }),
        trekTransportation: fields.object({
          label: fields.text({ label: 'Trek + Transportation label' }),
          description: fields.text({ label: 'Trek + Transportation description', multiline: true }),
        }, { label: 'Booking options — Trek + Transportation', layout: [12, 12] }),
        recommendedLabel: fields.text({ label: 'Recommended option label' }),
        optionLegend: fields.text({ label: 'Booking options — Form legend' }),
        priceText: fields.text({ label: 'Pricing information — Display text' }),
        priceUnit: fields.text({ label: 'Shared price unit' }),
        listingBookCta: fields.text({ label: 'Booking buttons — Homepage package card' }),
        viewOptionsCta: fields.text({ label: 'View tour options button' }),
        checkAvailabilityCta: fields.text({ label: 'Check availability button' }),
        dialogTitle: fields.text({ label: 'Booking dialog — Title' }),
        closeDialogLabel: fields.text({ label: 'Close dialog accessible label' }),
        packageStepLabel: fields.text({ label: 'Package step label' }),
        travelerStepLabel: fields.text({ label: 'Traveler step label' }),
        paymentStepLabel: fields.text({ label: 'Payment step label' }),
        packageStepHeading: fields.text({ label: 'Package selection — Heading' }),
        packageSelectLabel: fields.text({ label: 'Package select label' }),
        packageSelectPlaceholder: fields.text({ label: 'Package select placeholder' }),
        departureDateLabel: fields.text({ label: 'Departure date label' }),
        participantsLabel: fields.text({ label: 'Participants label' }),
        travelerStepHeading: fields.text({ label: 'Traveler information — Heading' }),
        fullNameLabel: fields.text({ label: 'Full name label' }),
        fullNamePlaceholder: fields.text({ label: 'Full name placeholder' }),
        emailLabel: fields.text({ label: 'Email label' }),
        emailPlaceholder: fields.text({ label: 'Email placeholder' }),
        countryLabel: fields.text({ label: 'Country label' }),
        countryPlaceholder: fields.text({ label: 'Country placeholder' }),
        paymentStepHeading: fields.text({ label: 'Payment and review — Heading' }),
        paymentNotice: fields.text({ label: 'Payment notice', multiline: true }),
        whatsappNotice: fields.text({ label: 'WhatsApp notice', multiline: true }),
        whatsappIntro: fields.text({
          label: 'WhatsApp messages — Booking introduction',
          description: businessNamePlaceholder,
          multiline: true,
        }),
        whatsappClosing: fields.text({ label: 'Booking message closing', description: 'Appears after the traveler and trip details.', multiline: true }),
        backCta: fields.text({ label: 'Navigation buttons — Back' }),
        continueCta: fields.text({ label: 'Continue button' }),
        submitCta: fields.text({ label: 'Submit booking button' }),
        summaryHeading: fields.text({ label: 'Booking summary — Heading' }),
        summaryPackagePlaceholder: fields.text({ label: 'Summary package placeholder' }),
        summaryDurationLabel: fields.text({ label: 'Summary duration label' }),
        summaryDepartureLabel: fields.text({ label: 'Summary departure label' }),
        summaryTravelersLabel: fields.text({ label: 'Summary travelers label' }),
        summaryOptionLabel: fields.text({ label: 'Summary option label' }),
        summaryTotalLabel: fields.text({ label: 'Summary total label' }),
        summaryNoPriceNote: fields.text({ label: 'Summary price note', multiline: true }),
      },
    }),
  },
  collections: {
    packages: collection({
      label: 'Trekking packages',
      path: 'src/content/cms/packages/*/',
      slugField: 'slug',
      columns: ['slug', 'title', 'bookingId'],
      schema: {
        slug: fields.slug({
          name: { label: 'Package information — CMS record name' },
          slug: {
            label: 'Stable route identifier',
            description: 'Use one of the six existing identifiers. Do not change published routes.',
            validation: {
              pattern: {
                regex: packageSlugPattern,
                message: 'Use one of the six existing package route identifiers.',
              },
            },
          },
        }),
        title: fields.text({ label: 'Full package title', description: 'Used for the package title on the website.' }),
        breadcrumbLabel: fields.text({ label: 'Breadcrumb display label' }),
        listingCard: fields.object({
          title: fields.text({ label: 'Listing card title' }),
          description: fields.text({ label: 'Listing card description', multiline: true }),
          route: fields.text({ label: 'Listing card route' }),
          duration: fields.text({ label: 'Listing card duration' }),
          difficulty: fields.text({ label: 'Listing card difficulty', description: 'Package difficulty shown on the homepage card and in the package booking panel.' }),
          image: mediaImage(existingImagePaths, 'Listing card image'),
          imageAlt: fields.text({ label: 'Listing card image alt text' }),
        }, { label: 'Homepage listing card', layout: [12, 12, 6, 3, 3, 12, 12], description: 'Shown in the homepage package grid when this package is featured.' }),
        pricing: fields.object({
          trekOnly: servicePricing('Trek Only'),
          trekAndTransportation: servicePricing('Trek & Transportation'),
        }, { label: 'Pricing', description: 'Starting prices use the lowest applicable service rate. Trek Only starts at one participant and Trek & Transportation starts at two. The homepage uses Trek Only.' }),
        heroHeading: fields.text({ label: 'Hero and slideshow — Heading' }),
        heroRoute: fields.text({ label: 'Hero route line', description: 'The route shown below the public hero heading.' }),
        bookingSummary: fields.object({
          trailTransfers: fields.text({ label: 'Booking sidebar — Trail transfers' }),
          meetingPoint: fields.text({ label: 'Booking sidebar — Meeting point' }),
        }, { label: 'Booking sidebar summary' }),
        subtitle: fields.text({ label: 'Hero subtitle', multiline: true }),
        note: fields.text({ label: 'Hero note', multiline: true }),
        heroMedia: fields.object({
          image: mediaImage(existingImagePaths, 'Hero image'),
          alt: fields.text({ label: 'Hero image alt text' }),
        }, { label: 'Opening slideshow image', layout: [12, 12], description: 'This image opens the package gallery. Edit the remaining photos in Gallery.' }),
        overview: fields.object({
          eyebrow: fields.text({ label: 'Eyebrow' }),
          heading: fields.text({ label: 'Heading', description: headingFormatting }),
          content: richText('Overview copy'),
        }, { label: 'Journey overview', layout: [4, 8, 12] }),
        highlightsPresentation: fields.object({
          eyebrow: fields.text({ label: 'Highlights eyebrow' }),
          heading: fields.text({ label: 'Highlights heading' }),
        }, { label: 'Journey highlights section', layout: [4, 8] }),
        highlights: fields.array(
          fields.text({ label: 'Highlight', multiline: true }),
          { label: 'Highlights', itemLabel: (props) => textItemLabel(props, 'Highlight') },
        ),
        details: fields.array(
          fields.object({
            label: fields.text({ label: 'Fact label' }),
            value: fields.text({ label: 'Fact value', multiline: true }),
          }, { layout: [4, 8] }),
          { label: 'Trekking facts', description: 'Facts shown in the package overview. The booking panel uses Duration and Starting point from these facts and reads Difficulty from Listing card difficulty.', itemLabel: (props) => itemLabel(props, ['label', 'value'], 'Package fact') },
        ),
        itineraryPresentation: fields.object({
          eyebrow: fields.text({ label: 'Itinerary eyebrow' }),
          heading: fields.text({ label: 'Itinerary heading' }),
          introduction: fields.text({ label: 'Itinerary introduction', multiline: true }),
          timelineHeading: fields.text({ label: 'Timeline heading' }),
        }, { label: 'Day-by-day itinerary section', layout: [4, 8, 12, 12] }),
        itinerary: fields.array(
          fields.object({
            day: fields.text({ label: 'Day identifier', description: 'Use the existing format, such as Day 0 or Day 1.' }),
            title: fields.text({ label: 'Day title' }),
            introduction: richText('Day introduction'),
            arrival: fields.object({
              pickupSchedule: fields.array(
                fields.object({
                  location: fields.text({ label: 'Pickup location' }),
                  time: fields.text({ label: 'Time and details' }),
                }, { layout: [5, 7] }),
                { label: 'Pickup schedule', itemLabel: (props) => itemLabel(props, ['location', 'time'], 'Pickup') },
              ),
              transferTimes: fields.array(
                fields.object({
                  location: fields.text({ label: 'Location' }),
                  time: fields.text({ label: 'Estimated transfer time' }),
                }, { layout: [6, 6] }),
                { label: 'Estimated transfer times', itemLabel: (props) => itemLabel(props, ['location', 'time'], 'Transfer') },
              ),
              recommendation: richText('Arrival recommendation'),
              accommodation: richText('Pre-trek accommodation and briefing'),
            }, { label: 'Transportation and pickup', description: 'Use the arrival fields in Day 0 for pickup times, transfers, accommodation and briefing.' }),
            paragraphs: fields.array(
              richText('Itinerary paragraph'),
              {
                label: 'Narrative itinerary paragraphs, in display order',
                description: 'Use for packages whose existing day content is authored as separate narrative paragraphs. Preserve paragraph order and inline emphasis.',
                itemLabel: (props) => textItemLabel(props, 'Itinerary paragraph'),
              },
            ),
            timeline: fields.array(
              fields.object({
                time: fields.text({ label: 'Timeline time or sequence' }),
                description: richText('Timeline description'),
              }),
              {
                label: 'Structured itinerary timeline, in display order',
                description: 'Use when the source page has independent time and description entries. Do not duplicate the authoritative formatted detail entries here.',
                itemLabel: (props) => itemLabel(props, ['time', 'description'], 'Timeline entry'),
              },
            ),
            detailEntries: fields.array(
              fields.text({
                label: 'Formatted itinerary detail entry',
                multiline: true,
              }),
              {
                label: 'Authoritative itinerary details, in display order',
                description: 'Preserve each complete source entry verbatim, including the exact " · " separator. The public renderer uses the text before that separator as a bold prefix. Facts embedded here are authoritative; do not duplicate them in separate day fields.',
                itemLabel: (props) => textItemLabel(props, 'Itinerary detail'),
              },
            ),
            summaryFacts: fields.array(
              fields.object({
                label: fields.text({ label: 'Summary fact label or full source string', multiline: true }),
                value: fields.text({ label: 'Summary fact value', multiline: true }),
              }),
              {
                label: 'Independent day summary facts',
                description: 'For source summary strings, preserve the entire string in label and leave value empty. Use label/value separately only when the source already has that structure.',
                itemLabel: (props) => itemLabel(props, ['label', 'value'], 'Day summary fact'),
              },
            ),
            routeStops: fields.array(
              fields.object({
                name: fields.text({ label: 'Stop name' }),
                detail: fields.text({ label: 'Stop details' }),
              }),
              { label: 'Route stops', itemLabel: (props) => itemLabel(props, ['name'], 'Route stop') },
            ),
          }, { layout: [4, 8, 12, 12, 12, 12, 12, 12, 12] }),
          { label: 'Itinerary days', description: 'Open a day to edit its copy, route stops or timing. Day 0 contains transportation and pickup.', itemLabel: (props) => itemLabel(props, ['day', 'title'], 'Itinerary day') },
        ),
        itineraryTimingNote: fields.object({
          heading: fields.text({ label: 'Itinerary timing note heading' }),
          paragraphs: fields.array(richText('Timing note paragraph'), { label: 'Formatted timing note paragraphs', itemLabel: (props) => textItemLabel(props, 'Timing paragraph') }),
          items: fields.array(
            fields.text({ label: 'Itinerary timing note', multiline: true }),
            { label: 'Itinerary timing notes, in display order', itemLabel: (props) => textItemLabel(props, 'Timing note') },
          ),
        }, { label: 'Itinerary timing and important notes', layout: [12, 12, 12] }),
        facilitiesPresentation: fields.object({
          inclusionsEyebrow: fields.text({ label: 'Inclusions eyebrow' }),
          inclusionsHeading: fields.text({ label: 'Inclusions heading' }),
          inclusionsIntroduction: fields.text({ label: 'Inclusions introduction', multiline: true }),
          exclusionsEyebrow: fields.text({ label: 'Exclusions eyebrow' }),
          exclusionsHeading: fields.text({ label: 'Exclusions heading' }),
          exclusionsIntroduction: fields.text({ label: 'Exclusions introduction', multiline: true }),
        }, { label: 'Inclusions and exclusions section', layout: [4, 8, 12, 4, 8, 12] }),
        inclusionNote: richText('Inclusion and transfer note'),
        inclusionGroups: fields.array(
          fields.object({
            title: fields.text({ label: 'Group title' }),
            items: fields.array(
              fields.text({ label: 'Included item', multiline: true }),
              { label: 'Items', itemLabel: (props) => textItemLabel(props, 'Included item') },
            ),
          }),
          { label: 'Grouped inclusions', description: 'Camping equipment and complimentary equipment belong in their existing groups.', itemLabel: (props) => itemLabel(props, ['title'], 'Inclusion group') },
        ),
        exclusionGroups: fields.array(
          fields.object({
            title: fields.text({ label: 'Group title' }),
            items: fields.array(
              fields.text({ label: 'Excluded item', multiline: true }),
              { label: 'Items', itemLabel: (props) => textItemLabel(props, 'Excluded item') },
            ),
          }),
          { label: 'Grouped exclusions', description: 'Personal trekking equipment belongs in its existing group when applicable.', itemLabel: (props) => itemLabel(props, ['title'], 'Exclusion group') },
        ),
        additionalInformationPresentation: fields.object({
          eyebrow: fields.text({ label: 'Additional information eyebrow' }),
          heading: fields.text({ label: 'Additional information heading' }),
          introduction: fields.text({ label: 'Additional information introduction', multiline: true }),
        }, { label: 'Important and additional information section', layout: [4, 8, 12] }),
        additionalInformation: fields.array(
          fields.object({
            heading: fields.text({ label: 'Section heading' }),
            content: richText('Section content'),
          }),
          { label: 'Additional information articles', description: 'Open the relevant article to edit guest information, including Free Trekking Equipment where present.', itemLabel: (props) => itemLabel(props, ['heading'], 'Information article') },
        ),
        faqPresentation: fields.object({
          eyebrow: fields.text({ label: 'FAQ eyebrow' }),
          heading: fields.text({ label: 'FAQ heading' }),
          introduction: fields.text({ label: 'FAQ introduction', multiline: true }),
        }, { label: 'FAQ section', layout: [4, 8, 12] }),
        faq: fields.array(
          fields.object({
            question: fields.text({ label: 'Question' }),
            answer: richText('Answer'),
          }),
          { label: 'FAQs', itemLabel: (props) => itemLabel(props, ['question'], 'FAQ') },
        ),
        routeShowcase: fields.object({
          eyebrow: fields.text({ label: 'Route showcase eyebrow' }),
          heading: fields.text({ label: 'Route showcase heading' }),
          description: fields.text({ label: 'Route showcase description', multiline: true }),
          supportingText: fields.text({ label: 'Route showcase supporting sentence', multiline: true }),
        }, { label: 'Route map section', layout: [4, 8, 12, 12] }),
        routeMap: fields.object({
          image: mediaImage(existingImagePaths, 'Route map', 'routeMap'),
          alt: fields.text({ label: 'Map alt text' }),
          caption: fields.text({ label: 'Map caption' }),
        }, { label: 'Route map image', layout: [12, 12, 12] }),
        galleryHeading: fields.text({ label: 'Gallery — Heading' }),
        galleryDescription: fields.text({ label: 'Gallery description', multiline: true }),
        gallery: fields.array(
          fields.object({
            image: mediaImage(existingImagePaths, 'Gallery image', 'gallery'),
            alt: fields.text({ label: 'Alt text' }),
            caption: fields.text({ label: 'Caption' }),
          }, { layout: [12, 12, 12] }),
          { label: 'Gallery images', description: 'These appear after the opening image. Drag to change their display order. Captions are editor references for package galleries.', itemLabel: (props) => itemLabel(props, ['alt', 'caption'], 'Gallery image') },
        ),
        bookingId: fields.text({
          label: 'Stable booking identifier',
          description: 'Keep the identifier aligned with the existing booking option and data-booking-package value.',
          validation: {
            isRequired: true,
            pattern: {
              regex: bookingIdPattern,
              message: 'Use one of the six existing booking identifiers.',
            },
          },
        }),
        bookingPresentation: fields.object({
          title: fields.text({ label: 'Booking title' }),
          route: fields.text({ label: 'Booking route' }),
          duration: fields.text({ label: 'Booking duration' }),
          image: mediaImage(existingImagePaths, 'Booking image'),
        }, { label: 'Booking information — Package selection', layout: [12, 8, 4, 12], description: 'Shown in the booking dialog when this package is selected. Shared labels live in Shared booking copy.' }),
        footerCard: fields.object({
          featured: fields.checkbox({
            label: 'Show in popular footer treks',
            defaultValue: false,
          }),
          order: fields.integer({ label: 'Footer display order' }),
          title: fields.text({ label: 'Footer card title' }),
          description: fields.text({ label: 'Footer card description', multiline: true }),
          image: mediaImage(existingImagePaths, 'Footer card image'),
        }, { label: 'Popular Treks footer card', layout: [8, 4, 12, 12, 12], description: 'The footer shows featured packages in ascending display order.' }),
        seo: fields.object(seoFields(existingImagePaths), { label: 'SEO settings', layout: [12, 12, 12, 12] }),
      },
    }),
  },
});

export default createKeystaticConfig(existingImagePaths);

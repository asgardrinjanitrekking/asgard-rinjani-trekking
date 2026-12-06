export const minimumUsdPrice = 0.01;
export const minimumParticipants = { trekOnly: 1, trekAndTransportation: 2 } as const;

type ServicePrices = {
  oneParticipant?: number | null;
  twoParticipants?: number | null;
  threeParticipants?: number | null;
  fourParticipants?: number | null;
};

type PackagePricing = {
  trekOnly?: ServicePrices;
  trekAndTransportation?: ServicePrices;
};

function validPrice(price?: number | null): number | undefined {
  return typeof price === "number" && Number.isFinite(price) && price >= minimumUsdPrice ? price : undefined;
}

function lowestPrice(prices: ServicePrices | undefined, minimum: number): number | undefined {
  const basePrice = validPrice(prices?.oneParticipant);
  const groupPrices = [basePrice, prices?.twoParticipants, prices?.threeParticipants, prices?.fourParticipants];
  const validPrices = groupPrices
    .slice(minimum - 1)
    .map(price => validPrice(price) ?? basePrice)
    .filter(price => price !== undefined);
  return validPrices.length ? Math.min(...validPrices) : undefined;
}

export function getStartingPrices(pricing?: PackagePricing) {
  return {
    trekOnly: lowestPrice(pricing?.trekOnly, minimumParticipants.trekOnly),
    trekAndTransportation: lowestPrice(pricing?.trekAndTransportation, minimumParticipants.trekAndTransportation),
  };
}

export type StartingPrices = ReturnType<typeof getStartingPrices>;

const compactUsd = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
});
const standardUsd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatUsdPrice(price: number, compact = false): string {
  return (compact && Number.isInteger(price) ? compactUsd : standardUsd).format(price);
}

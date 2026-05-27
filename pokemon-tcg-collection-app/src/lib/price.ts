import type { TcgCard } from "./types";

export function getMarketPrice(card: TcgCard): number {
  const prices = card.tcgplayer?.prices;
  if (prices) {
    const preferred = [
      prices.holofoil?.market,
      prices.normal?.market,
      prices.reverseHolofoil?.market,
      prices["1stEditionHolofoil"]?.market,
      prices["1stEditionNormal"]?.market,
    ].find((value) => typeof value === "number");

    if (preferred) return preferred;
  }

  const cardmarketPrice = card.cardmarket?.prices?.trendPrice;
  return typeof cardmarketPrice === "number" ? cardmarketPrice : 0;
}

export function currency(value: number, currencyCode = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 2,
  }).format(value || 0);
}

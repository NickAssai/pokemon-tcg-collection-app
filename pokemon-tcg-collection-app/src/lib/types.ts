export type TcgSet = {
  id: string;
  name: string;
  series: string;
  printedTotal: number;
  total: number;
  releaseDate: string;
  images?: {
    symbol?: string;
    logo?: string;
  };
};

export type TcgCard = {
  id: string;
  name: string;
  supertype?: string;
  subtypes?: string[];
  hp?: string;
  types?: string[];
  set: TcgSet;
  number: string;
  artist?: string;
  rarity?: string;
  nationalPokedexNumbers?: number[];
  images: {
    small: string;
    large: string;
  };
  tcgplayer?: {
    url?: string;
    updatedAt?: string;
    prices?: Record<string, {
      low?: number;
      mid?: number;
      high?: number;
      market?: number;
      directLow?: number;
    }>;
  };
  cardmarket?: {
    url?: string;
    updatedAt?: string;
    prices?: {
      averageSellPrice?: number;
      lowPrice?: number;
      trendPrice?: number;
    };
  };
};

export type PokemonVisual = {
  id: number;
  name: string;
  types: string[];
  height: number;
  weight: number;
  artwork: string | null;
  shinyArtwork: string | null;
  sprite: string | null;
};

export type CollectionItem = {
  cardId: string;
  quantity: number;
  condition: "Mint" | "Near Mint" | "Excellent" | "Good" | "Played";
  note?: string;
};

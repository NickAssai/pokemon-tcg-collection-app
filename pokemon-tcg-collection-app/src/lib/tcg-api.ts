const TCG_API_BASE = "https://api.pokemontcg.io/v2";

export async function tcgFetch(path: string) {
  const headers: HeadersInit = {};

  if (process.env.POKEMON_TCG_API_KEY) {
    headers["X-Api-Key"] = process.env.POKEMON_TCG_API_KEY;
  }

  const response = await fetch(`${TCG_API_BASE}${path}`, {
    headers,
    next: { revalidate: 60 * 60 * 6 },
  });

  if (!response.ok) {
    return Response.json(
      { error: `Pokémon TCG API error: ${response.status}` },
      { status: response.status }
    );
  }

  return Response.json(await response.json());
}

export function buildCardQuery(params: URLSearchParams) {
  const queryParts: string[] = [];
  const search = params.get("search")?.trim();
  const setId = params.get("setId")?.trim();
  const series = params.get("series")?.trim();
  const rarity = params.get("rarity")?.trim();
  const subtype = params.get("subtype")?.trim();
  const generation = params.get("generation")?.trim();
  const artMode = params.get("artMode")?.trim();

  if (search) queryParts.push(`name:${escapeLucene(search)}*`);
  if (setId) queryParts.push(`set.id:${escapeLucene(setId)}`);
  if (series && series !== "All" && series !== "all") queryParts.push(`set.series:"${series}"`);
  if (rarity && rarity !== "All" && rarity !== "all") queryParts.push(`rarity:"${rarity}"`);
  if (subtype && subtype !== "All" && subtype !== "all") queryParts.push(`subtypes:"${subtype}"`);
  if (artMode === "fullart") {
    queryParts.push(
      `(rarity:"Ultra Rare" OR rarity:"Illustration Rare" OR rarity:"Special Illustration Rare" OR rarity:"Rare Secret" OR rarity:"Rare Rainbow" OR rarity:"Rare Shiny" OR rarity:"Rare Shiny GX")`
    );
  }
  if (generation && generation !== "all") {
    const range = generationToPokedexRange(generation);
    if (range) queryParts.push(`nationalPokedexNumbers:[${range[0]} TO ${range[1]}]`);
  }

  return queryParts.join(" ");
}

function escapeLucene(value: string) {
  return value.replace(/[+\-!(){}[\]^"~*?:\\/]/g, "\\$&");
}

function generationToPokedexRange(generation: string): [number, number] | null {
  const map: Record<string, [number, number]> = {
    gen1: [1, 151],
    gen2: [152, 251],
    gen3: [252, 386],
    gen4: [387, 493],
    gen5: [494, 649],
    gen6: [650, 721],
    gen7: [722, 809],
    gen8: [810, 905],
    gen9: [906, 1025],
  };

  return map[generation] ?? null;
}

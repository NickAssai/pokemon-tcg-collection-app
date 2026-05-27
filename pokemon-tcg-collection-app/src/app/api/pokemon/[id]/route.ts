import type { PokemonVisual } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`, {
    next: { revalidate: 60 * 60 * 24 },
  });

  if (!response.ok) {
    return Response.json({ error: `PokeAPI error: ${response.status}` }, { status: response.status });
  }

  const pokemon = await response.json();
  const visual: PokemonVisual = {
    id: pokemon.id,
    name: pokemon.name,
    types: pokemon.types?.map((entry: { type: { name: string } }) => entry.type.name) ?? [],
    height: pokemon.height,
    weight: pokemon.weight,
    artwork: pokemon.sprites?.other?.["official-artwork"]?.front_default ?? null,
    shinyArtwork: pokemon.sprites?.other?.["official-artwork"]?.front_shiny ?? null,
    sprite: pokemon.sprites?.front_default ?? null,
  };

  return Response.json({ data: visual });
}

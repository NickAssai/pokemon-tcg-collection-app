import { buildCardQuery, tcgFetch } from "@/lib/tcg-api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = searchParams.get("page") || "1";
  const pageSize = searchParams.get("pageSize") || "24";
  const orderBy = searchParams.get("orderBy") || "set.releaseDate,number";
  const q = buildCardQuery(searchParams);

  const upstream = new URLSearchParams({
    page,
    pageSize,
    orderBy,
  });

  if (q) upstream.set("q", q);

  return tcgFetch(`/cards?${upstream.toString()}`);
}

import { tcgFetch } from "@/lib/tcg-api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const series = searchParams.get("series")?.trim();
  const page = searchParams.get("page") || "1";
  const pageSize = searchParams.get("pageSize") || "250";

  const upstream = new URLSearchParams({
    page,
    pageSize,
    orderBy: "-releaseDate",
  });

  if (series && series !== "All") {
    upstream.set("q", `series:"${series}"`);
  }

  return tcgFetch(`/sets?${upstream.toString()}`);
}

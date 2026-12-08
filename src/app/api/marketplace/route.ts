import { getListings, getMarketplaceMeta, getMarketplaceStats } from "@/lib/marketplace";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const [items, meta, stats] = await Promise.all([
      getListings({
        category: searchParams.get("category") ?? undefined,
        partner: searchParams.get("partner") ?? undefined,
        kind: searchParams.get("kind") ?? undefined,
        level: searchParams.get("level") ?? undefined,
        q: searchParams.get("q") ?? undefined,
        sort: (searchParams.get("sort") as "popular" | "rating" | "newest" | "price" | null) ?? undefined,
        limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : undefined,
      }),
      getMarketplaceMeta(),
      getMarketplaceStats(),
    ]);
    return Response.json({ ok: true, listings: items, ...meta, stats });
  } catch (error) {
    return Response.json({ ok: false, error: error instanceof Error ? error.message : "Failed" }, { status: 500 });
  }
}

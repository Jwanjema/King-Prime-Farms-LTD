import { CatalogUnavailableError, searchProducts } from "@/lib/campdavid/catalog";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  if (!query.trim()) return Response.json([]);
  try {
    const products = await searchProducts(query);
    return Response.json(products);
  } catch (error) {
    if (!(error instanceof CatalogUnavailableError)) throw error;
    return Response.json({ message: error.message }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

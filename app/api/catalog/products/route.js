import { CatalogUnavailableError, getCategoryProducts } from "@/lib/campdavid/catalog";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("category_id") || "all";
  try {
    const products = await getCategoryProducts(categoryId);
    return Response.json(products);
  } catch (error) {
    if (!(error instanceof CatalogUnavailableError)) throw error;
    return Response.json({ message: error.message }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

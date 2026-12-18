import Image from "next/image";
import CategoryFilterGrid from "@/components/CategoryFilterGrid";
import SectionHead from "@/components/SectionHead";
import CutTiles from "@/components/CutTiles";
import { CatalogUnavailableError, getCategories, getCategoryProducts } from "@/lib/campdavid/catalog";

export const metadata = { title: "Shop premium beef" };
export const revalidate = 60;

export default async function Products() {
  let categories = [], products = [], catalogError = null;
  try {
    [categories, products] = await Promise.all([getCategories(), getCategoryProducts("all")]);
  } catch (error) {
    if (!(error instanceof CatalogUnavailableError)) throw error;
    catalogError = error.message;
  }
  return (
    <>
      <div className="page-hero" style={{ position: "relative", overflow: "hidden" }}>
        <Image src="/images/products-hero.jpg" alt="" fill priority sizes="100vw" style={{ objectFit: "cover", zIndex: 0 }} />
        <div className="page-hero-veil" />
        <div className="wrap" style={{ position: "relative", zIndex: 2 }}>
          <div className="eyebrow tag">The cuts</div>
          <h1>Premium meat products</h1>
          <p className="lead">
            Browse our cuts and order straight from this site — pickup or delivery. Wholesale
            volumes welcome via enquiry.
          </p>
        </div>
      </div>

      <section style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <SectionHead
            eyebrow="Butcher's picks"
            title="Know your cuts"
            sub="Tap a cut family to see what's ready to order right now."
          />
          <CutTiles />
        </div>
      </section>

      <section style={{ paddingTop: 40 }}>
        <div className="wrap">
          <SectionHead
            eyebrow="Retail & wholesale"
            title="The catalogue"
            sub="Prices are indicative per kg; final weight is confirmed at packing."
          />
          <CategoryFilterGrid categories={categories} initialProducts={products} initialError={catalogError} />
        </div>
      </section>
    </>
  );
}

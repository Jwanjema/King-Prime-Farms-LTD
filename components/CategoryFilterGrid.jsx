"use client";
import { useRef, useState } from "react";
import ProductCard from "@/components/ProductCard";

export default function CategoryFilterGrid({ categories, initialProducts, initialError = null }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [products, setProducts] = useState(initialProducts);
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState(initialError);
  const requestId = useRef(0);

  async function selectCategory(categoryId) {
    const id = ++requestId.current;
    setActiveCategory(categoryId);
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/catalog/products?category_id=${encodeURIComponent(categoryId)}`);
      const data = await res.json();
      if (!res.ok || !Array.isArray(data)) throw new Error(data?.message || "We could not load the catalogue. Please try again.");
      if (id === requestId.current) setProducts(data);
    } catch (err) {
      if (id === requestId.current) setError(err.message || "We could not load the catalogue. Please try again.");
    } finally {
      if (id === requestId.current) setPending(false);
    }
  }

  return (
    <>
      <div className="tab-row" style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 28 }}>
        <button
          type="button"
          onClick={() => selectCategory("all")}
          className={`btn btn-sm ${activeCategory === "all" ? "btn-beef" : "btn-outline-dark"}`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => selectCategory(c.id)}
            className={`btn btn-sm ${activeCategory === c.id ? "btn-beef" : "btn-outline-dark"}`}
          >
            {c.short_name || c.name}
          </button>
        ))}
      </div>
      {isPending && <p role="status">Loading products...</p>}
      {error && (
        <div role="alert" style={{ marginBottom: 24 }}>
          <p style={{ marginBottom: 14 }}>{error}</p>
          <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => selectCategory(activeCategory)} disabled={isPending}>Try again</button>
        </div>
      )}
      {!error && <div className="grid-4" aria-busy={isPending} style={{ opacity: isPending ? 0.6 : 1, transition: "opacity .15s" }}>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>}
      {!error && !isPending && products.length === 0 && <p>No products in this category yet.</p>}
    </>
  );
}

"use client";

import Link from "next/link";

export default function ProductError({ reset }) {
  return (
    <section>
      <div className="wrap">
        <h1>We could not load the shop</h1>
        <p style={{ margin: "20px 0", maxWidth: 560 }} role="alert">
          Our shop service is temporarily unavailable. Please try again shortly, or contact us for help with your order.
        </p>
        <div className="btn-row">
          <button type="button" className="btn btn-gold" onClick={reset}>Try again</button>
          <Link href="/contact" className="btn btn-outline-dark">Contact us</Link>
        </div>
      </div>
    </section>
  );
}

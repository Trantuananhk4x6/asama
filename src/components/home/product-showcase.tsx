"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { Category, Product } from "@/db/schema";
import { ProductCard } from "@/components/product/product-card";

export function ProductShowcase({
  categories,
  products,
}: {
  categories: Category[];
  products: Product[];
}) {
  const [activeTab, setActiveTab] = useState<string>("all");

  const filtered =
    activeTab === "all"
      ? products
      : products.filter((p) => p.categorySlug === activeTab);

  return (
    <div>
      {/* Filter Pills */}
      <div className="mb-8 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className={`border-2 border-ink px-4 py-2 text-[13px] font-bold uppercase transition-colors cursor-pointer ${
            activeTab === "all" ? "bg-ink text-paper" : "bg-transparent hover:bg-hazard"
          }`}
        >
          Tất cả ({products.length})
        </button>
        {categories.map((cat) => {
          const count = products.filter((p) => p.categorySlug === cat.slug).length;
          if (count === 0) return null;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setActiveTab(cat.slug)}
              className={`border-2 border-ink px-4 py-2 text-[13px] font-bold uppercase transition-colors cursor-pointer ${
                activeTab === cat.slug ? "bg-ink text-paper" : "bg-transparent hover:bg-hazard"
              }`}
            >
              {cat.shortName} ({count})
            </button>
          );
        })}
      </div>

      {/* Animated Product Grid */}
      <motion.div
        layout
        className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"
      >
        {filtered.map((product) => (
          <motion.div
            key={product.slug}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ProductCard product={product} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

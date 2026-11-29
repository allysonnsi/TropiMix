"use client";

import { useEffect, useState } from "react";
import { Check, Plus } from "lucide-react";
import { DishOrbitCarousel } from "@/components/ui/dish-orbit-carousel";
import { getFoodIllustration } from "@/components/ui/foodImages";
import { ActionLink, SectionHeading, Skeleton } from "@/components/ui/Primitives";
import { fetchProducts } from "@/lib/data/catalog";
import { seedCategories } from "@/lib/data/seed-categories";
import { formatBRL } from "@/lib/utils/format";
import { useCart } from "@/hooks/useCart";
import type { Product } from "@/types";
import styles from "@/components/ui/dish-orbit-carousel.module.css";

const accents = ["#e6bd65", "#b6d0a6", "#edb69a", "#d4bdde", "#efd492", "#b0cfca"];

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const { addItem, lastAdded } = useCart();

  useEffect(() => {
    let active = true;
    fetchProducts()
      .then((all) => {
        if (active) setProducts(all.filter((product) => product.featured).slice(0, 6));
      })
      .catch(() => {
        if (active) setProducts([]);
      });
    return () => { active = false; };
  }, []);

  if (products?.length === 0) return null;

  return (
    <section className="featured-section tropi-container">
      <SectionHeading
        eyebrow="Seleção da casa"
        title="Destaques do cardápio"
        action={<ActionLink href="/cardapio" secondary>Ver cardápio</ActionLink>}
      />
      {products ? (
        <DishOrbitCarousel dishes={products.map((product, index) => ({
          id: product.id,
          title: product.name,
          category: seedCategories.find(({ slug }) => slug === product.category_slug)?.name ?? "Do cardápio",
          description: product.description,
          image: product.image_url || getFoodIllustration(product.name),
          accent: accents[index],
          action: (
            <div className={styles.purchase}>
              <strong className={styles.price}>{formatBRL(product.price)}</strong>
              <button
                type="button"
                className={styles.add}
                disabled={!product.available || product.price == null}
                onClick={() => addItem(product)}
              >
                {product.available && product.price != null && (
                  lastAdded === product.id ? <Check size={17} aria-hidden="true" /> : <Plus size={17} aria-hidden="true" />
                )}
                {!product.available ? "Indisponível" : product.price == null ? "Preço sob consulta" :
                  lastAdded === product.id ? "Adicionado" : "Adicionar ao carrinho"}
              </button>
            </div>
          ),
        }))} />
      ) : <Skeleton />}
    </section>
  );
}

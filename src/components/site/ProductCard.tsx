import { Link } from "@tanstack/react-router";
import { Package, Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/lib/cart";
import type { Product } from "@/lib/catalog";

export function ProductImage({
  product,
  className = "",
}: {
  product: Product;
  className?: string;
}) {
  return product.image ? (
    <img
      src={product.image}
      alt={product.name}
      loading="lazy"
      width={600}
      height={600}
      className={`aspect-square w-full object-contain ${className}`}
    />
  ) : (
    <div
      className={`grid aspect-square w-full place-items-center bg-surface text-muted-foreground ${className}`}
    >
      <Package className="size-14" aria-hidden />
      <span className="sr-only">Imagem indisponível</span>
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  return (
    <article className="group flex flex-col rounded-md border bg-card p-2.5 transition-shadow hover:shadow-md sm:p-3">
      <Link
        to="/produto/$slug"
        params={{ slug: product.slug }}
        className="block overflow-hidden rounded"
      >
        <ProductImage product={product} className="transition-transform group-hover:scale-105" />
      </Link>
      <h3 className="mt-3 line-clamp-2 min-h-[2.75rem] text-sm font-medium leading-snug text-foreground sm:text-[15px]">
        {product.name}
      </h3>
      <div className="mt-3 grid grid-cols-1 gap-2 min-[430px]:grid-cols-2">
        <Link
          to="/produto/$slug"
          params={{ slug: product.slug }}
          className="flex items-center justify-center rounded border border-primary px-2 py-2 text-center text-xs font-semibold uppercase tracking-wider whitespace-nowrap text-primary hover:bg-accent"
        >
          Ver mais
        </Link>
        <button
          onClick={() => {
            add(product);
            toast.success(`${product.name} adicionado ao pedido`);
          }}
          className="flex items-center justify-center gap-1 rounded bg-primary px-2 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap text-primary-foreground hover:bg-navy"
        >
          Adicionar <Plus className="size-3.5" />
        </button>
      </div>
    </article>
  );
}

import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { PAGE_SIZE, categories, filterProducts, findCategoryOrSub, type Sort } from "@/lib/catalog";
import { PageHero } from "./PageHero";
import { ProductCard } from "./ProductCard";

function paginationItems(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const selected = [...new Set([1, current - 1, current, current + 1, total])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const items: (number | null)[] = [];
  let previous = 0;
  for (const page of selected) {
    if (page - previous > 1) items.push(null);
    items.push(page);
    previous = page;
  }
  return items;
}

function CategoryList({
  open,
  onToggle,
}: {
  open: string | null;
  onToggle: (slug: string | null) => void;
}) {
  return (
    <ul className="divide-y">
      {categories.map((c) => {
        const isOpen = open === c.slug;
        return (
          <li key={c.slug}>
            <button
              aria-expanded={isOpen}
              onClick={() => onToggle(isOpen ? null : c.slug)}
              className="flex w-full items-center justify-between px-3 py-2.5 text-left font-medium hover:bg-accent"
            >
              {c.name}
              {isOpen ? <Minus className="size-4" /> : <Plus className="size-4" />}
            </button>
            {isOpen && (
              <ul className="bg-surface pb-2 text-sm">
                <li>
                  <Link
                    to="/produtos/$categoria"
                    params={{ categoria: c.slug }}
                    className="block px-5 py-1.5 font-semibold text-primary"
                  >
                    Ver tudo
                  </Link>
                </li>
                {c.subs.map((s) => (
                  <li key={s.slug}>
                    <Link
                      to="/produtos/$categoria"
                      params={{ categoria: s.slug }}
                      activeProps={{ className: "font-semibold text-primary" }}
                      className="block px-5 py-1.5 hover:text-primary"
                    >
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
      <li>
        <Link to="/produtos" className="block px-3 py-2.5 font-semibold text-primary">
          Todos os produtos
        </Link>
      </li>
    </ul>
  );
}

export function Catalog({
  slug,
  q,
  page = 1,
  sort = "padrao",
}: {
  slug?: string | undefined;
  q?: string | undefined;
  page?: number | undefined;
  sort?: string | undefined;
}) {
  const navigate = useNavigate();
  const found = slug ? findCategoryOrSub(slug) : null;
  const [open, setOpen] = useState<string | null>(found?.category.slug ?? null);
  const list = filterProducts({
    ...(slug ? { slug } : {}),
    ...(q ? { q } : {}),
    sort: sort as Sort,
  });
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const cur = Math.min(Math.max(1, page), pages);
  const shown = list.slice((cur - 1) * PAGE_SIZE, cur * PAGE_SIZE);
  const title = q
    ? `Resultados para "${q}"`
    : (found?.sub?.name ?? found?.category.name ?? "Todos os produtos");
  const go = (s: { page?: number; sort?: string }) => {
    const search = { ...(q ? { q } : {}), page: s.page ?? cur, sort: s.sort ?? sort };
    if (slug) void navigate({ to: "/produtos/$categoria", params: { categoria: slug }, search });
    else void navigate({ to: "/produtos", search });
  };
  const toggleCategory = (next: string | null) => setOpen(next);
  return (
    <>
      <PageHero title={title} crumb="Produtos" />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
        <details className="group mb-6 overflow-hidden rounded-md border bg-card md:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-3 font-semibold [&::-webkit-details-marker]:hidden">
            Filtrar por categorias
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="max-h-[60vh] overflow-auto border-t">
            <CategoryList open={open} onToggle={toggleCategory} />
          </div>
        </details>
        <div className="grid gap-8 md:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="hidden md:block">
            <h2 className="mb-3 text-lg font-bold">Categorias</h2>
            <div className="overflow-hidden rounded-md border">
              <CategoryList open={open} onToggle={toggleCategory} />
            </div>
          </aside>
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-muted-foreground">{list.length} produto(s)</p>
              <label className="flex items-center gap-2 text-sm">
                Ordenar por
                <select
                  value={sort}
                  onChange={(e) => go({ sort: e.target.value, page: 1 })}
                  className="max-w-full rounded-md border px-2 py-1.5 text-base"
                >
                  <option value="padrao">classificação padrão</option>
                  <option value="nome">nome</option>
                  <option value="recentes">mais recentes</option>
                </select>
              </label>
            </div>
            {shown.length === 0 ? (
              <p className="py-10 text-center text-muted-foreground">
                Nenhum produto encontrado nesta categoria. Fale conosco no WhatsApp para consultar
                disponibilidade.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                {shown.map((p) => (
                  <ProductCard key={p.slug} product={p} />
                ))}
              </div>
            )}
            {pages > 1 && (
              <nav aria-label="Paginação" className="mt-8 flex justify-center gap-1.5 sm:gap-2">
                {paginationItems(cur, pages).map((n, index) =>
                  n === null ? (
                    <span
                      key={`ellipsis-${index}`}
                      className="grid size-9 place-items-center sm:size-10"
                      aria-hidden
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={n}
                      aria-current={n === cur ? "page" : undefined}
                      onClick={() => go({ page: n })}
                      className={`size-9 rounded-full font-semibold sm:size-10 ${n === cur ? "bg-primary text-primary-foreground" : "border hover:bg-accent"}`}
                    >
                      {n}
                    </button>
                  ),
                )}
              </nav>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

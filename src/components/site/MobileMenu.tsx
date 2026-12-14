import { Link } from "@tanstack/react-router";
import { ChevronDown, Menu } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { categories, waLink } from "@/lib/catalog";
import { WhatsappIcon } from "./icons";
import { siteNav } from "./navigation";

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          className="grid size-10 place-items-center rounded-md text-navy hover:bg-accent md:hidden"
        >
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-[88vw] max-w-sm flex-col p-0">
        <SheetHeader className="border-b px-4 py-4 text-left">
          <SheetTitle className="text-navy">Menu</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <nav aria-label="Menu móvel">
            <ul className="space-y-1">
              {siteNav.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    activeOptions={{ exact: item.to === "/" }}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-2.5 font-semibold text-navy hover:bg-accent"
                    activeProps={{ className: "bg-accent text-primary" }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <details className="group mt-5 overflow-hidden rounded-md border">
            <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-3 font-semibold text-navy [&::-webkit-details-marker]:hidden">
              Categorias
              <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="max-h-[45vh] overflow-auto border-t py-1">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    to="/produtos/$categoria"
                    params={{ categoria: category.slug }}
                    onClick={() => setOpen(false)}
                    className="block px-3 py-2 text-sm font-medium hover:bg-accent"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/produtos"
                  onClick={() => setOpen(false)}
                  className="block border-t px-3 py-2 text-sm font-semibold text-primary hover:bg-accent"
                >
                  Todos os produtos
                </Link>
              </li>
            </ul>
          </details>
        </div>
        <div className="border-t p-4">
          <a
            href={waLink("Olá! Vim pelo site da Effer e gostaria de um orçamento.")}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-md bg-whatsapp px-4 py-3 text-sm font-semibold uppercase tracking-wider text-whatsapp-foreground"
          >
            <WhatsappIcon className="size-5" />
            Falar no WhatsApp
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}

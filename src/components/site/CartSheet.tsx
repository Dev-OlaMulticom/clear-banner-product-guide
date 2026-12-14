import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cartMessage, useCart } from "@/lib/cart";
import { waLink } from "@/lib/catalog";
import { WhatsappIcon } from "./icons";

export function CartSheet() {
  const { items, count, setQty, remove, clear } = useCart();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button
          aria-label={`Carrinho, ${count} itens`}
          className="relative grid size-10 place-items-center rounded-md text-navy hover:bg-accent"
        >
          <ShoppingCart className="size-5" />
          {count > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">
              {count}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-navy">Seu pedido</SheetTitle>
        </SheetHeader>
        {items.length === 0 ? (
          <p className="px-4 text-muted-foreground">
            Seu carrinho está vazio. Adicione produtos do catálogo para pedir uma cotação.
          </p>
        ) : (
          <>
            <ul className="flex-1 divide-y overflow-auto px-4">
              {items.map((i) => (
                <li
                  key={i.slug}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
                >
                  <span className="min-w-0 text-sm font-medium">{i.name}</span>
                  <div className="flex items-center gap-1">
                    <button
                      aria-label="Diminuir"
                      onClick={() => setQty(i.slug, i.qty - 1)}
                      className="grid size-8 place-items-center rounded border hover:bg-accent"
                    >
                      <Minus className="size-3" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{i.qty}</span>
                    <button
                      aria-label="Aumentar"
                      onClick={() => setQty(i.slug, i.qty + 1)}
                      className="grid size-8 place-items-center rounded border hover:bg-accent"
                    >
                      <Plus className="size-3" />
                    </button>
                    <button
                      aria-label="Remover"
                      onClick={() => remove(i.slug)}
                      className="grid size-8 place-items-center rounded text-destructive hover:bg-accent"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-2 border-t p-4">
              <a
                href={waLink(cartMessage(items))}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-md bg-whatsapp px-4 py-3 text-sm font-semibold uppercase tracking-wider text-whatsapp-foreground hover:opacity-90"
              >
                <WhatsappIcon className="size-5" /> Enviar pedido por WhatsApp
              </a>
              <button onClick={clear} className="w-full text-sm text-muted-foreground underline">
                Esvaziar carrinho
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

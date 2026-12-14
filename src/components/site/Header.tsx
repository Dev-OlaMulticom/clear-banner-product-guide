import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Mail, Menu, Search } from "lucide-react";
import { useState } from "react";
import { CONTACT, categories, waLink } from "@/lib/catalog";
import { CartSheet } from "./CartSheet";
import { MobileMenu } from "./MobileMenu";
import { Social } from "./Social";
import { WhatsappIcon } from "./icons";
import { siteNav } from "./navigation";

export function Header() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [catOpen, setCatOpen] = useState(false);

  return (
    <header className="relative top-0 z-40 bg-background shadow-sm md:sticky">
      <div className="bg-navy text-navy-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-1.5 text-sm sm:justify-end">
          <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-1.5 hover:underline">
            <Mail className="size-4" />
            {CONTACT.email}
          </a>
          <a
            href={waLink("Olá! Vim pelo site da Effer.")}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 font-semibold hover:underline"
          >
            <WhatsappIcon className="size-4" />
            {CONTACT.phoneDisplay}
          </a>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 px-4 py-3">
        <Link to="/" aria-label="Effer Comércio – início">
          <img src="/images/logo-effer.png" alt="Effer Comércio" className="h-12 w-auto sm:h-14" />
        </Link>
        <form
          role="search"
          className="hidden md:flex"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ to: "/produtos", search: q ? { q } : {} });
          }}
        >
          <label htmlFor="busca" className="sr-only">
            Pesquisar produtos
          </label>
          <input
            id="busca"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Faça sua pesquisa"
            className="min-w-0 flex-1 rounded-l-md border border-r-0 border-input px-4 py-2.5 text-base outline-hidden focus:border-primary"
          />
          <button className="flex items-center gap-2 rounded-r-md bg-primary px-5 text-sm font-semibold uppercase tracking-wider text-primary-foreground hover:bg-navy">
            Pesquisar <Search className="size-4" />
          </button>
        </form>
        <div className="flex items-center gap-1 justify-self-end">
          <CartSheet />
          <MobileMenu />
          <Social className="hidden lg:flex" />
        </div>
      </div>
      <nav className="hidden bg-primary text-primary-foreground md:block" aria-label="Principal">
        <div className="relative mx-auto flex max-w-7xl items-stretch px-4">
          <div className="relative">
            <button
              aria-expanded={catOpen}
              onClick={() => setCatOpen((o) => !o)}
              className="flex items-center gap-2 bg-navy px-4 py-3 text-sm font-semibold uppercase tracking-wider"
            >
              <Menu className="size-4" /> Categorias{" "}
              <ChevronDown
                className={`size-4 transition-transform ${catOpen ? "rotate-180" : ""}`}
              />
            </button>
            {catOpen && (
              <div className="absolute left-0 top-full z-50 max-h-[70vh] w-72 overflow-auto rounded-b-md border bg-popover py-2 text-popover-foreground shadow-lg">
                {categories.map((c) => (
                  <Link
                    key={c.slug}
                    to="/produtos/$categoria"
                    params={{ categoria: c.slug }}
                    onClick={() => setCatOpen(false)}
                    className="block px-4 py-2 text-sm font-medium hover:bg-accent"
                  >
                    {c.name}
                  </Link>
                ))}
                <Link
                  to="/produtos"
                  onClick={() => setCatOpen(false)}
                  className="block border-t px-4 py-2 text-sm font-semibold text-primary hover:bg-accent"
                >
                  Todos os produtos
                </Link>
              </div>
            )}
          </div>
          <ul className="flex flex-1 items-stretch justify-center overflow-x-auto">
            {siteNav.map((n) => (
              <li key={n.to} className="flex">
                <Link
                  to={n.to}
                  activeOptions={{ exact: n.to === "/" }}
                  className="flex items-center border-b-3 border-transparent px-5 text-sm font-semibold uppercase tracking-wider whitespace-nowrap hover:bg-navy/40"
                  activeProps={{ className: "border-primary-foreground" }}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <form
        role="search"
        className="flex border-b px-4 py-2 md:hidden"
        onSubmit={(e) => {
          e.preventDefault();
          void navigate({ to: "/produtos", search: q ? { q } : {} });
        }}
      >
        <input
          aria-label="Pesquisar produtos"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Faça sua pesquisa"
          className="min-w-0 flex-1 rounded-l-md border border-r-0 px-3 py-2 text-base"
        />
        <button
          aria-label="Pesquisar"
          className="rounded-r-md bg-primary px-4 text-primary-foreground"
        >
          <Search className="size-4" />
        </button>
      </form>
    </header>
  );
}

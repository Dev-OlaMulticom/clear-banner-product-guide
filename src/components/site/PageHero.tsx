import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

export function PageHero({ title, crumb }: { title: string; crumb: string }) {
  return (
    <div className="border-b bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1 text-sm text-muted-foreground"
        >
          <Link to="/" className="hover:text-primary">
            Início
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="font-medium text-foreground">{crumb}</span>
        </nav>
        <h1 className="mt-2 break-words text-2xl font-bold sm:text-4xl">{title}</h1>
      </div>
    </div>
  );
}

<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Local development and catalog import

- Install dependencies with `bun install`; run locally with `bun run dev`.
- Verify with `bunx tsc --noEmit`, `bun run test`, `bun run lint`, and `bun run build`.
- `src/lib/catalog.generated.ts` and `public/products/` are regenerated from `wordpress.sql` by `python3 scripts/import_wordpress_products.py`; do not edit the generated catalog by hand.
- Business/SEO facts are centralized in `src/lib/business.ts` and metadata helpers in `src/lib/seo.ts`. Regenerate `public/sitemap.xml` with `bun run sitemap` after catalog or route changes.

## Contact form email and anti-spam

- SMTP credentials are server-only environment variables; copy `.env.example` to `.env` locally or configure the hosting secret store. Never commit real `.env` values or expose them with `VITE_`/`PUBLIC_` prefixes.
- The contact form requires `SMTP_PASS` and, in production, `CONTACT_FORM_SECRET`; non-secret defaults live in `src/server/contact.server.ts`.
- `TRUST_PROXY=true` should only be set when the Node server is behind a trusted reverse proxy that controls `x-forwarded-for`.


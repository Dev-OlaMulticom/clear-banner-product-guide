# Effer Comércio — Catálogo industrial

Sitio corporativo y catálogo de productos de **Effer Comércio** en Içara/SC, Brasil. La aplicación está construida con TanStack Start/React y funciona como una aplicación SSR con backend Node mediante Nitro.

## Funcionalidades principales

- Catálogo importado desde WooCommerce:
  - 298 productos publicados
  - 42 categorías raíz
  - 246 rutas de categorías/subcategorías
  - imágenes locales en `public/products/`
- Diseño responsive con menú hamburguesa en mobile.
- SEO/GEO:
  - metadatos por página y producto
  - canonical URLs
  - Open Graph/Twitter Cards
  - JSON-LD de negocio local
  - `robots.txt` y `sitemap.xml`
- Google Analytics con el ID `G-T7DMP78S6Q`.
- Formulario de contacto con:
  - envío SMTP backend mediante Nodemailer
  - verificación anti-spam con cálculo firmado
  - honeypot
  - tiempo mínimo de llenado
  - límite de envíos por IP
  - fallback visible por WhatsApp
- Enlaces sociales actualizados de Facebook e Instagram.

## Stack

- React 19
- TanStack Start/Router/Query
- Vite
- Tailwind CSS 4
- Nitro `node-server`
- Zod
- Nodemailer
- Vitest/Testing Library
- Bun como package manager

## Requisitos

- Bun
- Node.js 22 o superior para ejecutar el build de producción
- Python 3 solo si se regenera el catálogo desde `wordpress.sql`

## Instalación y desarrollo local

```bash
bun install
cp .env.example .env
bun run dev
```

Por defecto Vite usa el puerto `8080`. Si está ocupado, selecciona otro puerto disponible.

Edita `.env` antes de probar el envío real de correos. Nunca subas `.env` al repositorio.

## Variables de entorno

La referencia completa está en `.env.example`.

| Variable | Uso |
| --- | --- |
| `SMTP_HOST` | Host SMTP. Por defecto `mail.effercomercio.com.br`. |
| `SMTP_PORT` | Puerto SMTP. Por defecto `465`. |
| `SMTP_SECURE` | `true` para SSL en 465. |
| `SMTP_USER` | Usuario/remitente. Por defecto `site@effercomercio.com.br`. |
| `SMTP_PASS` | Contraseña SMTP. Obligatoria y secreta. |
| `CONTACT_FORM_RECIPIENT` | Destinatario del formulario. Por defecto `contato@effercomercio.com.br`. |
| `CONTACT_FORM_SECRET` | Secreto HMAC para los desafíos anti-spam. Obligatorio en producción. |
| `TRUST_PROXY` | `true` solo detrás de un proxy inverso confiable. |

Las variables SMTP y de seguridad son **server-only**. No deben usar prefijos `VITE_` ni `PUBLIC_`, porque eso las expondría al navegador.

## Verificación

Ejecuta antes de subir cambios:

```bash
bunx tsc --noEmit
bun run test
bun run lint
bun run build
bun audit
```

Actualmente el lint puede mostrar warnings preexistentes de Fast Refresh en componentes compartidos; no son errores de build.

## Catálogo WooCommerce

El catálogo no se edita manualmente. La fuente es el dump `wordpress.sql`, que debe permanecer local y está ignorado por git porque puede contener datos sensibles.

Para regenerar productos e imágenes:

```bash
python3 scripts/import_wordpress_products.py
```

Esto actualiza:

- `src/lib/catalog.generated.ts`
- `public/products/`

Para regenerar el sitemap después de cambios en catálogo o rutas:

```bash
bun run sitemap
```

## Producción

Generar build:

```bash
bun run build
```

El resultado queda en `.output/`. Ejecución con Node:

```bash
NODE_ENV=production PORT=3000 node --env-file=.env .output/server/index.mjs
```

Si el hosting no soporta `--env-file`, configura las variables directamente en el panel, systemd, Docker o el gestor de procesos.

### Requisito importante de hosting

El envío de emails y las server functions requieren un runtime Node. Un hosting únicamente estático no es suficiente. No expongas credenciales SMTP en JavaScript del navegador.

## Seguridad del formulario

- La contraseña SMTP se lee solo en el servidor mediante `SMTP_PASS`.
- `CONTACT_FORM_SECRET` firma los desafíos anti-spam.
- Las respuestas incorrectas consumen el desafío para evitar fuerza bruta.
- Los tokens expiran y existe una ventana mínima de llenado.
- El contenido del usuario se envía como texto plano, no HTML.
- El email del cliente se usa en `Reply-To`; el remitente sigue siendo la cuenta SMTP configurada.

## Estructura relevante

```text
src/routes/                    Rutas TanStack
src/components/site/           Componentes públicos del sitio
src/lib/catalog.ts             API del catálogo
src/lib/catalog.generated.ts   Catálogo generado; no editar manualmente
src/lib/business.ts            Datos centralizados del negocio
src/lib/seo.ts                 Helpers SEO/GEO/JSON-LD
src/lib/contact-schema.ts      Validación compartida del formulario
src/lib/contact.functions.ts   Server functions públicas del formulario
src/server/contact.server.ts   Lógica SMTP/anti-spam server-only
scripts/                       Importador WooCommerce y generador de sitemap
public/products/               Imágenes locales de productos
```

## Lovable

Este repositorio sigue conectado a Lovable. Los cambios enviados a `main` se sincronizan con el editor de Lovable. No reescribas la historia publicada.

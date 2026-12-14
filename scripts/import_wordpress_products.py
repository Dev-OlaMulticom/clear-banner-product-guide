#!/usr/bin/env python3
"""Build the local catalog from the WooCommerce SQL dump.

Reads wordpress.sql, downloads the product thumbnail referenced by each
published product, and writes src/lib/catalog.generated.ts.
"""

from __future__ import annotations

import concurrent.futures
import html
import json
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SQL_PATH = ROOT / "wordpress.sql"
OUTPUT_TS = ROOT / "src" / "lib" / "catalog.generated.ts"
OUTPUT_IMAGE_DIR = ROOT / "public" / "products"

POST_COLS = [
    "ID",
    "post_author",
    "post_date",
    "post_date_gmt",
    "post_content",
    "post_title",
    "post_excerpt",
    "post_status",
    "comment_status",
    "ping_status",
    "post_password",
    "post_name",
    "to_ping",
    "pinged",
    "post_modified",
    "post_modified_gmt",
    "post_content_filtered",
    "post_parent",
    "guid",
    "menu_order",
    "post_type",
    "post_mime_type",
    "comment_count",
]
META_COLS = ["meta_id", "post_id", "meta_key", "meta_value"]
TERM_COLS = ["term_id", "name", "slug", "term_group"]
TERM_TAXONOMY_COLS = ["term_taxonomy_id", "term_id", "taxonomy", "description", "parent", "count"]
TERM_RELATIONSHIP_COLS = ["object_id", "term_taxonomy_id", "term_order"]

GENERIC_CATEGORY_SLUG = "effer-comercio"
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}


def decode_sql_string(value: str) -> str:
    replacements = {
        "0": "\0",
        "b": "\b",
        "n": "\n",
        "r": "\r",
        "t": "\t",
        "Z": "\x1a",
        "\\": "\\",
        "'": "'",
        '"': '"',
    }
    out: list[str] = []
    i = 0
    while i < len(value):
        char = value[i]
        if char == "\\" and i + 1 < len(value):
            out.append(replacements.get(value[i + 1], value[i + 1]))
            i += 2
        elif char == "'" and i + 1 < len(value) and value[i + 1] == "'":
            out.append("'")
            i += 2
        else:
            out.append(char)
            i += 1
    return "".join(out)


def decode_sql_field(raw: str) -> str | None:
    value = raw.strip()
    if value.upper() == "NULL":
        return None
    if len(value) >= 2 and value[0] == "'" and value[-1] == "'":
        return decode_sql_string(value[1:-1])
    return value


def parse_tuple(sql: str, start: int) -> tuple[list[str | None], int]:
    if sql[start] != "(":
        raise ValueError(f"expected tuple at byte {start}: {sql[start:start + 30]!r}")
    fields: list[str | None] = []
    raw: list[str] = []
    in_string = False
    i = start + 1
    while i < len(sql):
        char = sql[i]
        if in_string:
            raw.append(char)
            if char == "\\" and i + 1 < len(sql):
                i += 1
                raw.append(sql[i])
            elif char == "'":
                if i + 1 < len(sql) and sql[i + 1] == "'":
                    i += 1
                    raw.append(sql[i])
                else:
                    in_string = False
            i += 1
            continue
        if char == "'":
            in_string = True
            raw.append(char)
        elif char == ",":
            fields.append(decode_sql_field("".join(raw)))
            raw.clear()
        elif char == ")":
            fields.append(decode_sql_field("".join(raw)))
            return fields, i + 1
        else:
            raw.append(char)
        i += 1
    raise ValueError("unterminated SQL tuple")


def iter_insert_rows(sql: str, table: str):
    marker = f"INSERT INTO `{table}`"
    position = 0
    while True:
        start = sql.find(marker, position)
        if start < 0:
            return
        values_at = sql.find("VALUES", start)
        if values_at < 0:
            raise ValueError(f"INSERT for {table} has no VALUES clause")
        i = values_at + len("VALUES")
        while i < len(sql) and sql[i].isspace():
            i += 1
        while i < len(sql):
            if sql[i] != "(":
                raise ValueError(f"expected row tuple for {table} at byte {i}")
            fields, i = parse_tuple(sql, i)
            yield fields
            while i < len(sql) and sql[i].isspace():
                i += 1
            if i < len(sql) and sql[i] == ",":
                i += 1
                while i < len(sql) and sql[i].isspace():
                    i += 1
                continue
            if i < len(sql) and sql[i] == ";":
                position = i + 1
                break
            raise ValueError(f"unexpected SQL after row for {table} at byte {i}: {sql[i:i + 20]!r}")
        else:
            return


def read_table(sql: str, table: str, columns: list[str]):
    for fields in iter_insert_rows(sql, table):
        if len(fields) != len(columns):
            raise ValueError(f"{table}: expected {len(columns)} fields, got {len(fields)}")
        yield dict(zip(columns, fields))


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFD", value)
    ascii_value = "".join(char for char in normalized if unicodedata.category(char) != "Mn")
    return re.sub(r"(^-|-$)", "", re.sub(r"[^a-z0-9]+", "-", ascii_value.lower()))


def clean_html_text(value: str | None) -> str:
    if not value:
        return ""
    text = html.unescape(value.replace("\0", ""))
    text = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", text)
    text = re.sub(r"(?i)<\s*(br|/p|/div|/li|/h[1-6])[^>]*>", "\n", text)
    text = re.sub(r"(?s)<[^>]+>", " ", text)
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def choose_description(post: dict[str, str | None]) -> str:
    excerpt = clean_html_text(post.get("post_excerpt"))
    content = clean_html_text(post.get("post_content"))
    description = excerpt if len(excerpt) >= 60 or not content else content
    if len(description) > 900:
        description = description[:900].rsplit(" ", 1)[0].rstrip() + "…"
    return description


def image_filename(attachment_id: int, url: str) -> str:
    path = urllib.parse.unquote(urllib.parse.urlsplit(url).path)
    basename = path.rsplit("/", 1)[-1] or f"image-{attachment_id}"
    stem, extension = re.sub(r"[?#].*$", "", basename).rsplit(".", 1) if "." in basename else (basename, "jpg")
    extension = f".{extension.lower()}"
    if extension not in IMAGE_EXTENSIONS:
        extension = ".jpg"
    safe_stem = slugify(stem)[:72].strip("-") or "image"
    return f"{attachment_id}-{safe_stem}{extension}"


def download_one(task: tuple[int, str, Path]) -> tuple[int, str, bool]:
    attachment_id, url, destination = task
    if destination.exists() and destination.stat().st_size > 0:
        return attachment_id, str(destination), False
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (compatible; EfferCatalogImport/1.0)",
            "Accept": "image/avif,image/webp,image/png,image/jpeg,*/*",
        },
    )
    last_error: Exception | None = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                content_type = response.headers.get("content-type", "").split(";", 1)[0].lower()
                data = response.read()
            if not data:
                raise ValueError("empty image response")
            if not content_type.startswith("image/") and not data.startswith((b"\xff\xd8\xff", b"\x89PNG", b"RIFF", b"GIF8")):
                raise ValueError(f"unexpected content type {content_type or 'unknown'}")
            temporary = destination.with_suffix(destination.suffix + ".tmp")
            temporary.write_bytes(data)
            temporary.replace(destination)
            return attachment_id, str(destination), True
        except Exception as error:  # noqa: BLE001 - retry network/parser errors together
            last_error = error
            if attempt < 2:
                time.sleep(0.7 * (attempt + 1))
    raise RuntimeError(f"could not download attachment {attachment_id} from {url}: {last_error}")


def download_images(attachments: dict[int, str]) -> dict[int, str]:
    OUTPUT_IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    tasks: list[tuple[int, str, Path]] = []
    local_paths: dict[int, str] = {}
    for attachment_id, url in sorted(attachments.items()):
        filename = image_filename(attachment_id, url)
        destination = OUTPUT_IMAGE_DIR / filename
        local_paths[attachment_id] = f"/products/{filename}"
        tasks.append((attachment_id, url, destination))

    downloaded = 0
    failures: list[str] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
        future_to_url = {executor.submit(download_one, task): task[1] for task in tasks}
        for future in concurrent.futures.as_completed(future_to_url):
            try:
                _, _, was_downloaded = future.result()
                downloaded += int(was_downloaded)
            except Exception as error:  # noqa: BLE001 - collect all asset failures
                failures.append(str(error))
    if failures:
        raise RuntimeError("\n".join(failures))
    print(f"images ready: {len(tasks)} ({downloaded} downloaded, {len(tasks) - downloaded} already present)")
    return local_paths


def term_name(terms: dict[int, dict[str, str | None]], term_id: str | None) -> str:
    return html.unescape(terms[int(term_id or 0)]["name"] or "").strip()


def main() -> int:
    if not SQL_PATH.exists():
        raise FileNotFoundError(f"SQL dump not found: {SQL_PATH}")
    sql = SQL_PATH.read_text(encoding="utf-8", errors="replace")

    posts = {int(row["ID"]): row for row in read_table(sql, "effer_posts", POST_COLS)}
    products = {
        post_id: row
        for post_id, row in posts.items()
        if row["post_type"] == "product" and row["post_status"] == "publish"
    }
    attachments = {
        post_id: row
        for post_id, row in posts.items()
        if row["post_type"] == "attachment" and (row["post_mime_type"] or "").startswith("image/")
    }

    thumbnail_by_product: dict[int, int] = {}
    for row in read_table(sql, "effer_postmeta", META_COLS):
        post_id = int(row["post_id"])
        if row["meta_key"] == "_thumbnail_id" and post_id in products and row["meta_value"]:
            thumbnail_by_product[post_id] = int(row["meta_value"])

    missing_thumbnails = sorted(set(products) - set(thumbnail_by_product))
    if missing_thumbnails:
        raise ValueError(f"products without _thumbnail_id: {missing_thumbnails[:10]}")
    missing_attachments = sorted(
        product_id
        for product_id, thumbnail_id in thumbnail_by_product.items()
        if thumbnail_id not in attachments or not attachments[thumbnail_id]["guid"]
    )
    if missing_attachments:
        raise ValueError(f"products whose thumbnail attachment is missing: {missing_attachments[:10]}")

    terms = {int(row["term_id"]): row for row in read_table(sql, "effer_terms", TERM_COLS)}
    taxonomy_rows = {
        int(row["term_taxonomy_id"]): row
        for row in read_table(sql, "effer_term_taxonomy", TERM_TAXONOMY_COLS)
    }
    product_categories = {
        taxonomy_id: row for taxonomy_id, row in taxonomy_rows.items() if row["taxonomy"] == "product_cat"
    }
    relationships: dict[int, list[int]] = defaultdict(list)
    for row in read_table(sql, "effer_term_relationships", TERM_RELATIONSHIP_COLS):
        relationships[int(row["object_id"])].append(int(row["term_taxonomy_id"]))

    def category_slug(taxonomy_id: int) -> str:
        return terms[int(product_categories[taxonomy_id]["term_id"])]["slug"] or ""

    def choose_category(taxonomy_ids: list[int]) -> tuple[str, str | None]:
        assigned = [taxonomy_id for taxonomy_id in taxonomy_ids if taxonomy_id in product_categories]
        children = [
            taxonomy_id for taxonomy_id in assigned if int(product_categories[taxonomy_id]["parent"] or 0) != 0
        ]
        if children:
            child = children[0]
            parent = int(product_categories[child]["parent"] or 0)
            return category_slug(parent), category_slug(child)
        roots = [taxonomy_id for taxonomy_id in assigned if int(product_categories[taxonomy_id]["parent"] or 0) == 0]
        non_generic = [taxonomy_id for taxonomy_id in roots if category_slug(taxonomy_id) != GENERIC_CATEGORY_SLUG]
        chosen = (non_generic or roots)[0]
        return category_slug(chosen), None

    children_by_parent: dict[int, list[int]] = defaultdict(list)
    for taxonomy_id, row in product_categories.items():
        children_by_parent[int(row["parent"] or 0)].append(taxonomy_id)
    root_ids = sorted(children_by_parent[0], key=lambda taxonomy_id: (category_slug(taxonomy_id) == GENERIC_CATEGORY_SLUG, taxonomy_id))

    categories_out = []
    for root_id in root_ids:
        root_term_id = int(product_categories[root_id]["term_id"])
        categories_out.append(
            {
                "name": term_name(terms, str(root_term_id)),
                "slug": terms[root_term_id]["slug"],
                "subs": [
                    {
                        "name": term_name(terms, product_categories[child_id]["term_id"]),
                        "slug": terms[int(product_categories[child_id]["term_id"])]["slug"],
                    }
                    for child_id in sorted(children_by_parent[root_id])
                ],
            }
        )

    needed_attachments = {
        thumbnail_by_product[product_id]: attachments[thumbnail_by_product[product_id]]["guid"] or ""
        for product_id in products
    }
    local_images = download_images(needed_attachments)

    products_out = []
    for product_id, post in sorted(products.items()):
        category, subcategory = choose_category(relationships.get(product_id, []))
        thumbnail_id = thumbnail_by_product[product_id]
        slug = urllib.parse.unquote(post["post_name"] or slugify(post["post_title"] or f"produto-{product_id}"))
        products_out.append(
            {
                "slug": slug,
                "name": html.unescape(post["post_title"] or slug).strip(),
                "category": category,
                "sub": subcategory,
                "image": local_images[thumbnail_id],
                "description": choose_description(post),
                "order": product_id,
                "sourceId": product_id,
            }
        )

    duplicate_slugs = sorted({slug for slug in (product["slug"] for product in products_out) if [p["slug"] for p in products_out].count(slug) > 1})
    if duplicate_slugs:
        raise ValueError(f"duplicate product slugs: {duplicate_slugs[:10]}")

    header = """/* eslint-disable */
// AUTO-GENERATED by scripts/import_wordpress_products.py from wordpress.sql.
// Do not edit by hand; rerun the importer instead.

export type GeneratedCategory = {
  name: string;
  slug: string;
  subs: { name: string; slug: string }[];
};

export type GeneratedProduct = {
  slug: string;
  name: string;
  category: string;
  sub: string | null;
  image: string | null;
  description: string;
  order: number;
  sourceId: number;
};

"""
    categories_json = json.dumps(categories_out, ensure_ascii=False, indent=2)
    products_json = json.dumps(products_out, ensure_ascii=False, indent=2)
    OUTPUT_TS.write_text(
        header
        + "export const generatedCategories: GeneratedCategory[] = "
        + categories_json
        + ";\n\nexport const generatedProducts: GeneratedProduct[] = "
        + products_json
        + ";\n",
        encoding="utf-8",
    )
    print(f"categories written: {len(categories_out)}")
    print(f"products written: {len(products_out)}")
    print(f"output: {OUTPUT_TS.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:  # noqa: BLE001 - command-line importer should print concise failures
        print(f"error: {error}", file=sys.stderr)
        raise SystemExit(1)

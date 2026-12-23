#!/usr/bin/env python3
"""Автоматическая синхронизация портфолио и сборка preview.html (Python + Pillow).

Что делает скрипт:
1. Сканирует ./assets/img/portfolio/ (игнорируя скрытые файлы и _originals/).
2. Конвертирует любые .jpg, .jpeg, .png в .webp (с учётом EXIF-ориентации,
   макс. размер 900x1600, качество 84) и переносит исходники в _originals/.
   Уже готовые .webp НЕ пережимает повторно.
3. Естественно сортирует все .webp и записывает их в js/data.js
   с относительными путями ./assets/img/portfolio/... и нейтральным alt.
4. Пересобирает самодостаточный ./preview.html, встраивая CSS, JS,
   bg.jpg и все текущие .webp в base64 data-URI (оставляя чистые
   относительные пути в index.html и js/data.js для GitHub Pages).
"""

import base64
import json
import re
import shutil
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
DATA_JS = ROOT / "js" / "data.js"
INDEX_HTML = ROOT / "index.html"
TOKENS_CSS = ROOT / "css" / "tokens.css"
STYLE_CSS = ROOT / "css" / "style.css"
APP_JS = ROOT / "js" / "app.js"
BG_JPG = ROOT / "assets" / "img" / "bg.jpg"
PORTFOLIO_DIR = ROOT / "assets" / "img" / "portfolio"
ORIGINALS_DIR = PORTFOLIO_DIR / "_originals"
PREVIEW_HTML = ROOT / "preview.html"

CONVERT_EXTS = {".jpg", ".jpeg", ".png"}
WEBP_EXT = ".webp"
MAX_SIZE = (900, 1600)
WEBP_QUALITY = 84
DEFAULT_PAGE_SIZE = 6
NEUTRAL_ALT = "Работа мастера маникюра"


def natural_key(path: Path) -> list:
    parts = re.split(r"(\d+)", path.name.lower())
    return [int(part) if part.isdigit() else part for part in parts]


def unique_dest(directory: Path, name: str) -> Path:
    candidate = directory / name
    if not candidate.exists():
        return candidate
    stem = Path(name).stem
    suffix = Path(name).suffix
    counter = 1
    while True:
        candidate = directory / f"{stem}_{counter}{suffix}"
        if not candidate.exists():
            return candidate
        counter += 1


def convert_new_images() -> int:
    if not PORTFOLIO_DIR.exists():
        PORTFOLIO_DIR.mkdir(parents=True, exist_ok=True)
        return 0

    candidates = sorted(
        (
            p
            for p in PORTFOLIO_DIR.iterdir()
            if p.is_file()
            and not p.name.startswith(".")
            and p.suffix.lower() in CONVERT_EXTS
        ),
        key=natural_key,
    )

    if not candidates:
        return 0

    ORIGINALS_DIR.mkdir(parents=True, exist_ok=True)
    converted = 0

    for src in candidates:
        target = src.with_suffix(WEBP_EXT)
        if target.exists():
            # Avoid overwriting an already existing .webp with the same stem
            target = unique_dest(PORTFOLIO_DIR, target.name)

        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im)
            if im.mode in ("RGBA", "LA") or (
                im.mode == "P" and "transparency" in im.info
            ):
                im = im.convert("RGBA")
            else:
                im = im.convert("RGB")
            im.thumbnail(MAX_SIZE, Image.Resampling.LANCZOS)
            im.save(target, format="WEBP", quality=WEBP_QUALITY, method=6)

        moved_to = unique_dest(ORIGINALS_DIR, src.name)
        shutil.move(str(src), str(moved_to))
        converted += 1
        print(
            f"  + {src.name} -> {target.name} "
            f"({moved_to.stat().st_size // 1024} KB -> {target.stat().st_size // 1024} KB)"
        )

    return converted


def get_webp_files() -> list[Path]:
    if not PORTFOLIO_DIR.exists():
        return []
    return sorted(
        (
            p
            for p in PORTFOLIO_DIR.iterdir()
            if p.is_file()
            and not p.name.startswith(".")
            and p.suffix.lower() == WEBP_EXT
        ),
        key=natural_key,
    )


def sync_data_js(webp_files: list[Path]) -> int:
    text = DATA_JS.read_text(encoding="utf-8")

    # Preserve existing portfolioPageSize (default to 6 if missing)
    page_size_match = re.search(r"portfolioPageSize:\s*(\d+)", text)
    page_size = int(page_size_match.group(1)) if page_size_match else DEFAULT_PAGE_SIZE

    if not page_size_match:
        text, count = re.subn(
            r"(portfolioPlaceholderText:)",
            f"portfolioPageSize: {page_size},\n  \\1",
            text,
            count=1,
        )
        if count == 0:
            raise RuntimeError("Не найдено место для вставки portfolioPageSize в js/data.js")
    else:
        text = re.sub(
            r"portfolioPageSize:\s*\d+",
            f"portfolioPageSize: {page_size}",
            text,
            count=1,
        )

    entries = []
    for img in webp_files:
        rel = f"./assets/img/portfolio/{img.name}"
        entries.append(
            "    {\n"
            f"      src: {json.dumps(rel, ensure_ascii=False)},\n"
            f"      alt: {json.dumps(NEUTRAL_ALT, ensure_ascii=False)},\n"
            f"      caption: \"\"\n"
            "    }"
        )

    if entries:
        array_body = "[\n" + ",\n".join(entries) + "\n  ]"
    else:
        array_body = "[]"

    new_text, count = re.subn(
        r"portfolio:\s*\[.*?\]",
        f"portfolio: {array_body}",
        text,
        count=1,
        flags=re.S,
    )
    if count == 0:
        raise RuntimeError("Не найден массив portfolio в js/data.js")

    DATA_JS.write_text(new_text, encoding="utf-8")
    print(f"js/data.js обновлён: {len(webp_files)} фото (portfolioPageSize: {page_size})")
    return page_size


def build_preview_html(webp_files: list[Path]) -> None:
    html = INDEX_HTML.read_text(encoding="utf-8")
    tokens_css = TOKENS_CSS.read_text(encoding="utf-8")
    style_css = STYLE_CSS.read_text(encoding="utf-8")
    data_js = DATA_JS.read_text(encoding="utf-8")
    app_js = APP_JS.read_text(encoding="utf-8")

    # Inline background image as base64 in preview copy only
    if BG_JPG.exists():
        bg_b64 = base64.b64encode(BG_JPG.read_bytes()).decode("ascii")
        style_inlined = style_css.replace(
            "url('../assets/img/bg.jpg')",
            f"url('data:image/jpeg;base64,{bg_b64}')",
        )
    else:
        print("Внимание: assets/img/bg.jpg не найден — preview.html собран без встроенного фона")
        style_inlined = style_css

    # Inline every portfolio .webp as base64 data-URI in preview copy of data.js only
    data_inlined = data_js
    embedded_count = 0
    for img in webp_files:
        rel = f"./assets/img/portfolio/{img.name}"
        img_b64 = base64.b64encode(img.read_bytes()).decode("ascii")
        data_uri = f"data:image/webp;base64,{img_b64}"
        if rel in data_inlined:
            data_inlined = data_inlined.replace(rel, data_uri)
            embedded_count += 1

    css_target = (
        '    <!-- Strictly relative paths for local file:// and GitHub Pages -->\n'
        '    <link rel="stylesheet" href="./css/tokens.css" />\n'
        '    <link rel="stylesheet" href="./css/style.css" />'
    )
    js_target = (
        '    <script src="./js/data.js"></script>\n'
        '    <script src="./js/app.js"></script>'
    )
    if css_target not in html or js_target not in html:
        raise RuntimeError("Не найдены ожидаемые блоки <link>/<script> в index.html")

    banner = (
        "<!-- Автономный файл предпросмотра для локального открытия по content:// (Total Commander и др.).\n"
        "     Все CSS, JS, шёлковый фон и фото портфолио (.webp base64) встроены внутрь.\n"
        "     Исходные файлы для GitHub Pages: index.html, css/, js/, assets/. -->\n"
    )
    css_inline = (
        "    <style>\n/* === tokens.css === */\n"
        + tokens_css.rstrip()
        + "\n\n/* === style.css (with base64 bg.jpg) === */\n"
        + style_inlined.rstrip()
        + "\n    </style>"
    )
    js_inline = (
        "    <script>\n"
        + data_inlined.rstrip()
        + "\n    </script>\n    <script>\n"
        + app_js.rstrip()
        + "\n    </script>"
    )

    preview = (
        html.replace("<!DOCTYPE html>\n", "<!DOCTYPE html>\n" + banner, 1)
        .replace(css_target, css_inline)
        .replace(js_target, js_inline)
    )
    PREVIEW_HTML.write_text(preview, encoding="utf-8")
    size_bytes = PREVIEW_HTML.stat().st_size
    print(
        f"preview.html собран: {size_bytes:,} байт ({size_bytes / 1024:.1f} КБ / "
        f"{size_bytes / (1024 * 1024):.2f} МБ), встроено фото: {embedded_count}"
    )


def main() -> None:
    converted = convert_new_images()
    if converted:
        print(f"Сконвертировано новых фото в WebP: {converted}")
    else:
        print("Новых JPG/JPEG/PNG для конвертации нет (существующие WebP не пережимаются)")
    webp_files = get_webp_files()
    sync_data_js(webp_files)
    build_preview_html(webp_files)


if __name__ == "__main__":
    main()

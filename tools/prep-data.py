#!/usr/bin/env python3
"""Godrej site data prep.

Reads the verified inventory (workspace/research_notes/godrej-group/inventory.json,
taken from the OFFICIAL godrejproperties.com on 2026-11-26), downloads the
official project images, builds projects-data.json in the site schema,
generates branded placeholders for projects without official images, and
prepares the official logo, favicons, og-image and city/home imagery.

Compliance rules baked in:
- RERA and price strings are copied EXACTLY from the inventory.
- Godrej Arden's RERA is forced to null: the official Arden page prints a
  number byte-identical to Godrej Majesty's (official-site copy error).
- Projects with null price render as "Price on Request" downstream.
"""
import io
import json
import os
import re
import sys

import requests
from PIL import Image, ImageDraw, ImageFont

WS = os.path.expanduser("~/workspace")
ROOT = os.path.join(WS, "godrej-react")
PUB = os.path.join(ROOT, "public")
INV = json.load(open(os.path.join(WS, "research_notes/godrej-group/inventory.json")))

UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}
NAVY = (10, 34, 64)       # #0a2240
NAVY_LIGHT = (18, 63, 123)  # #123f7b
RED = (225, 37, 27)       # Godrej red accent
WHITE = (255, 255, 255)

CITY_SLUG = {"Noida": "noida", "Greater Noida": "greater-noida", "Gurgaon": "gurgaon", "Delhi": "delhi"}

LOCALITY = {
    "noida": (
        "{loc} places the project in one of Noida's planned residential sectors, in a neighbourhood "
        "of group-housing developments, local markets, schools and everyday services typical of the "
        "city's sector grid. Residents look to this part of Noida for its planned layout and green "
        "buffers, with the wider Delhi NCR road and metro network connecting it to the rest of the "
        "region. Share your commute and lifestyle priorities with our desk and we will help you judge "
        "how this location fits."
    ),
    "greater-noida": (
        "{loc} places the project in Greater Noida, a planned city known for its wide sector roads, "
        "large green reserves and township-style residential developments. The neighbourhood offers "
        "the everyday essentials of a growing residential district — markets, schools and healthcare "
        "within the wider Greater Noida and Noida network. Share your priorities with our desk and we "
        "will walk you through how this location works for daily life and commuting."
    ),
    "gurgaon": (
        "{loc} places the project in Gurugram, among the city's established residential sectors and "
        "business districts. The surrounding neighbourhood carries the social infrastructure of a "
        "mature city district — retail, schools, healthcare and workplaces spread across Gurugram, "
        "with the Delhi–Jaipur highway corridor and metro network linking it to the rest of NCR. Tell "
        "our desk what matters most to you and we will help you assess the fit."
    ),
    "delhi": (
        "{loc} places the project in an established New Delhi neighbourhood, with the civic "
        "infrastructure, markets and institutions of the capital around it. Homes in this part of "
        "Delhi are sought after for their central character and connectivity to the rest of the city. "
        "Share your priorities with our desk and we will help you judge how this address fits your "
        "lifestyle."
    ),
}


def slugify(name):
    s = name.lower().replace("&", " and ")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def fetch_image(url):
    r = requests.get(url, headers=UA, timeout=90)
    r.raise_for_status()
    im = Image.open(io.BytesIO(r.content))
    return im.convert("RGB")


def save_webp(im, path, max_w, quality=82):
    im = im.copy()
    if im.width > max_w:
        im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=quality, method=6)


def font(size, bold=True):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}", size)


def placeholder(path, project_name):
    W, H = 1600, 1000
    im = Image.new("RGB", (W, H), NAVY)
    d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(round(NAVY[i] + (NAVY_LIGHT[i] - NAVY[i]) * t) for i in range(3)))
    d.rectangle([(0, H - 14), (W, H)], fill=RED)
    d.text((W // 2, 300), "GODREJ  PROPERTIES", font=font(44), fill=(190, 205, 225), anchor="ma")
    words, lines, cur = project_name.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if d.textlength(t, font=font(92)) > W - 240 and cur:
            lines.append(cur)
            cur = w_
        else:
            cur = t
    if cur:
        lines.append(cur)
    y = 400
    for ln in lines:
        d.text((W // 2, y), ln, font=font(92), fill=WHITE, anchor="ma")
        y += 118
    d.text((W // 2, y + 36), "PHOTO COMING SOON", font=font(52), fill=(255, 170, 160), anchor="ma")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=85, method=6)


def short_rera(rera):
    if not rera:
        return None
    return rera if len(rera) <= 70 else "registered — see the project page for the full registration details"


def build_project(p):
    slug = slugify(p["name"])
    city_slug = CITY_SLUG[p["city"]]
    rera = p.get("rera")
    rera_note = ""
    if p["name"] == "Godrej Arden":
        rera = None
        rera_note = (
            "The RERA number for this project is being re-verified with the developer — please check "
            "the registration on the UP RERA portal (up-rera.in) before booking."
        )
    elif not rera:
        portal = "Haryana RERA portal (haryanarera.gov.in)" if p["city"] == "Gurgaon" else "state RERA portal"
        rera_note = (
            "No RERA number is published on the official project page — please verify the registration "
            f"on the {portal} before booking."
        )
    price = p.get("price")
    sr = short_rera(rera)

    overview_parts = [
        f"{p['name']} is a {p['type'].lower()} project by Godrej Properties at {p['location']}. "
        f"It offers {p['config']} and is listed as {p['status'].lower()} on the official Godrej "
        "Properties website."
    ]
    if price:
        overview_parts.append(
            f"Prices are published from {price} on the official project page (indicative — final "
            "pricing, payment plans and availability are confirmed on enquiry)."
        )
    else:
        overview_parts.append(
            "Pricing for this project is on request — contact our desk for the current price list "
            "and availability."
        )
    if rera:
        overview_parts.append(f"The project carries the RERA registration: {rera}.")
    else:
        overview_parts.append(rera_note)

    highlights = [f"{p['config']} by Godrej Properties", f"Located at {p['location']}", f"Status: {p['status']} (official listing)"]
    highlights.append(f"Prices from {price} as published officially" if price else "Price on request — enquire for the price list")
    if rera:
        highlights.append("RERA registered — registration details on this page")

    meta_desc = (
        f"{p['name']} — {p['type']} project by Godrej Properties at {p['location']}. {p['config']}. "
        + (f"Prices from {price}. " if price else "Price on request. ")
        + (f"RERA: {sr}. " if sr else "RERA details on enquiry. ")
        + "Call +91 87997 56026 for details."
    )

    return {
        "slug": slug,
        "city": city_slug,
        "cityName": p["city"],
        "name": p["name"],
        "location": p["location"],
        "type": p["type"],
        "status": p["status"],
        "config": p["config"] or "",
        "startingPrice": price or "",
        "rera": rera or "",
        "reraNote": rera_note,
        "overview": " ".join(overview_parts),
        "locality": LOCALITY[city_slug].format(loc=p["location"]),
        "highlights": highlights,
        "amenities": [],
        "locationAdvantages": [],
        "priceHeader": [],
        "priceRows": [],
        "hero": f"/images/projects/{slug}/hero.webp",
        "gallery": [],
        "plans": [],
        "locationMap": "",
        "metaTitle": f"{p['name']}, {p['location']} | Godrej Properties — {price if price else 'Price on Request'}",
        "metaDesc": meta_desc,
        "sourceUrl": p["url"],
        "partial": False,
        "_images": p.get("images", []),
    }


def main():
    projects = [build_project(p) for p in INV]
    heroes = {}

    for proj in projects:
        slug = proj["slug"]
        folder = os.path.join(PUB, "images", "projects", slug)
        imgs = proj.pop("_images")
        if not imgs:
            placeholder(os.path.join(folder, "hero.webp"), proj["name"])
            print(f"placeholder: {slug}")
            continue
        try:
            hero_im = fetch_image(imgs[0])
        except Exception as e:
            print(f"WARN hero failed for {slug}: {e} — placeholder used")
            placeholder(os.path.join(folder, "hero.webp"), proj["name"])
            continue
        heroes[slug] = hero_im
        save_webp(hero_im, os.path.join(folder, "hero.webp"), 1680)
        gallery = []
        for i, url in enumerate(imgs[1:4], start=1):
            try:
                gim = fetch_image(url)
                save_webp(gim, os.path.join(folder, f"gallery-{i}.webp"), 1200)
                gallery.append(f"/images/projects/{slug}/gallery-{i}.webp")
            except Exception as e:
                print(f"WARN gallery {i} failed for {slug}: {e}")
        proj["gallery"] = gallery
        print(f"images ok: {slug} (hero + {len(gallery)} gallery)")

    # ---- city + home imagery (representative downloaded heroes) ----
    city_rep = {"noida": "godrej-riverine", "greater-noida": "godrej-golf-links", "gurgaon": "godrej-miraya", "delhi": "godrej-connaught-one"}
    for city_slug, rep in city_rep.items():
        src = heroes.get(rep)
        if src is None:
            src = fetch_image(next(p["images"][0] for p in INV if slugify(p["name"]) == rep))
        save_webp(src, os.path.join(PUB, "images", "city", f"projects-in-{city_slug}.webp"), 1280)
    save_webp(heroes["godrej-golf-links"], os.path.join(PUB, "images", "home", "slider-1.webp"), 1920)

    # ---- og image (1200x630 crop of a hero) ----
    og_src = heroes.get("godrej-riverine") or heroes["godrej-golf-links"]
    og = og_src.copy()
    target = 1200 / 630
    if og.width / og.height > target:
        nw = int(og.height * target)
        x = (og.width - nw) // 2
        og = og.crop((x, 0, x + nw, og.height))
    else:
        nh = int(og.width / target)
        y = (og.height - nh) // 2
        og = og.crop((0, y, og.width, y + nh))
    og = og.resize((1200, 630), Image.LANCZOS)
    og.save(os.path.join(PUB, "assets", "og-image.jpg"), "JPEG", quality=85)

    # ---- logo + favicons ----
    logo_url = "https://commandcentre-uat.godrejproperties.com/_next/image?url=%2Fgodrej-logo-dark.png&w=1920&q=75"
    r = requests.get(logo_url, headers=UA, timeout=90)
    r.raise_for_status()
    logo = Image.open(io.BytesIO(r.content)).convert("RGBA")
    bbox = logo.getchannel("A").getbbox()
    logo = logo.crop(bbox)
    if logo.width > 1200:
        logo = logo.resize((1200, round(logo.height * 1200 / logo.width)), Image.LANCZOS)
    logo.save(os.path.join(PUB, "assets", "godrej-logo.png"))

    # square icon: white "Godrej" script crop centred on navy
    full = Image.open(io.BytesIO(r.content)).convert("RGBA")
    script = full.crop((48, 50, 875, 426))  # script wordmark portion of the official logo

    def icon(size):
        canvas = Image.new("RGBA", (size, size), NAVY + (255,))
        sc = script.copy()
        maxw = int(size * 0.82)
        sc.thumbnail((maxw, int(size * 0.6)), Image.LANCZOS)
        canvas.alpha_composite(sc, ((size - sc.width) // 2, (size - sc.height) // 2))
        return canvas.convert("RGB")

    icon(512).save(os.path.join(PUB, "assets", "icon-512.png"))
    icon(192).save(os.path.join(PUB, "assets", "icon-192.png"))
    icon(180).save(os.path.join(PUB, "assets", "apple-touch-icon.png"))
    icon(32).save(os.path.join(PUB, "assets", "favicon-32.png"))
    icon(16).save(os.path.join(PUB, "assets", "favicon-16.png"))
    ico = icon(256)
    ico.save(os.path.join(PUB, "assets", "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)])

    out = {"projects": projects}
    with open(os.path.join(ROOT, "projects-data.json"), "w") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    from collections import Counter
    print("projects:", len(projects), Counter(p["city"] for p in projects))


if __name__ == "__main__":
    sys.exit(main())

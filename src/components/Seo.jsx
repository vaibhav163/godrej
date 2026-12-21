import { useEffect } from "react";
import { SITE } from "../config.js";

// Per-page SEO — the React equivalent of the static site's setMeta() plus
// the JSON-LD each static page carried in its head. Sets the page title,
// meta description, canonical, Open Graph and Twitter tags, and (optionally)
// a page-specific JSON-LD block (used for the project BreadcrumbList).
function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(selector.startsWith("link") ? "link" : "meta");
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

export default function Seo({ title, description, path = "", image, jsonLd }) {
  useEffect(() => {
    const url = SITE.url + "/" + (path || "");
    const img = SITE.url + "/" + String(image || SITE.ogImage).replace(/^\//, "");
    document.title = title;
    upsertMeta('meta[name="description"]', { name: "description", content: description });
    upsertMeta('link[rel="canonical"]', { rel: "canonical", href: url });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
    upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: url });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: img });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: img });

    let script = null;
    if (jsonLd) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "crumbLd";
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
    return () => {
      if (script) script.remove();
    };
  }, [title, description, path, image, jsonLd]);
  return null;
}

// The per-page SEO values for the main (non-project) pages.
export const PAGE_SEO = {
  home: {
    t: "Godrej Properties Projects in Noida, Greater Noida, Gurgaon & Delhi |  ",
    d: "Explore 34 Godrej Properties projects — Godrej Riverine, Godrej Majesty, Crown Residences at Godrej Golf Links, Godrej Miraya, Godrej Connaught One and more across Noida, Greater Noida, Gurgaon and Delhi. Call +91 70429 63903.",
  },
  projects: {
    t: "All Godrej Properties Projects — Noida, Greater Noida, Gurgaon & Delhi",
    d: "Browse all 34 Godrej Properties projects in Delhi NCR: residences, townships and commercial spaces across Noida, Greater Noida, Gurgaon and Delhi. Prices, galleries and RERA details. Call +91 70429 63903.",
  },
  about: {
    t: "About Godrej Properties |  ",
    d: "Godrej Properties is the real estate arm of the Godrej Group (legacy since 1897), developing homes and workplaces across India. Learn about the NCR portfolio and this authorized channel-partner website.",
  },
  contact: {
    t: "Enquire — Godrej Properties Projects | Call +91 70429 63903",
    d: "Enquire about any Godrej Properties project: price lists, availability, site visits and booking assistance from the   desk. Call or WhatsApp +91 70429 63903.",
  },
  notfound: {
    t: "Page Not Found (404) | Godrej Properties —  ",
    d: "The page you requested could not be found. Browse all Godrej Properties projects in Noida, Greater Noida, Gurgaon and Delhi instead.",
  },
};

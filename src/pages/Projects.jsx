import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ProjectCard, { SkeletonCards } from "../components/ProjectCard.jsx";
import Seo from "../components/Seo.jsx";
import { CITIES, SITE } from "../config.js";
import { PROJECTS, sortProjects } from "../data/projects.js";
import { track } from "../lib/tracking.js";

const TYPES = ["Residential", "Commercial"];
const STATUSES = ["New Launch", "Under Construction", "Possession Ready", "Sold Out"];

export default function Projects() {
  const [params, setParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const q = params.get("q") || "";
  const city = params.get("city") || "";
  const type = params.get("type") || "";
  const status = params.get("status") || "";
  const bhk = params.get("bhk") || "";

  useEffect(() => {
    track("page_view", { view: "projects" });
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  const set = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    return sortProjects(PROJECTS).filter((p) => {
      if (bhk === "villa" && !/villa/i.test(p.config)) return false;
      if (bhk && bhk !== "villa") {
        const nums = (p.config.match(/[0-9]+(?:\.[0-9]+)?(?=\s*(?:,|&|\+|BHK))/g) || []).map(Number);
        if (!nums.includes(Number(bhk))) return false;
      }
      if (city && p.city !== city) return false;
      if (type && p.type !== type) return false;
      if (status === "Upcoming") {
        if (p.status !== "New Launch" && p.status !== "Under Construction") return false;
      } else if (status && p.status !== status) return false;
      if (q) {
        const hay = (p.name + " " + p.location + " " + p.cityName + " " + p.config + " " + p.type).toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [q, city, type, status, bhk]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "All Godrej Properties Projects",
    itemListElement: sortProjects(PROJECTS).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name + " — " + (p.location || p.cityName),
      url: SITE.url + "/projects/" + p.slug,
    })),
  };

  return (
    <div className="wrap">
      <Seo
        title={"All Godrej Properties Projects (" + PROJECTS.length + ") — Noida, Greater Noida, Gurgaon & Delhi"}
        description={
          "Browse all " +
          PROJECTS.length +
          " Godrej Properties projects with prices, galleries and RERA details across " +
          CITIES.length +
          " cities. Filter by city or type, or call +91 70429 63903."
        }
        path="projects"
        jsonLd={jsonLd}
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> <span aria-hidden="true">›</span>
        <span aria-current="page">Projects</span>
      </nav>
      <div className="sec-head" style={{ marginTop: 10 }}>
        <h1 className="sec-title">All Godrej Properties projects</h1>
      </div>

      <div className="filters" role="search">
        <div className="search-row">
          <label className="hidden" htmlFor="pq">
            Search projects
          </label>
          <input
            id="pq"
            type="search"
            placeholder="Search by project, sector or city…"
            value={q}
            onChange={(e) => set("q", e.target.value)}
          />
        </div>
        <div className="chip-row" aria-label="Filter by city">
          <button type="button" className={"chip" + (!city ? " on" : "")} onClick={() => set("city", "")}>
            All cities
          </button>
          {CITIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              className={"chip" + (city === c.slug ? " on" : "")}
              onClick={() => set("city", c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="chip-row" aria-label="Filter by type">
          <button type="button" className={"chip" + (!type ? " on" : "")} onClick={() => set("type", "")}>
            All types
          </button>
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              className={"chip" + (type === t ? " on" : "")}
              onClick={() => set("type", t)}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="chip-row" aria-label="Filter by status">
          <button type="button" className={"chip" + (!status ? " on" : "")} onClick={() => set("status", "")}>
            All statuses
          </button>
          {[...STATUSES, "Upcoming"].map((s) => (
            <button
              key={s}
              type="button"
              className={"chip" + (status === s ? " on" : "")}
              onClick={() => set("status", s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <p className="result-count" role="status">
        {results.length} of {PROJECTS.length} projects
      </p>
      <div className="grid" aria-busy={loading}>
        {loading ? (
          <SkeletonCards n={6} />
        ) : results.length ? (
          results.map((p, i) => <ProjectCard key={p.slug} p={p} eager={i < 3} />)
        ) : (
          <div className="empty">
            <h2>No projects match that search</h2>
            <p>Try a different city, type or keyword — or ask us on WhatsApp and we’ll suggest options.</p>
            <button
              type="button"
              className="btn ghost"
              onClick={() => setParams({}, { replace: true })}
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

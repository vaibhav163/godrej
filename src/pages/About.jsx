import { useEffect } from "react";
import { Link } from "react-router-dom";
import Seo, { PAGE_SEO } from "../components/Seo.jsx";
import { SITE } from "../config.js";
import { PROJECTS, projectsByCity } from "../data/projects.js";
import { track } from "../lib/tracking.js";

const TIMELINE = [
  ["1897", "The Godrej Group is founded — the beginning of a legacy that now spans 127+ years across industries."],
  ["1990", "Godrej Properties is established as the real estate arm of the Godrej Group."],
  ["2010s", "The NCR portfolio expands across Gurgaon, Noida and Delhi with landmark residential developments."],
  ["Today", "Godrej Properties develops homes and workplaces across India's leading cities, with 65+ live projects and 60,000+ happy families."],
];

const BY_CITY = [
  ["Noida", "noida", "Sector 43 golf-side residences, Sector 150 low-density homes, Sector 27 and the Greater Noida West corridor — including the Godrej Woods township in Sector 43."],
  ["Greater Noida", "greater-noida", "The Godrej Golf Links township in Sector 27 with its Crown Residences and Godrej Majesty, Godrej Arden in Sector 12 and Godrej Avenue 9 in Ecotech 12."],
  ["Gurgaon", "gurgaon", "The largest NCR cluster — Golf Course Road, New Gurgaon, Sohna, Dwarka Expressway (Sector 103/106/109), Sector 79 and Sector 49 developments."],
  ["Delhi", "delhi", "A boutique capital portfolio: Godrej Connaught One in Connaught Place, Godrej Prima in Okhla Phase 1 and Godrej South Estate in Greater Kailash 1."],
];

const SOURCES = [
  ["Official Godrej Properties website", "https://www.godrejproperties.com"],
  ["UP RERA portal", "https://up-rera.in"],
  ["Haryana RERA portal", "https://haryanarera.gov.in"],
  ["Delhi RERA portal", "https://rera.delhi.gov.in"],
];

export default function About() {
  useEffect(() => {
    track("page_view", { view: "about" });
  }, []);

  return (
    <div className="wrap">
      <Seo title={PAGE_SEO.about.t} description={PAGE_SEO.about.d} path="about" />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">About</span>
      </nav>

      <section className="block" style={{ paddingTop: 18 }} aria-labelledby="about-title">
        <h1 id="about-title" style={{ fontSize: "clamp(2rem,4.5vw,3rem)" }}>
          About Godrej Properties
        </h1>
        <p style={{ maxWidth: "75ch" }}>
          Godrej Properties is the real estate development arm of the Godrej Group, founded in 1897.
          The company brings the group's philosophy of innovation, sustainability and excellence to the
          real estate industry, developing residential, commercial and township projects across India.
          This website covers its Delhi NCR portfolio — {PROJECTS.length} projects across Noida, Greater
          Noida, Gurgaon and Delhi.
        </p>
        <p style={{ maxWidth: "75ch" }}>
          Every project on this site is listed with the details published on the official Godrej
          Properties project pages — configuration, status, price (where published) and RERA
          registration. Where the official page publishes no price, the project shows “Price on
          Request”; where it publishes no RERA number, the page says so instead of guessing one.
        </p>
      </section>

      <section className="block alt" aria-labelledby="journey-h">
        <h2 className="sec-title" id="journey-h">
          The journey
        </h2>
        <div className="grid">
          {TIMELINE.map(([year, text]) => (
            <article className="card" key={year} style={{ padding: 20 }}>
              <p className="badge" style={{ position: "static" }}>
                {year}
              </p>
              <p style={{ marginTop: 12 }}>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="block" aria-labelledby="cities-h">
        <h2 className="sec-title" id="cities-h">
          The NCR portfolio, city by city
        </h2>
        <div style={{ display: "grid", gap: 18 }}>
          {BY_CITY.map(([name, slug, text]) => (
            <article key={slug}>
              <h3>
                {name} — {projectsByCity(slug).length} projects
              </h3>
              <p style={{ maxWidth: "80ch" }}>{text}</p>
              <Link className="sec-link" to={"/projects-in-" + slug}>
                Browse Godrej Properties projects in {name} →
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="block alt" aria-labelledby="cp-h">
        <h2 className="sec-title" id="cp-h">
          About this website
        </h2>
        <p style={{ maxWidth: "75ch" }}>
          This is an <b>authorized channel partner</b> website — it is not the official Godrej
          Properties website. We help buyers compare Godrej Properties projects in Delhi NCR, get
          official price lists, book site visits and complete bookings with the developer. Enquiries
          go to our desk on {SITE.phoneDisplay}; nothing on this site collects payment.
        </p>
        <h3 style={{ marginTop: 22 }}>Sources we use</h3>
        <ul className="about-points">
          {SOURCES.map(([label, href]) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <p style={{ marginTop: 18 }}>
          <Link className="btn" to="/contact">
            Talk to the desk
          </Link>{" "}
          <Link className="btn ghost" to="/projects">
            Browse all {PROJECTS.length} projects
          </Link>
        </p>
      </section>
    </div>
  );
}

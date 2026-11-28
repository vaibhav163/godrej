import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EnquiryForm from "../components/EnquiryForm.jsx";
import ProjectCard, { SkeletonCards } from "../components/ProjectCard.jsx";
import Seo, { PAGE_SEO } from "../components/Seo.jsx";
import { CITIES, SITE } from "../config.js";
import { PROJECTS, projectBySlug, projectsByCity, waLink } from "../data/projects.js";
import { track } from "../lib/tracking.js";

const STATUS_RANK = { "New Launch": 0, "Under Construction": 1, "Possession Ready": 2, "Sold Out": 3 };

function trending(list, n = 6) {
  return [...list].sort((a, b) => (STATUS_RANK[a.status] ?? 9) - (STATUS_RANK[b.status] ?? 9)).slice(0, n);
}

const WHY = [
  {
    title: "Quality Execution",
    text: "Projects delivered with the Godrej Group's engineering discipline — structured quality checks from foundation to finishing, so what you book is what you receive.",
  },
  {
    title: "Thoughtful Designs",
    text: "Homes planned around light, ventilation and usable space, in developments designed for how families actually live — not just how brochures photograph.",
  },
  {
    title: "Sustainability Innovations",
    text: "A long-standing focus on green building practices, water and energy efficiency, and landscaped open spaces across the portfolio.",
  },
];

const GALLERY_SLUGS = ["godrej-golf-links", "godrej-riverine", "godrej-miraya", "godrej-jardinia", "godrej-connaught-one", "godrej-aristocrat"];

export default function Home() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    track("page_view", { view: "home" });
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  const gallery = GALLERY_SLUGS.map((s) => projectBySlug(s)).filter((p) => p && p.hero);
  const commercialCount = PROJECTS.filter((p) => p.type === "Commercial").length;
  const upcomingCount = PROJECTS.filter((p) => p.status === "New Launch" || p.status === "Under Construction").length;

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Godrej Properties Projects in Noida, Greater Noida, Gurgaon & Delhi",
    itemListElement: PROJECTS.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name + " — " + (p.location || p.cityName),
      url: SITE.url + "/projects/" + p.slug,
    })),
  };

  return (
    <>
      <Seo title={PAGE_SEO.home.t} description={PAGE_SEO.home.d} path="" jsonLd={homeJsonLd} />

      {/* ---------- Hero ---------- */}
      <section className="hero">
        <img className="hero-bg" src={SITE.heroImage} alt="" fetchPriority="high" width="1920" height="840" />
        <div className="hero-shade" aria-hidden="true" />
        <div className="wrap hero-in">
          <p className="eyebrow">Authorized Channel Partner · Godrej Properties</p>
          <h1>
            Godrej Properties homes across <em>Delhi NCR</em>
          </h1>
          <p className="lede">
            {PROJECTS.length} Godrej Properties projects in Noida, Greater Noida, Gurgaon and Delhi —
            new launches, under-construction and ready homes with official prices, galleries and RERA
            details, verified from the developer.
          </p>
          <div className="cta-row">
            <Link className="btn lg" to="/projects">
              Explore all projects
            </Link>
            <a
              className="btn lg ghost on-dark"
              href={"tel:+" + SITE.phoneIntl}
              data-track="call_click"
              onClick={() => track("call_click")}
            >
              ☎ {SITE.phoneDisplay}
            </a>
            <a
              className="btn lg ghost on-dark"
              href={waLink("Hi, I'm interested in a Godrej Properties project. Please share details.")}
              target="_blank"
              rel="noopener"
              data-track="whatsapp_click"
              onClick={() => track("whatsapp_click")}
            >
              WhatsApp us
            </a>
          </div>
          <dl className="hero-stats">
            <div>
              <dt>{PROJECTS.length}</dt>
              <dd>NCR projects listed</dd>
            </div>
            <div>
              <dt>{CITIES.length}</dt>
              <dd>cities covered</dd>
            </div>
            <div>
              <dt>{PROJECTS.filter((p) => p.rera).length}</dt>
              <dd>with published RERA</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ---------- Trending projects, one section per city ---------- */}
      {CITIES.map((c) => {
        const list = trending(projectsByCity(c.slug), 6);
        if (!list.length) return null;
        return (
          <section className="block" key={c.slug} aria-labelledby={"trend-" + c.slug}>
            <div className="wrap">
              <div className="sec-head">
                <h2 className="sec-title" id={"trend-" + c.slug}>
                  Trending Projects in {c.name}
                </h2>
                <Link className="sec-link" to={"/projects-in-" + c.slug}>
                  All Godrej projects in {c.name} →
                </Link>
              </div>
              <div className="grid" aria-busy={loading}>
                {loading ? (
                  <SkeletonCards n={3} />
                ) : (
                  list.map((p, i) => <ProjectCard key={p.slug} p={p} eager={i < 3} />)
                )}
              </div>
            </div>
          </section>
        );
      })}

      {/* ---------- Category tiles ---------- */}
      <section className="block alt" aria-labelledby="cat-h">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="sec-title" id="cat-h">
              Browse by category
            </h2>
          </div>
          <div className="corridors">
            <Link className="corridor" to="/projects?type=Residential">
              <img src="/images/city/projects-in-noida.webp" alt="Godrej Properties residential projects" loading="lazy" decoding="async" width="960" height="600" />
              <span className="corridor-in">
                <b>Residential</b>
                <small>
                  {PROJECTS.length - commercialCount} projects · apartments, residences &amp; township homes
                </small>
              </span>
            </Link>
            <Link className="corridor" to="/projects?type=Commercial">
              <img src="/images/city/projects-in-delhi.webp" alt="Godrej Properties commercial projects" loading="lazy" decoding="async" width="960" height="600" />
              <span className="corridor-in">
                <b>Commercial</b>
                <small>{commercialCount} projects · retail &amp; commercial spaces</small>
              </span>
            </Link>
            <Link className="corridor" to="/projects?status=Upcoming">
              <img src="/images/city/projects-in-gurgaon.webp" alt="Upcoming Godrej Properties projects" loading="lazy" decoding="async" width="960" height="600" />
              <span className="corridor-in">
                <b>Upcoming</b>
                <small>{upcomingCount} projects · new launches &amp; under construction</small>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- Stats band ---------- */}
      <section className="stats-band" aria-label="Godrej legacy in numbers">
        <div className="wrap stats-in">
          <div>
            <b>127+</b>
            <span>Years of Godrej legacy</span>
          </div>
          <div>
            <b>65+</b>
            <span>Live projects</span>
          </div>
          <div>
            <b>60K+</b>
            <span>Happy families</span>
          </div>
          <div>
            <b>{PROJECTS.length}</b>
            <span>Projects listed in NCR</span>
          </div>
        </div>
      </section>

      {/* ---------- Why choose us ---------- */}
      <section className="block" aria-labelledby="why-h">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="sec-title" id="why-h">
              Why Choose Us
            </h2>
            <Link className="sec-link" to="/about">
              About Godrej Properties →
            </Link>
          </div>
          <div className="why-grid">
            {WHY.map((w) => (
              <article className="why-card" key={w.title}>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section className="block alt" aria-labelledby="about-h">
        <div className="wrap two-col">
          <div>
            <h2 className="sec-title" id="about-h">
              About Godrej Properties
            </h2>
            <p>
              Godrej Properties is the real estate arm of the Godrej Group, whose legacy goes back to
              1897. The developer brings that legacy of trust to homes and workplaces across India —
              including a wide Delhi NCR portfolio spanning Noida, Greater Noida, Gurgaon and Delhi,
              from golf townships and luxury residences to ready-to-move homes.
            </p>
            <ul className="about-points">
              <li>Part of the Godrej Group — a legacy of 127+ years</li>
              <li>Projects across Noida, Greater Noida, Gurgaon &amp; Delhi in NCR</li>
              <li>Prices and RERA details taken from the official project pages</li>
              <li>Enquiries handled by an authorized channel partner desk</li>
            </ul>
            <Link className="btn" to="/about">
              More about Godrej Properties
            </Link>
          </div>
          <div>
            <img
              src="/images/city/projects-in-greater-noida.webp"
              alt="Godrej Properties project in Greater Noida"
              loading="lazy"
              decoding="async"
              width="960"
              height="640"
              style={{ width: "100%", height: "auto", borderRadius: "var(--radius)", display: "block" }}
            />
          </div>
        </div>
      </section>

      {/* ---------- Gallery strip ---------- */}
      {gallery.length ? (
        <section className="block" aria-labelledby="gal-h">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="sec-title" id="gal-h">
                Gallery
              </h2>
              <Link className="sec-link" to="/projects">
                View all projects →
              </Link>
            </div>
            <div className="gallery-strip">
              {gallery.map((p) => (
                <Link key={p.slug} to={"/projects/" + p.slug} className="g-item">
                  <img src={p.hero} alt={p.name + " — " + p.location} loading="lazy" decoding="async" width="720" height="480" />
                  <span>{p.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ---------- Enquiry ---------- */}
      <section className="block alt" aria-labelledby="enq-h">
        <div className="wrap two-col">
          <div>
            <h2 className="sec-title" id="enq-h">
              Talk to our Godrej Properties desk
            </h2>
            <p>
              Confused between sectors, golf townships and ready homes? Tell us your budget and preferred
              city — we will shortlist Godrej Properties options, share official price lists and book
              your site visit.
            </p>
            <div className="contact-cards" style={{ marginTop: 18 }}>
              <div className="contact-card">
                <h3>Call the desk</h3>
                <p>
                  <a className="big" href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click")}>
                    {SITE.phoneDisplay}
                  </a>
                </p>
                <p>Price lists, availability and site visits — one call.</p>
              </div>
            </div>
          </div>
          <div>
            <EnquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}

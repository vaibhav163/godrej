import { useEffect } from "react";
import { Link } from "react-router-dom";
import EnquiryForm from "../components/EnquiryForm.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import Seo from "../components/Seo.jsx";
import { CITIES, SITE } from "../config.js";
import { LANDINGS, landingBySlug, landingProjects } from "../data/landings.js";
import { projectsByCity, waLink } from "../data/projects.js";
import { track } from "../lib/tracking.js";
import NotFound from "./NotFound.jsx";

// SEO landing page by configuration / type (2/3/4/5 BHK, Residential,
// Commercial), mirroring CityPage. Listings are real-inventory filters over
// the recorded project data, ordered New Launch → Ongoing → Under
// Construction → Delivered (sortProjects). Zero matches are shown honestly
// with alternatives and call/WhatsApp — never padded with invented projects.
export default function LandingPage({ landingSlug }) {
  const landing = landingBySlug(landingSlug);
  const list = landing ? landingProjects(landing) : [];
  useEffect(() => {
    if (landing) track("page_view", { view: "landing", landing: landing.slug });
  }, [landing]);
  if (!landing) return <NotFound />;

  const description =
    list.length > 0
      ? "Explore " +
        list.length +
        " Godrej Properties " +
        landing.short +
        " project" +
        (list.length === 1 ? "" : "s") +
        " in Noida, Greater Noida, Gurgaon and Delhi: " +
        list.slice(0, 4).map((p) => p.name).join(", ") +
        (list.length > 4 ? " and more" : "") +
        ". Prices, galleries and RERA details. Call +91 70429 63903."
      : "No Godrej Properties " +
        landing.short +
        " projects are listed in Noida, Greater Noida, Gurgaon or Delhi right now. Call +91 70429 63903 for upcoming launches and alternatives.";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
          { "@type": "ListItem", position: 2, name: "Projects", item: SITE.url + "/projects" },
          { "@type": "ListItem", position: 3, name: landing.label, item: SITE.url + "/" + landing.slug },
        ],
      },
      {
        "@type": "ItemList",
        name: "Godrej Properties " + landing.label,
        itemListElement: list.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name + " — " + (p.location || p.cityName),
          url: SITE.url + "/projects/" + p.slug,
        })),
      },
    ],
  };

  const others = LANDINGS.filter((l) => l.slug !== landing.slug);
  const openPopup = () =>
    window.dispatchEvent(
      new CustomEvent("open-lead-popup", {
        detail: { slug: list.length ? list[0].slug : undefined, intent: "Enquiry" },
      })
    );

  return (
    <div className="wrap">
      <Seo title={landing.title} description={description} path={landing.slug} jsonLd={jsonLd} />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> <span aria-hidden="true">›</span>
        <Link to="/projects">Projects</Link> <span aria-hidden="true">›</span>
        <span aria-current="page">{landing.label}</span>
      </nav>
      <div className="sec-head" style={{ marginTop: 10 }}>
        <div>
          <h1 className="sec-title">{landing.h1}</h1>
          <p style={{ color: "var(--muted)", maxWidth: "72ch", marginTop: 8 }}>{landing.intro}</p>
          <div className="chip-row" style={{ marginTop: 14 }}>
            <button type="button" className="btn small" onClick={openPopup}>
              Request callback
            </button>
            <a
              className="btn small ghost"
              href={"tel:+" + SITE.phoneIntl}
              data-track="call_click"
              onClick={() => track("call_click")}
            >
              ☎ {SITE.phoneDisplay}
            </a>
            <a
              className="btn small wa"
              target="_blank"
              rel="noopener"
              data-track="whatsapp_click"
              onClick={() => track("whatsapp_click")}
              href={waLink("Hi, I'm interested in Godrej Properties " + landing.short + " projects. Please share details.")}
            >
              WhatsApp
            </a>
          </div>
        </div>
        <span className="result-count">
          {list.length} project{list.length === 1 ? "" : "s"}
        </span>
      </div>
      {list.length ? (
        <div className="grid">
          {list.map((p, i) => (
            <ProjectCard key={p.slug} p={p} eager={i < 3} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h2>No Godrej Properties {landing.short} projects listed right now</h2>
          <p>
            We currently have no {landing.short} project to show in Noida, Greater Noida, Gurgaon or
            Delhi. New launches are added as they are announced — call or WhatsApp us on{" "}
            {SITE.phoneDisplay} and we will check what is coming up, or browse the alternatives below.
          </p>
          <div className="chip-row" style={{ justifyContent: "center" }}>
            <a className="btn small" href={"tel:+" + SITE.phoneIntl} data-track="call_click" onClick={() => track("call_click")}>
              ☎ Call {SITE.phoneDisplay}
            </a>
            <a
              className="btn small wa"
              target="_blank"
              rel="noopener"
              data-track="whatsapp_click"
              onClick={() => track("whatsapp_click")}
              href={waLink("Hi, I'm looking for a Godrej Properties " + landing.short + " project. Please share options.")}
            >
              WhatsApp
            </a>
            <Link className="btn small ghost" to="/projects">
              Browse all projects
            </Link>
          </div>
        </div>
      )}

      <section aria-labelledby="other-landings" style={{ marginTop: 40 }}>
        <h2 className="sec-title" id="other-landings" style={{ fontSize: "1.4rem" }}>
          Browse Godrej Properties projects by configuration &amp; type
        </h2>
        <div className="chip-row" style={{ marginTop: 12 }}>
          {others.map((l) => (
            <Link key={l.slug} className="chip" to={"/" + l.slug}>
              {l.label} ({landingProjects(l).length})
            </Link>
          ))}
        </div>
        <div className="chip-row" style={{ marginTop: 8 }}>
          {CITIES.map((c) => (
            <Link key={c.slug} className="chip" to={"/projects-in-" + c.slug}>
              Godrej Projects in {c.name} ({projectsByCity(c.slug).length})
            </Link>
          ))}
        </div>
      </section>

      <div style={{ marginTop: 36 }}>
        <EnquiryForm
          heading={"Enquire about Godrej Properties " + landing.short + " projects"}
          defaultProject={list.length ? list[0].slug : ""}
        />
      </div>
    </div>
  );
}

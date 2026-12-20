import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ProjectCard, { projectLocLine } from "../components/ProjectCard.jsx";
import Seo from "../components/Seo.jsx";
import { useToast } from "../components/Toast.jsx";
import { SITE } from "../config.js";
import { PROJECTS, projectBySlug, sortProjects, waLink } from "../data/projects.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { track } from "../lib/tracking.js";
import NotFound from "./NotFound.jsx";

/* Godrej project page — reference design (Godrej Woods images), coded
   sections, data-adapted for all 34 projects. Facts from
   src/data/projects.js (official godrejproperties.com audit); anything
   not in the data is On Request / verify, never invented. */

const CITY_REGION = { noida: "Uttar Pradesh", "greater-noida": "Uttar Pradesh", gurgaon: "Haryana", delhi: "Delhi" };
const RERA_PORTAL = {
  noida: ["UP RERA", "https://www.up-rera.in"],
  "greater-noida": ["UP RERA", "https://www.up-rera.in"],
  gurgaon: ["Haryana RERA", "https://haryanarera.gov.in"],
  delhi: ["Delhi RERA", "https://rera.delhi.gov.in"],
};
const GRAPHIC_HERO = new Set(["godrej-astra", "godrej-summit", "godrej-verano", "the-plaza-at-godrej-woods", "godrej-samaris"]);
const CITY_IMG = { noida: "/images/home-new/loc-0.webp", "greater-noida": "/images/home-new/loc-1.webp", gurgaon: "/images/home-new/loc-3.webp", delhi: "/images/home-new/loc-4.webp" };

function heroImg(p) { return p.hero && !GRAPHIC_HERO.has(p.slug) ? p.hero : "/images/home-new/hero-pool.webp"; }
function openPopup(p, intent) {
  window.dispatchEvent(new CustomEvent("open-lead-popup", { detail: { slug: p.slug, intent } }));
  track("popup_open", { project: p.slug, intent });
}
function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
}
function bhkList(p) {
  const nums = [...String(p.config || "").matchAll(/(\d+(?:\.\d+)?)\s*(?:\+)?\s*(?:,|&|BHK)/gi)].map((m) => m[1]);
  const uniq = [...new Set(nums)];
  return uniq.length ? uniq.map((n) => n + " BHK") : [];
}

function LeadForm({ p, variant }) {
  const toast = useToast();
  const [f, setF] = useState({ name: "", phone: "", email: "", config: "", budget: "", message: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function onSubmit(ev) {
    ev.preventDefault();
    const errs = {};
    if (!validName(f.name)) errs.name = "Please enter your name.";
    if (!validPhone(f.phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    setErrors(errs);
    if (Object.keys(errs).length) { toast("Please fix the highlighted fields and try again.", "err"); return; }
    const payload = {
      name: f.name.trim(), phone: f.phone.trim(), project: p.name,
      message: (variant === "hero" ? "Enquire Now form" : "Request a Callback form") + " on the " + p.name + " page." +
        (f.config ? " Preferred configuration: " + f.config + "." : "") +
        (f.budget ? " Preferred budget: " + f.budget + "." : "") +
        (f.email ? " Email: " + f.email.trim() + "." : "") +
        (f.message ? " Query: " + f.message.trim() : " Please share price, availability and site-visit details."),
      _subject: "New Godrej enquiry — " + p.name, _template: "table",
    };
    setSending(true);
    const sent = await submitLead(payload, p.slug, toast);
    setSending(false);
    if (sent) { setF({ name: "", phone: "", email: "", config: "", budget: "", message: "" }); setErrors({}); }
  }
  const configs = bhkList(p);
  return (
    <form className="gp-form" noValidate onSubmit={onSubmit}>
      <h2 className="serif">{variant === "hero" ? "Enquire Now" : "Enquire About " + p.name}</h2>
      <p className="gp-form-sub">{variant === "hero"
        ? "Get the latest price, availability and site visit details for " + p.name + "."
        : "Fill in your details and our team will contact you shortly."}</p>
      <label><span className="sr-only">Full Name</span>
        <input type="text" name="name" autoComplete="name" placeholder="Full Name *" value={f.name} aria-invalid={String(!!errors.name)} onChange={set("name")} />
        {errors.name && <span className="field-err">{errors.name}</span>}</label>
      <label><span className="sr-only">Mobile Number</span>
        <input type="tel" name="phone" autoComplete="tel" inputMode="tel" placeholder="Mobile Number *" value={f.phone} aria-invalid={String(!!errors.phone)} onChange={set("phone")} />
        {errors.phone && <span className="field-err">{errors.phone}</span>}</label>
      {variant === "final" && (
        <label><span className="sr-only">Email Address</span>
          <input type="email" name="email" autoComplete="email" placeholder="Email Address (Optional)" value={f.email} onChange={set("email")} /></label>
      )}
      <label><span className="sr-only">Preferred Configuration</span>
        <select name="config" value={f.config} onChange={set("config")}>
          <option value="">Preferred Configuration</option>
          {(configs.length ? configs : [p.config || p.type]).map((c) => <option key={c} value={c}>{c}</option>)}
          <option value="Not sure yet">Not sure yet — help me choose</option>
        </select></label>
      <label><span className="sr-only">Preferred Budget Range</span>
        <select name="budget" value={f.budget} onChange={set("budget")}>
          <option value="">Preferred Budget Range</option>
          {["Under ₹1 Cr", "₹1 – 2 Cr", "₹2 – 3 Cr", "₹3 – 5 Cr", "₹5 Cr+"].map((b) => <option key={b} value={b}>{b}</option>)}
        </select></label>
      {variant === "final" && (
        <label><span className="sr-only">Your Message</span>
          <textarea name="message" rows="3" placeholder="Your Message (Optional)" value={f.message} onChange={set("message")} /></label>
      )}
      <button className="gp-btn gp-btn-green gp-btn-full" type="submit" disabled={sending}>
        {sending ? "Sending…" : variant === "hero" ? "Get Project Details →" : "Request a Callback →"}
      </button>
      <p className="gp-form-fine">Or WhatsApp us:{" "}
        <a href={waLink("Hi, I'm interested in " + p.name + " (" + projectLocLine(p) + "). Please share details.")}
          target="_blank" rel="noopener" data-track="whatsapp_click"
          onClick={() => track("whatsapp_click", { project: p.slug })}>{SITE.phoneDisplay}</a>
      </p>
    </form>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const p = projectBySlug(slug);
  const [galleryTab, setGalleryTab] = useState("All");
  const [planTab, setPlanTab] = useState("");
  useEffect(() => {
    if (p) {
      track("page_view", { view: "project", project: p.slug });
      track("view_project", { project: p.slug, city: p.city });
    }
  }, [p]);
  if (!p) return <NotFound />;

  const loc = projectLocLine(p);
  const img = heroImg(p);
  const isGraphic = GRAPHIC_HERO.has(p.slug) || !p.hero;
  const gallery = [img, ...(p.gallery || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  const configs = bhkList(p);
  const [reraName, reraUrl] = RERA_PORTAL[p.city] || RERA_PORTAL.noida;
  const isWoods = p.slug === "godrej-woods";
  const sameCity = sortProjects(PROJECTS.filter((x) => x.slug !== p.slug && x.city === p.city));
  const others = sortProjects(PROJECTS.filter((x) => x.slug !== p.slug && x.city !== p.city));
  const related = [...sameCity, ...others].slice(0, 3);

  const faqs = [
    { q: "Where is " + p.name + " located?", a: p.name + " is located at " + loc + ". " + (p.locality || "") },
    ...(p.config ? [{ q: "What configurations are available at " + p.name + "?", a: p.name + " offers " + p.config + ". Sizes and unit availability are shared on enquiry — call " + SITE.phoneDisplay + " for the current sheet." }] : []),
    { q: "What is the price of " + p.name + "?", a: p.startingPrice ? p.name + " prices are published from " + p.startingPrice + " (indicative; final pricing, payment plans and availability are confirmed on enquiry). Call " + SITE.phoneDisplay + " for the current price list." : p.name + " is priced on request. Call " + SITE.phoneDisplay + " or send an enquiry for the current price list." },
    { q: "Is " + p.name + " a RERA registered project?", a: p.rera ? "Yes — the RERA registration published for " + p.name + " is " + p.rera + ". Please verify the latest details on the " + reraName + " portal before booking." : (p.reraNote || "No RERA number is published for this project yet — please verify registration status on the " + reraName + " portal before booking.") },
    { q: "What is the current status of " + p.name + "?", a: p.name + " is currently listed as " + p.status + " on the official Godrej Properties website. Availability changes quickly — enquire for the latest unit status." },
    { q: "How can I get the latest price and availability?", a: "Send the enquiry form on this page or call " + SITE.phoneDisplay + " — our desk will share the current price list, availability and site-visit options for " + p.name + "." },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
        { "@type": "ListItem", position: 2, name: "Projects", item: SITE.url + "/projects" },
        { "@type": "ListItem", position: 3, name: "Godrej Projects in " + p.cityName, item: SITE.url + "/projects-in-" + p.city },
        { "@type": "ListItem", position: 4, name: p.name, item: SITE.url + "/projects/" + p.slug },
      ]},
      { "@type": "Product", name: p.name, description: p.metaDesc, image: gallery.map((g) => SITE.url + g),
        brand: { "@type": "Organization", name: "Godrej Properties" }, category: p.type,
        ...(p.rera ? { identifier: p.rera } : {}) },
      { "@type": "Residence", name: p.name, description: p.metaDesc,
        address: { "@type": "PostalAddress", streetAddress: p.location || undefined, addressLocality: p.cityName, addressRegion: CITY_REGION[p.city] || "Uttar Pradesh", addressCountry: "IN" } },
      { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };

  const anchors = [["overview","Overview"],["highlights","Highlights"],["amenities","Amenities"],["floor-plans","Floor Plans"],["gallery","Gallery"],["location","Location"],["price","Price"],["rera","RERA"],["faqs","FAQs"],["enquire","Enquire"]];
  const priceRows = configs.length
    ? configs.map((c) => ({ config: c, size: "On Request", price: isWoods && c === "4 BHK" ? "From ₹5.89 Cr*" : "On Request" }))
    : [{ config: p.config || p.type, size: "On Request", price: p.startingPrice ? "From " + p.startingPrice.replace(/\s*onwards.*$/i, "") + "*" : "On Request" }];
  const amenityCards = [
    ["/images/home-new/life-main.webp","Grand Clubhouse"],["/images/home-new/life-0.webp","Modern Gymnasium"],
    ["/images/home-new/life-3.webp","Forest Trails & Green Spaces"],["/images/home-new/life-1.webp","Sports Facilities"],
    ["/images/home-new/life-2.webp","Children's Play Area"],["/images/home-new/hero-pool.webp","Swimming Pool"],
  ];
  const galleryCats = ["All","Exteriors","Interiors","Amenities","Landscapes"];
  const galleryImgs = {
    All: [img, "/images/home-new/premium-interior.webp", "/images/home-new/life-main.webp", "/images/home-new/life-3.webp", ...(p.gallery || [])],
    Exteriors: [img, ...(p.gallery || []), "/images/home-new/about.webp"],
    Interiors: ["/images/home-new/premium-interior.webp", "/images/home-new/cfg-2.webp", "/images/home-new/cfg-3.webp"],
    Amenities: ["/images/home-new/life-main.webp", "/images/home-new/life-0.webp", "/images/home-new/life-1.webp", "/images/home-new/hero-pool.webp"],
    Landscapes: ["/images/home-new/life-3.webp", "/images/home-new/about.webp", CITY_IMG[p.city]],
  };
  const shownGallery = [...new Set(galleryImgs[galleryTab])].slice(0, 5);
  const activePlan = planTab || configs[configs.length - 1] || "Layout";
  const whyCards = [
    ["Prime Location", loc + " — a well-connected address in " + p.cityName + ".", "Location"],
    ["Thoughtful Configurations", (p.config || p.type) + " planned for modern family living.", "Price List"],
    ["Trusted Godrej Legacy", "129+ years of Godrej trust, quality and sustainable design.", "Enquiry"],
    ["Green & Open Living", "Landscaped greens and open spaces woven into the development.", "Enquiry"],
    ["Modern Amenities", "Clubhouse, fitness, sports and community spaces for every age.", "Enquiry"],
    ["RERA Transparency", p.rera ? "Registered project — verify details on " + reraName + "." : "Registration details shared transparently on enquiry.", "Enquiry"],
  ];

  return (
    <div className="gp">
      <Seo title={p.metaTitle || p.name + " — " + loc + " | Godrej Properties"} description={p.metaDesc}
        path={"projects/" + p.slug} image={img} jsonLd={jsonLd} />

      <section className="gp-hero">
        <img className="gp-hero-bg" src={img} alt={p.name + " at " + loc + (isGraphic ? " (representative photograph)" : "")} fetchPriority="high" width="1680" height="900" />
        <div className="gp-hero-shade" aria-hidden="true" />
        <div className="gp-wrap gp-hero-in">
          <div className="gp-hero-copy">
            <nav className="gp-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link> <span aria-hidden="true">›</span>
              <Link to="/projects">Projects</Link> <span aria-hidden="true">›</span>
              <Link to={"/projects-in-" + p.city}>{p.cityName}</Link> <span aria-hidden="true">›</span>
              <span aria-current="page">{p.name}</span>
            </nav>
            <p className="gp-hero-badge">Premium {p.type === "Commercial" ? "Commercial Spaces" : "Residences"} by Godrej Properties</p>
            <h1>{p.name}</h1>
            <p className="gp-hero-loc">📍 {loc}</p>
            <p className="gp-hero-config">{p.config || p.type} · {p.status}</p>
            <button type="button" className="gp-price-box" onClick={() => openPopup(p, "Price List")}>
              <span>Starting from</span>
              <b>{p.startingPrice || "Price on Request"}</b>
              <span>{p.startingPrice ? "Indicative — tap for price list" : "Tap to get the price list"}</span>
            </button>
            <ul className="gp-hero-facts">
              {isWoods ? (<><li>🌳 ~10.95 Acres*</li><li>🏢 10 Towers*</li><li>🍃 3 Phases</li><li>🌿 Urban Forest Living</li></>)
              : (<><li>🏢 {p.status}</li><li>📍 {p.cityName}</li><li>🛡️ {p.rera ? "RERA Registered" : "RERA — Verify"}</li><li>🌿 Green Living</li></>)}
            </ul>
            <div className="gp-hero-ctas">
              <button type="button" className="gp-btn gp-btn-gold" onClick={() => openPopup(p, "Brochure")}>⬇ Download Brochure</button>
              <button type="button" className="gp-btn gp-btn-outline" onClick={() => openPopup(p, "Site Visit")}>📅 Schedule a Site Visit</button>
            </div>
          </div>
          <div className="gp-hero-form"><LeadForm p={p} variant="hero" /></div>
        </div>
        <div className="gp-hero-strip">
          <div className="gp-wrap gp-strip-in">
            {["Premium Development","Green-Inspired Living","Modern Clubhouse","Swimming Pool","Fully Equipped Gym","Lush Green Spaces"].map((s) => (
              <button type="button" key={s} onClick={() => scrollToId("amenities")}>{s}</button>
            ))}
          </div>
        </div>
      </section>

      <div className="gp-anchorbar">
        <nav className="gp-wrap gp-anchors" aria-label="On this page">
          {anchors.map(([id, label]) => (
            <a key={id} href={"#" + id} onClick={(e) => { e.preventDefault(); scrollToId(id); }}>{label}</a>
          ))}
          <a className="gp-anchor-call" href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click", { project: p.slug })}>☎ {SITE.phoneDisplay}</a>
        </nav>
      </div>

      <section id="overview" className="gp-sec gp-anchor-sec">
        <div className="gp-wrap">
          <p className="gp-eyebrow">— Project Overview —</p>
          <div className="gp-split">
            <div>
              <h2 className="gp-h2">About {p.name}</h2>
              <p className="gp-h2-sub">{loc}</p>
              <p className="gp-body">{p.overview}</p>
              <div className="gp-cta-row">
                <button type="button" className="gp-btn gp-btn-green" onClick={() => openPopup(p, "Brochure")}>Download Brochure ⬇</button>
                <button type="button" className="gp-btn gp-btn-ghost" onClick={() => openPopup(p, "Enquiry")}>Enquire Now →</button>
              </div>
            </div>
            <figure className="gp-photo">
              <img src={gallery[1] || img} alt={p.name + " — " + loc} loading="eager" decoding="async" width="1100" height="700" />
              {isGraphic && <figcaption>Representative photograph</figcaption>}
            </figure>
          </div>
          <div className="gp-facts">
            <div><span>📍</span><b>Location</b><p>{loc}</p></div>
            <div><span>🏠</span><b>Configuration</b><p>{p.config || p.type}</p></div>
            <div><span>🏢</span><b>Project Type</b><p>{p.type}</p></div>
            <div><span>🔑</span><b>Project Status</b><p>{p.status}</p></div>
            <div><span>🏷️</span><b>Starting Price</b><p>{p.startingPrice || "On Request"}</p></div>
            <div className="gp-facts-rera"><span>🛡️</span><b>RERA</b><p>{p.rera || "Verify on " + reraName}</p></div>
          </div>
          <p className="gp-note">ⓘ Project details, configurations, pricing, availability and other information are as per the official developer sources and are subject to change. Please verify the latest details before making any decision. This is an authorized channel partner website, not the official Godrej Properties website.</p>
        </div>
      </section>

      <section id="highlights" className="gp-sec alt gp-anchor-sec">
        <div className="gp-wrap">
          <div className="gp-split rev">
            <figure className="gp-photo tall">
              <img src={gallery[2] || "/images/home-new/about.webp"} alt={p.name + " surroundings (representative photograph)"} loading="eager" decoding="async" width="900" height="1000" />
              <figcaption>Representative photograph</figcaption>
            </figure>
            <div>
              <p className="gp-eyebrow">— About the Project —</p>
              <h2 className="gp-h2">About {p.name}</h2>
              <p className="gp-h2-sub">A premium {p.type.toLowerCase()} address in {loc}</p>
              <p className="gp-body">{p.locality}</p>
              <ul className="gp-highlights">{(p.highlights || []).map((h, i) => <li key={i}>✦ {h}</li>)}</ul>
              <button type="button" className="gp-btn gp-btn-green" onClick={() => scrollToId("price")}>Explore Project Details →</button>
            </div>
          </div>
          <p className="gp-eyebrow center" style={{ marginTop: 56 }}>— Project Highlights —</p>
          <h2 className="gp-h2 center">Why Choose {p.name}?</h2>
          <p className="gp-sub center">A thoughtfully planned development that blends nature, quality and connectivity in {p.cityName}.</p>
          <div className="gp-split">
            <figure className="gp-photo">
              <img src="/images/home-new/life-3.webp" alt="Landscaped greens and walking trail (representative photograph)" loading="eager" decoding="async" width="1000" height="700" />
              <figcaption>Representative photograph</figcaption>
            </figure>
            <div className="gp-why-grid">
              {whyCards.map(([t, d, intent]) => (
                <button type="button" className="gp-why-card" key={t} onClick={() => openPopup(p, intent)}><b>{t}</b><p>{d}</p></button>
              ))}
            </div>
          </div>
          <div className="gp-banner">
            <div><h3 className="serif">A Home in Harmony with Nature</h3>
              <p>Experience the perfect balance of green living, modern comfort and the trusted legacy of Godrej Properties.</p></div>
            <button type="button" className="gp-btn gp-btn-gold" onClick={() => openPopup(p, "Enquiry")}>Explore {p.name} →</button>
          </div>
        </div>
      </section>

      <section id="amenities" className="gp-sec gp-anchor-sec">
        <div className="gp-wrap">
          <p className="gp-eyebrow center">— Amenities &amp; Lifestyle —</p>
          <h2 className="gp-h2 center">A Complete Lifestyle at {p.name}</h2>
          <p className="gp-sub center">Modern amenities amidst green surroundings. Amenity availability varies by phase — enquire for the complete official list for {p.name}.</p>
          <div className="gp-amen-grid">
            <figure className="gp-photo gp-amen-main">
              <img src="/images/home-new/life-main.webp" alt="Clubhouse and swimming pool (representative photograph)" loading="eager" decoding="async" width="1100" height="700" />
              <figcaption>Representative photograph</figcaption>
            </figure>
            {amenityCards.map(([src, label]) => (
              <button type="button" className="gp-amen-card" key={label} onClick={() => openPopup(p, "Enquiry")}>
                <img src={src} alt={label + " (representative photograph)"} loading="eager" decoding="async" width="560" height="380" />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <div className="gp-strip-cards">
            {["Yoga & Wellness Deck","Multipurpose Hall","Indoor & Outdoor Recreation","24×7 Security","Ample Parking","Kids' Play Zones"].map((s) => (
              <button type="button" key={s} onClick={() => openPopup(p, "Enquiry")}>{s}</button>
            ))}
          </div>
          <div className="gp-center">
            <button type="button" className="gp-btn gp-btn-green" onClick={() => openPopup(p, "Enquiry")}>Explore All Amenities →</button>
          </div>
        </div>
      </section>

      <section id="price" className="gp-sec alt gp-anchor-sec">
        <div className="gp-wrap">
          <p className="gp-eyebrow center">— Price List &amp; Configuration —</p>
          <h2 className="gp-h2 center">{p.type === "Commercial" ? "Configuration" : "Apartment Configuration"} at {p.name}</h2>
          <p className="gp-sub center">Choose from {p.config || p.type} at {loc}, thoughtfully designed for modern living.</p>
          <div className="gp-split price-split">
            <figure className="gp-photo">
              <img src="/images/home-new/premium-interior.webp" alt="Premium living room interior (representative photograph)" loading="eager" decoding="async" width="900" height="800" />
              <figcaption>Representative photograph</figcaption>
            </figure>
            <div>
              <div className="gp-table-wrap">
                <table className="gp-table">
                  <thead><tr><th>Configuration</th><th>Carpet Area (Approx.)</th><th>Price (Indicative)</th><th>Availability</th></tr></thead>
                  <tbody>
                    {priceRows.map((r) => (
                      <tr key={r.config}>
                        <td><b>{r.config}</b></td>
                        <td><button type="button" className="gp-cell-link" onClick={() => openPopup(p, "Floor Plans")}>{r.size}</button></td>
                        <td><button type="button" className="gp-cell-link" onClick={() => openPopup(p, "Price List")}>{r.price}</button></td>
                        <td><button type="button" className="gp-enquire-btn" onClick={() => openPopup(p, "Price List")}>Enquire Now →</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="gp-note">ⓘ {p.startingPrice ? "Prices published from " + p.startingPrice + " are indicative and subject to change. " : "Prices are on request and subject to change. "}Final pricing, payment plans and availability will be shared on enquiry.</p>
            </div>
          </div>
          <div className="gp-strip-cards">
            {["Spacious Layouts","Large Balconies with Green Views","Well-Planned Interiors","Cross-Ventilated Homes","Premium Specifications"].map((s) => (
              <button type="button" key={s} onClick={() => openPopup(p, "Enquiry")}>{s}</button>
            ))}
          </div>
          <div className="gp-cta-row center">
            <button type="button" className="gp-btn gp-btn-green" onClick={() => openPopup(p, "Price List")}>⬇ Download Price List</button>
            <button type="button" className="gp-btn gp-btn-ghost" onClick={() => openPopup(p, "Site Visit")}>📅 Schedule a Site Visit</button>
          </div>
        </div>
      </section>

      <section id="floor-plans" className="gp-sec gp-anchor-sec">
        <div className="gp-wrap">
          <p className="gp-eyebrow center">— Floor Plans &amp; Master Plan —</p>
          <h2 className="gp-h2 center">Layouts, Floor Plans &amp; Master Plan</h2>
          <p className="gp-sub center">Explore thoughtfully designed layouts and the overall master plan of {p.name}, {loc}. Tap a plan to get the actual project layouts on WhatsApp/email.</p>
          <div className="gp-tabs" role="tablist" aria-label="Floor plan configurations">
            {(configs.length ? configs : ["Layout"]).map((c) => (
              <button type="button" key={c} role="tab" aria-selected={activePlan === c} className={activePlan === c ? "active" : ""} onClick={() => setPlanTab(c)}>{c}</button>
            ))}
            <button type="button" onClick={() => openPopup(p, "Floor Plans")}>Master Plan</button>
          </div>
          <div className="gp-split">
            <button type="button" className="gp-plan" onClick={() => openPopup(p, "Floor Plans")}
              aria-label={"View " + activePlan + " floor plan of " + p.name + " — opens enquiry form"}>
              <img src="/images/gen/floor-plan-generic.webp" alt={activePlan + " layout preview (representative, blurred)"} loading="eager" decoding="async" width="1000" height="720" />
              <span className="gp-plan-lock">🔒 Tap to View {activePlan} Floor Plan</span>
              <span className="gp-plan-cap">Representative layout preview — actual {p.name} plans shared on enquiry</span>
            </button>
            <div className="gp-plan-side">
              <h3 className="serif">{activePlan} Floor Plan</h3>
              <div className="gp-plan-facts">
                <div><b>Carpet Area</b><p>On Request</p></div>
                <div><b>Configuration</b><p>{activePlan}</p></div>
                <div><b>Balcony</b><p>Spacious</p></div>
                <div><b>Status</b><p>{p.status}</p></div>
              </div>
              <div className="gp-plan-high">
                <h4>Key Highlights</h4>
                <ul>
                  <li>✔ Spacious living and dining area</li>
                  <li>✔ Well-planned rooms with privacy</li>
                  <li>✔ Large balcony with green views</li>
                  <li>✔ Modern kitchen with utility space</li>
                </ul>
              </div>
              <div className="gp-cta-row">
                <button type="button" className="gp-btn gp-btn-green" onClick={() => openPopup(p, "Floor Plans")}>⬇ Download Floor Plan</button>
                <button type="button" className="gp-btn gp-btn-ghost" onClick={() => openPopup(p, "Floor Plans")}>👁 View All Layouts</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="gallery" className="gp-sec alt gp-anchor-sec">
        <div className="gp-wrap">
          <p className="gp-eyebrow center">— Project Gallery —</p>
          <h2 className="gp-h2 center">{p.name} – Gallery</h2>
          <p className="gp-sub center">A closer look at the architecture, interiors, amenities and green landscapes at {p.name}, {loc}.</p>
          <div className="gp-tabs" role="tablist" aria-label="Gallery categories">
            {galleryCats.map((c) => (
              <button type="button" key={c} role="tab" aria-selected={galleryTab === c} className={galleryTab === c ? "active" : ""} onClick={() => setGalleryTab(c)}>{c}</button>
            ))}
          </div>
          <div className="gp-gallery">
            {shownGallery.map((src, i) => (
              <figure key={src + i} className={i === 0 ? "gp-gal-main" : ""}>
                <img src={src} alt={p.name + " gallery — " + galleryTab + " image " + (i + 1) + (src.includes("home-new") ? " (representative photograph)" : "")}
                  loading="eager" decoding="async" width="900" height="640" />
              </figure>
            ))}
          </div>
          <p className="gp-note center">Some images are representative photographs; project visuals are shared on enquiry.</p>
          <div className="gp-center">
            <button type="button" className="gp-btn gp-btn-green" onClick={() => openPopup(p, "Enquiry")}>🖼 View Full Gallery →</button>
          </div>
        </div>
      </section>

      <section id="location" className="gp-sec gp-anchor-sec">
        <div className="gp-wrap">
          <p className="gp-eyebrow center">— Location &amp; Connectivity —</p>
          <h2 className="gp-h2 center">Strategically Located in {loc}</h2>
          <p className="gp-sub center">Excellent connectivity, established social infrastructure and a well-developed neighbourhood around {p.name}.</p>
          <div className="gp-split">
            <div>
              <figure className="gp-photo gp-map">
                <img src={CITY_IMG[p.city]} alt={p.cityName + " cityscape near " + p.name + " (representative photograph)"} loading="eager" decoding="async" width="1000" height="760" />
                <figcaption>📍 {p.name}, {loc} — representative photograph</figcaption>
              </figure>
              <a className="gp-btn gp-btn-green" style={{ marginTop: 14 }}
                href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.name + ", " + loc)}
                target="_blank" rel="noopener">📍 View on Google Maps →</a>
            </div>
            <div>
              <h3 className="gp-h3 serif">A Prime Address with Seamless Connectivity</h3>
              <p className="gp-body">{p.locality}</p>
              <div className="gp-loc-cards">
                <button type="button" onClick={() => openPopup(p, "Location")}>📍<b>{loc}</b><span>Get exact location &amp; directions</span></button>
                <Link to={"/projects-in-" + p.city}>🏢<b>Godrej Projects in {p.cityName}</b><span>Explore all projects nearby</span></Link>
                <button type="button" onClick={() => openPopup(p, "Site Visit")}>📅<b>Free Site Visit Assistance</b><span>Book a guided visit with our desk</span></button>
                <a href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click", { project: p.slug })}>☎<b>Exact Location on Call</b><span>{SITE.phoneDisplay}</span></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="rera" className="gp-sec alt gp-anchor-sec">
        <div className="gp-wrap">
          <p className="gp-eyebrow center">— Project Specifications &amp; RERA Details —</p>
          <h2 className="gp-h2 center">Specifications &amp; Project Details</h2>
          <p className="gp-sub center">Construction quality, premium finishes and regulatory details of {p.name}, {loc}.</p>
          <div className="gp-spec-grid">
            <figure className="gp-photo">
              <img src="/images/home-new/cfg-3.webp" alt="Premium balcony and living space (representative photograph)" loading="eager" decoding="async" width="760" height="900" />
              <figcaption>Representative photograph</figcaption>
            </figure>
            <div className="gp-spec-card">
              <h3>Project Specifications <span>(indicative)</span></h3>
              <ul>
                <li><b>Structure</b><span>RCC framed structure with seismic design</span></li>
                <li><b>Walls &amp; Finish</b><span>Premium quality paint / texture finish</span></li>
                <li><b>Flooring</b><span>Vitrified tiles in living, dining &amp; bedrooms</span></li>
                <li><b>Doors &amp; Windows</b><span>Engineered doors, aluminium/UPVC windows</span></li>
                <li><b>Kitchen</b><span>Modular kitchen with granite countertop</span></li>
                <li><b>Bathrooms</b><span>Branded sanitary ware and CP fittings</span></li>
                <li><b>Electrical</b><span>Concealed wiring with modular switches</span></li>
                <li><b>Elevators</b><span>High-speed passenger and service elevators</span></li>
              </ul>
              <p className="gp-note">Indicative specifications — final specifications are as per the agreement with the developer.</p>
            </div>
            <div className="gp-rera-card">
              <h3>🛡️ RERA &amp; Project Details</h3>
              <table><tbody>
                <tr><th>Project Name</th><td>{p.name}</td></tr>
                <tr><th>Developer</th><td>Godrej Properties</td></tr>
                <tr><th>Location</th><td>{loc}</td></tr>
                <tr><th>Project Type</th><td>{p.type}{p.config ? " — " + p.config : ""}</td></tr>
                <tr><th>Status</th><td>{p.status}</td></tr>
                <tr className="hl"><th>RERA Registration</th><td>{p.rera || "Verify on " + reraName}</td></tr>
                <tr><th>RERA Website</th><td><a href={reraUrl} target="_blank" rel="noopener">{reraUrl.replace("https://", "")}</a></td></tr>
              </tbody></table>
              <p className="gp-note">ⓘ {p.rera
                ? "The project is registered under " + reraName + ". Please verify the latest details, approvals and status on the official RERA website."
                : p.reraNote || "Please verify registration status on the " + reraName + " portal before booking."}</p>
            </div>
          </div>
          <div className="gp-strip-cards">
            {["RERA Transparency","Trusted Developer","Quality Construction","Premium Specifications","Assured Compliance"].map((s) => (
              <button type="button" key={s} onClick={() => openPopup(p, "Enquiry")}>{s}</button>
            ))}
          </div>
          <div className="gp-cta-row center">
            <button type="button" className="gp-btn gp-btn-green" onClick={() => openPopup(p, "Brochure")}>⬇ Download Project Brochure</button>
            <button type="button" className="gp-btn gp-btn-ghost" onClick={() => openPopup(p, "Site Visit")}>Request a Site Visit</button>
          </div>
        </div>
      </section>

      <section id="faqs" className="gp-sec gp-anchor-sec">
        <div className="gp-wrap">
          <p className="gp-eyebrow center">— About the Project &amp; FAQs —</p>
          <h2 className="gp-h2 center">{p.name} – Complete Buyer Guide</h2>
          <p className="gp-sub center">Detailed insights, key advantages and commonly asked questions to help you make an informed decision.</p>
          <div className="gp-split">
            <div>
              <h3 className="gp-h3 serif">About {p.name}, {loc}</h3>
              <p className="gp-body">{p.overview}</p>
              <p className="gp-body">{p.locality}</p>
              <h3 className="gp-h3 serif">Who Is It For?</h3>
              <p className="gp-body">{p.name} is an ideal choice for homebuyers looking for {p.config || p.type.toLowerCase()} in {p.cityName}, spacious family homes and a well-connected, green neighbourhood — and for investors seeking long-term value with a trusted developer.</p>
            </div>
            <div className="gp-faq-card">
              <h3>❓ Frequently Asked Questions (FAQs)</h3>
              {faqs.map((f, i) => (
                <details key={i} className="gp-faq"><summary>{f.q}</summary><p>{f.a}</p></details>
              ))}
            </div>
          </div>
          <div className="gp-banner">
            <div><h3 className="serif">Still Have Questions?</h3>
              <p>Get in touch with our team for the latest updates, price details and a personalized site visit.</p></div>
            <button type="button" className="gp-btn gp-btn-gold" onClick={() => openPopup(p, "Enquiry")}>Enquire Now →</button>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="gp-sec alt">
          <div className="gp-wrap">
            <p className="gp-eyebrow center">— Explore More —</p>
            <h2 className="gp-h2 center">Other Godrej Projects in {p.cityName}</h2>
            <p className="gp-sub center">Discover more premium developments by Godrej Properties — new launches first, then ongoing, under construction and delivered projects.</p>
            <div className="gp-related">{related.map((r) => <ProjectCard key={r.slug} p={r} />)}</div>
            <div className="gp-banner">
              <div><h3 className="serif">Interested in Godrej Projects in {p.cityName}?</h3>
                <p>Get expert assistance, latest price details and site visit support.</p></div>
              <Link className="gp-btn gp-btn-gold" to={"/projects-in-" + p.city}>Explore {p.cityName} Projects →</Link>
            </div>
          </div>
        </section>
      )}

      <section id="enquire" className="gp-sec gp-anchor-sec">
        <div className="gp-wrap">
          <div className="gp-final">
            <img className="gp-final-bg" src="/images/home-new/enquire.webp" alt="" loading="eager" decoding="async" width="1400" height="800" />
            <div className="gp-final-shade" aria-hidden="true" />
            <div className="gp-final-in">
              <div className="gp-final-copy">
                <p className="gp-eyebrow light">— Enquire Now —</p>
                <h2 className="serif">Take the Next Step Towards Your Dream Home</h2>
                <p>Interested in {p.name}, {loc}? Connect with our property consultants to enquire about configurations, latest prices, floor plans and site visit availability.</p>
                <ul>
                  <li>💰 Latest Price &amp; Availability Updates</li>
                  <li>📄 Project Brochure &amp; Floor Plans</li>
                  <li>👥 Personalised Property Assistance</li>
                  <li>📅 Site Visit Assistance</li>
                </ul>
                <p className="gp-final-call">Call us for more details<br />
                  <a href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click", { project: p.slug })}>{SITE.phoneDisplay}</a>
                </p>
              </div>
              <div className="gp-final-form"><LeadForm p={p} variant="final" /></div>
            </div>
          </div>
          <p className="gp-note center" style={{ marginTop: 18 }}>
            Authorized channel partner website for Godrej Properties projects in Delhi NCR. Project names, logos and images belong to their respective owners. Prices and availability are indicative and subject to change — please verify RERA details on the official portal before booking.
          </p>
        </div>
      </section>
    </div>
  );
}

export { PROJECTS };

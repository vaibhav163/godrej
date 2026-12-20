import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Seo, { PAGE_SEO } from "../components/Seo.jsx";
import { useToast } from "../components/Toast.jsx";
import { SITE } from "../config.js";
import { BLOGS } from "../data/blogs.js";
import { PROJECTS, sortProjects } from "../data/projects.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { track } from "../lib/tracking.js";

// Homepage recreated from user's 11 reference images (coded sections).
// ORDER RULE: New Launch first, then Ongoing, then Under Construction,
// then Delivered/Possession Ready — sortProjects() everywhere.
const SORTED = sortProjects(PROJECTS);

function openPopup(slug, intent) {
  window.dispatchEvent(new CustomEvent("open-lead-popup", { detail: { slug, intent } }));
}
function bhkNums(p) {
  return (p.config.match(/[0-9]+(?:\.[0-9]+)?(?=\s*(?:,|&|\+|BHK))/g) || []).map(Number);
}
function countBhk(n) {
  return PROJECTS.filter((p) => bhkNums(p).includes(n)).length;
}

const GRAPHIC_HERO = new Set(["godrej-astra","godrej-summit","godrej-verano","the-plaza-at-godrej-woods","godrej-samaris"]);
function Card({ p }) {
  const img = GRAPHIC_HERO.has(p.slug) ? "/images/home-new/cat-0.webp" : p.hero;
  const badgeCls = p.status === "New Launch" ? "gh-badge new" : p.status === "Possession Ready" ? "gh-badge ready" : "gh-badge";
  return (
    <article className="gh-card">
      <Link className="gh-card-media" to={"/projects/" + p.slug} aria-label={"View " + p.name}>
        <img src={img} alt={p.name + " — " + p.location} loading="eager" decoding="async" width="640" height="420" />
        <span className={badgeCls}>{p.status === "Possession Ready" ? "Ready to Move" : p.status}</span>
      </Link>
      <div className="gh-card-body">
        <h3><Link to={"/projects/" + p.slug}>{p.name}</Link></h3>
        <p className="gh-loc">⌖ {p.location}</p>
        <p className="gh-conf">{p.config}</p>
        <div className="gh-facts">
          <span>▦<small>{p.type}</small></span>
          <span>⌖<small>{p.cityName}</small></span>
          <span>✓<small>{p.rera ? "RERA Registered" : "Verify on RERA"}</small></span>
        </div>
        <button type="button" className="gh-price" onClick={() => openPopup(p.slug, "Price List")}>
          Price on Request →
        </button>
        <Link className="gh-btn" to={"/projects/" + p.slug}>View Details →</Link>
      </div>
    </article>
  );
}

const LOCATIONS = [
  { name: "Noida", img: "/images/home-new/loc-0.webp", text: "Premium apartments with excellent connectivity", to: "/projects-in-noida", count: () => PROJECTS.filter((p) => p.city === "noida").length },
  { name: "Greater Noida", img: "/images/home-new/loc-1.webp", text: "Spacious homes in a well-planned neighborhood", to: "/projects-in-greater-noida", count: () => PROJECTS.filter((p) => p.city === "greater-noida").length },
  { name: "Greater Noida West", img: "/images/home-new/loc-2.webp", text: "Modern living with strong growth potential", to: "/projects?city=greater-noida&q=" + encodeURIComponent("Greater Noida West"), count: () => PROJECTS.filter((p) => p.location.includes("Greater Noida West")).length },
  { name: "Gurugram", img: "/images/home-new/loc-3.webp", text: "Luxury residences in a thriving business hub", to: "/projects-in-gurgaon", count: () => PROJECTS.filter((p) => p.city === "gurgaon").length },
  { name: "Delhi", img: "/images/home-new/loc-4.webp", text: "Prime locations with urban convenience", to: "/projects-in-delhi", count: () => PROJECTS.filter((p) => p.city === "delhi").length },
];

const CONFIGS = [
  { label: "1 BHK Flats", img: "/images/home-new/cfg-0.webp", text: "Compact & smart homes for modern living", to: "/projects?bhk=1", count: () => countBhk(1) },
  { label: "2 BHK Flats", img: "/images/home-new/cfg-1.webp", text: "Well-designed homes with space, comfort and value", to: "/projects?bhk=2", count: () => countBhk(2) },
  { label: "3 BHK Flats", img: "/images/home-new/cfg-2.webp", text: "Spacious residences for growing families", to: "/projects?bhk=3", count: () => countBhk(3) },
  { label: "4 BHK Flats", img: "/images/home-new/cfg-3.webp", text: "Expansive homes with premium features", to: "/projects?bhk=4", count: () => countBhk(4) },
  { label: "Luxury Villas", img: "/images/home-new/cfg-4.webp", text: "Exclusive villa residences with privacy and space", to: "/projects?bhk=villa", count: () => PROJECTS.filter((p) => /villa/i.test(p.config)).length },
];

const TABS = [
  { key: "noida", name: "Noida", to: "/projects-in-noida", list: () => SORTED.filter((p) => p.city === "noida") },
  { key: "greater-noida", name: "Greater Noida", to: "/projects-in-greater-noida", list: () => SORTED.filter((p) => p.city === "greater-noida") },
  { key: "gnw", name: "Greater Noida West", to: "/projects?city=greater-noida&q=" + encodeURIComponent("Greater Noida West"), list: () => SORTED.filter((p) => p.location.includes("Greater Noida West")) },
  { key: "gurgaon", name: "Gurugram", to: "/projects-in-gurgaon", list: () => SORTED.filter((p) => p.city === "gurgaon") },
  { key: "delhi", name: "Delhi", to: "/projects-in-delhi", list: () => SORTED.filter((p) => p.city === "delhi") },
];

const CATEGORIES = [
  { label: "Residential Properties", img: "/images/home-new/cat-0.webp", text: "Premium 2, 3 & 4 BHK flats and apartments for modern living.", to: "/projects?type=Residential", cta: "Explore Residential", count: () => PROJECTS.filter((p) => p.type === "Residential").length },
  { label: "Commercial Properties", img: "/images/home-new/cat-1.webp", text: "Retail spaces and business locations in prime growth corridors.", to: "/projects?type=Commercial", cta: "Explore Commercial", count: () => PROJECTS.filter((p) => p.type === "Commercial").length },
  { label: "New Launch Projects", img: "/images/home-new/cat-2.webp", text: "Upcoming Godrej projects with modern design and lifestyle amenities.", to: "/projects?status=" + encodeURIComponent("New Launch"), cta: "Explore New Launches", count: () => PROJECTS.filter((p) => p.status === "New Launch").length },
  { label: "Ready-to-Move Properties", img: "/images/home-new/cat-3.webp", text: "Hassle-free homes in well-developed locations of Delhi NCR.", to: "/projects?status=" + encodeURIComponent("Possession Ready"), cta: "Explore Ready-to-Move", count: () => PROJECTS.filter((p) => p.status === "Possession Ready").length },
];

const FAQS = [
  ["Where are Godrej Properties available in Delhi NCR?", "Across Noida, Greater Noida (including Greater Noida West), Gurugram and Delhi — " + PROJECTS.length + " projects are listed on this channel-partner website, new launches first."],
  ["What configurations are available in Godrej projects?", "1, 2, 3, 4 and 5 BHK residences, luxury villas in the Golf Links township, and select retail/commercial spaces. Use the configuration cards above to filter."],
  ["Are Godrej projects a good investment option?", "That depends on your budget, timeline and the specific project. Compare RERA registration, possession timeline and the full cost sheet before deciding — our desk can share official details for any project."],
  ["Do Godrej projects offer ready-to-move homes?", "Yes — projects marked Ready to Move (Possession Ready) are listed after new launches and under-construction projects. Tap Explore Ready-to-Move above."],
  ["What makes Godrej Properties different?", "The Godrej Group legacy since 1897, a focus on thoughtful design, sustainability and green open spaces across its developments."],
  ["How can I get the latest price and availability?", "Tap Price on Request on any project, fill the enquiry form below, or call " + SITE.phoneDisplay + " — prices are confirmed on enquiry with a dated cost sheet."],
];

export default function Home() {
  const navigate = useNavigate();
  const toast = useToast();
  const [tab, setTab] = useState("noida");
  const [loc, setLoc] = useState("");
  const [bhk, setBhk] = useState("");
  const [type, setType] = useState("Residential");
  const [form, setForm] = useState({ name: "", phone: "", email: "", project: SORTED[0].slug, message: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  useEffect(() => { track("page_view", { view: "home" }); }, []);

  const featured = useMemo(() => SORTED.slice(0, 4), []);
  const activeTab = TABS.find((t) => t.key === tab) || TABS[0];
  const tabList = activeTab.list().slice(0, 4);
  const blog = BLOGS[0];

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Godrej Properties Projects in Noida, Greater Noida, Gurgaon & Delhi",
    itemListElement: SORTED.map((p, i) => ({
      "@type": "ListItem", position: i + 1,
      name: p.name + " — " + (p.location || p.cityName),
      url: SITE.url + "/projects/" + p.slug,
    })),
  };

  function onSearch(e) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (loc === "gnw") { q.set("city", "greater-noida"); q.set("q", "Greater Noida West"); }
    else if (loc) q.set("city", loc);
    if (bhk) q.set("bhk", bhk);
    if (type) q.set("type", type);
    navigate("/projects?" + q.toString());
  }

  async function onEnquire(e) {
    e.preventDefault();
    const errs = {};
    if (!validName(form.name)) errs.name = "Please enter your name.";
    if (!validPhone(form.phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = "Enter a valid email address.";
    setErrors(errs);
    if (Object.keys(errs).length) { toast("Please fix the highlighted fields and try again.", "err"); return; }
    const projectName = (PROJECTS.find((p) => p.slug === form.project) || {}).name || "General enquiry";
    const bits = ["Site visit / callback enquiry via homepage form."];
    if (form.email.trim()) bits.push("Email: " + form.email.trim());
    if (form.message.trim()) bits.push(form.message.trim());
    setSending(true);
    const sent = await submitLead(
      { name: form.name.trim(), phone: form.phone.trim(), project: projectName, message: bits.join(" "), _subject: "New Godrej enquiry — " + projectName, _template: "table" },
      form.project, toast
    );
    setSending(false);
    if (sent) setForm({ name: "", phone: "", email: "", project: SORTED[0].slug, message: "" });
  }

  return (
    <div className="gh">
      <Seo title={PAGE_SEO.home.t} description={PAGE_SEO.home.d} path="" jsonLd={homeJsonLd} />

      {/* 1 — Hero + search */}
      <section className="gh-hero">
        <img className="gh-hero-bg" src="/images/home-new/hero-pool.webp" alt="" fetchPriority="high" width="1250" height="932" />
        <div className="gh-hero-shade" aria-hidden="true" />
        <div className="gh-wrap gh-hero-in">
          <p className="gh-eyebrow light">Premium Residential Projects by <b>Godrej Properties</b></p>
          <h1>Find Your Dream Home<br />in Delhi NCR</h1>
          <p className="gh-lede">Explore premium 2 BHK, 3 BHK &amp; 4 BHK flats by Godrej Properties in Noida, Greater Noida, Gurgaon and Delhi. Authorized channel partner desk — new launches first.</p>
          <div className="gh-cta-row">
            <Link className="gh-btn gold lg" to="/projects">Explore Projects →</Link>
            <button type="button" className="gh-btn outline lg" onClick={() => openPopup(SORTED[0].slug, "Site Visit")}>▦ Book a Site Visit</button>
          </div>
        </div>
        <form className="gh-wrap gh-search" onSubmit={onSearch} role="search" aria-label="Search properties">
          <label>⌖ <span>Location<small>
            <select value={loc} onChange={(e) => setLoc(e.target.value)} aria-label="Location">
              <option value="">Select Location</option>
              <option value="noida">Noida</option>
              <option value="greater-noida">Greater Noida</option>
              <option value="gnw">Greater Noida West</option>
              <option value="gurgaon">Gurugram</option>
              <option value="delhi">Delhi</option>
            </select></small></span></label>
          <label>⌂ <span>Configuration<small>
            <select value={bhk} onChange={(e) => setBhk(e.target.value)} aria-label="Configuration">
              <option value="">2 BHK, 3 BHK, 4 BHK</option>
              <option value="1">1 BHK</option><option value="2">2 BHK</option>
              <option value="3">3 BHK</option><option value="4">4 BHK</option>
              <option value="villa">Luxury Villas</option>
            </select></small></span></label>
          <label>⬔ <span>Property Type<small>
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Property type">
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
              <option value="">All Types</option>
            </select></small></span></label>
          <button type="submit" className="gh-btn lg">⌕ Search Properties</button>
        </form>
      </section>

      {/* 2 — Location */}
      <section className="gh-sec">
        <div className="gh-wrap">
          <p className="gh-eyebrow center">— Explore Godrej Properties —</p>
          <h2 className="gh-h2 center">Find Homes by Location</h2>
          <p className="gh-sub center">Discover Godrej residential projects across top locations in Delhi NCR, including Noida, Greater Noida, Greater Noida West, Gurugram and Delhi.</p>
          <div className="gh-grid5">
            {LOCATIONS.map((l) => (
              <article className="gh-loc-card" key={l.name}>
                <img src={l.img} alt={"Godrej projects in " + l.name + " (representative photograph)"} loading="eager" decoding="async" width="440" height="388" />
                <div className="gh-loc-body">
                  <h3>⌖ {l.name}</h3>
                  <p>{l.text}</p>
                  <p className="gh-count">{l.count()} project{l.count() === 1 ? "" : "s"} listed</p>
                  <Link className="gh-btn white" to={l.to}>Explore Projects →</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3 — Featured (new launch first) */}
      <section className="gh-sec alt">
        <div className="gh-wrap">
          <div className="gh-head-row">
            <div>
              <p className="gh-eyebrow">Featured Projects —</p>
              <h2 className="gh-h2">New Launch &amp; Top Godrej Projects</h2>
              <p className="gh-sub">Explore the latest Godrej projects first — new launches, then ongoing and under-construction homes across Delhi NCR.</p>
            </div>
            <Link className="gh-btn" to="/projects">View All Projects →</Link>
          </div>
          <div className="gh-grid4">{featured.map((p) => <Card key={p.slug} p={p} />)}</div>
        </div>
      </section>

      {/* 4 — Configuration */}
      <section className="gh-sec">
        <div className="gh-wrap">
          <p className="gh-eyebrow center">— Explore Properties by Configuration —</p>
          <h2 className="gh-h2 center">Find the Right Home for Your Needs</h2>
          <p className="gh-sub center">Choose from a wide range of Godrej residential projects, from well-planned 1 BHK homes to spacious 2, 3 &amp; 4 BHK flats and luxurious villas across Delhi NCR.</p>
          <div className="gh-grid5">
            {CONFIGS.map((c) => (
              <article className="gh-tile" key={c.label}>
                <img src={c.img} alt={c.label + " interior (representative photograph)"} loading="eager" decoding="async" width="440" height="352" />
                <div className="gh-tile-body">
                  <h3>▦ {c.label}</h3>
                  <p>{c.text}</p>
                  <p className="gh-count">{c.count()} project{c.count() === 1 ? "" : "s"}</p>
                  <Link className="gh-btn" to={c.to}>Explore {c.label.replace(" Flats", "")} →</Link>
                </div>
              </article>
            ))}
          </div>
          <div className="gh-trust">
            <span>✦ Trusted Developer<small>Godrej Properties</small></span>
            <span>⌖ Prime Locations<small>Across Delhi NCR</small></span>
            <span>▦ Wide Configurations<small>1, 2, 3 &amp; 4 BHK</small></span>
            <span>❧ Modern Amenities<small>&amp; Green Living</small></span>
          </div>
        </div>
      </section>

      {/* 5 — City tabs */}
      <section className="gh-sec alt">
        <div className="gh-wrap">
          <p className="gh-eyebrow center">— Godrej Projects in Delhi NCR —</p>
          <h2 className="gh-h2 center">Explore Godrej Projects Across Delhi NCR</h2>
          <p className="gh-sub center">Discover a wide range of Godrej residential projects in prime locations, offering modern homes, thoughtful design and a premium lifestyle. New launches shown first in every city.</p>
          <div className="gh-tabs" role="tablist" aria-label="Projects by city">
            {TABS.map((t) => (
              <button key={t.key} type="button" role="tab" aria-selected={tab === t.key}
                className={"gh-tab" + (tab === t.key ? " on" : "")} onClick={() => setTab(t.key)}>
                ⌖ {t.name}
              </button>
            ))}
          </div>
          <div className="gh-head-row">
            <h3 className="gh-h3">Godrej Projects in {activeTab.name}</h3>
            <Link className="gh-sec-link" to={activeTab.to}>View All {activeTab.name} Projects →</Link>
          </div>
          <div className="gh-grid4">
            {tabList.length ? tabList.map((p) => <Card key={p.slug} p={p} />) : <p>No projects listed here right now — ask us what is coming up.</p>}
          </div>
        </div>
      </section>

      {/* 6 — Category */}
      <section className="gh-sec">
        <div className="gh-wrap">
          <p className="gh-eyebrow center">— Explore Properties by Category —</p>
          <h2 className="gh-h2 center">Choose a Property Type that Suits You</h2>
          <p className="gh-sub center">Explore a diverse portfolio of Godrej properties, including residential homes, commercial spaces, new launches and ready-to-move-in residences across Delhi NCR.</p>
          <div className="gh-grid4">
            {CATEGORIES.map((c) => (
              <article className="gh-tile" key={c.label}>
                <img src={c.img} alt={c.label + " (representative photograph)"} loading="eager" decoding="async" width="590" height="352" />
                <div className="gh-tile-body">
                  <h3>{c.label}</h3>
                  <p>{c.text}</p>
                  <p className="gh-count">{c.count()} project{c.count() === 1 ? "" : "s"}</p>
                  <Link className="gh-btn" to={c.to}>{c.cta} →</Link>
                </div>
              </article>
            ))}
          </div>
          <div className="gh-trust">
            <span>✦ Trusted Brand<small>Godrej Properties</small></span>
            <span>⌖ Prime Locations<small>Across Delhi NCR</small></span>
            <span>▦ Wide Range of Options<small>Residential &amp; Commercial</small></span>
            <span>✓ For Every Homebuyer<small>New Launch &amp; Ready Homes</small></span>
          </div>
        </div>
      </section>

      {/* 7 — About + stats */}
      <section className="gh-sec alt">
        <div className="gh-wrap gh-two">
          <div>
            <p className="gh-eyebrow">About Godrej Properties —</p>
            <h2 className="gh-h2">A Trusted Name in Indian Real Estate</h2>
            <p className="gh-body">Godrej Properties is the real estate arm of the Godrej Group, a legacy brand with over 129 years of trust. Known for its quality, design and sustainability, Godrej Properties creates modern homes, vibrant communities and future-ready developments across India, including Noida, Greater Noida, Gurugram and Delhi.</p>
            <div className="gh-about-points">
              <span>🏆 <b>129+ Years</b><small>of Godrej Legacy</small></span>
              <span>❧ <b>Sustainable &amp; Green</b><small>Developments</small></span>
              <span>▦ <b>Premium Residential</b><small>&amp; Commercial Projects</small></span>
              <span>👥 <b>Trusted by Thousands</b><small>of Homebuyers</small></span>
            </div>
            <Link className="gh-btn" to="/projects">Explore Godrej Projects →</Link>
          </div>
          <figure className="gh-fig">
            <img src="/images/home-new/about.webp" alt="Godrej residential towers with pool and landscaped greens (representative photograph)" loading="eager" decoding="async" width="1100" height="810" />
            <figcaption>Representative photograph</figcaption>
          </figure>
        </div>
        <div className="gh-wrap">
          <div className="gh-stats">
            <span>✦ <b>129+</b><small>Years of Brand Legacy</small></span>
            <span>▦ <b>12</b><small>Cities in India</small></span>
            <span>👥 <b>1,00,000+</b><small>Happy Homebuyers</small></span>
            <span>❧ <b>Focus on</b><small>Sustainable Living</small></span>
          </div>
        </div>
      </section>

      {/* 8 — Lifestyle */}
      <section className="gh-sec">
        <div className="gh-wrap">
          <p className="gh-eyebrow center">— Premium Lifestyle &amp; Amenities —</p>
          <h2 className="gh-h2 center">A Lifestyle Crafted for Modern Living</h2>
          <p className="gh-sub center">Experience world-class amenities at Godrej residential projects, from wellness and recreation to sports and community spaces, designed for a balanced and elevated lifestyle.</p>
          <div className="gh-life">
            <figure className="gh-fig main">
              <img src="/images/home-new/life-main.webp" alt="Clubhouse and swimming pool at dusk (representative photograph)" loading="eager" decoding="async" width="1100" height="545" />
              <figcaption>Representative photograph</figcaption>
            </figure>
            <div className="gh-amen">
              <span>≈ Swimming Pool</span><span>▦ Clubhouse &amp; Social Spaces</span>
              <span>🏋 Fully Equipped Gym</span><span>❧ Wellness &amp; Yoga Zone</span>
              <span>🎾 Tennis Court</span><span>🌳 Landscaped Green Areas</span>
            </div>
          </div>
          <div className="gh-grid4 gh-life-row">
            {[["Gym & Fitness Centre", 0], ["Tennis Court", 1], ["Children's Play Area", 2], ["Jogging & Walking Track", 3]].map(([label, i]) => (
              <figure className="gh-fig small" key={label}>
                <img src={"/images/home-new/life-" + i + ".webp"} alt={label + " (representative photograph)"} loading="eager" decoding="async" width="576" height="220" />
                <figcaption>{label}</figcaption>
              </figure>
            ))}
          </div>
          <p className="gh-center"><Link className="gh-btn" to="/projects">Explore Projects with Premium Amenities →</Link></p>
        </div>
      </section>

      {/* 9 — Blogs (only real blog) */}
      <section className="gh-sec alt">
        <div className="gh-wrap">
          <p className="gh-eyebrow center">— Real Estate Blogs &amp; Market Insights —</p>
          <h2 className="gh-h2 center">Expert Insights for Homebuyers</h2>
          <p className="gh-sub center">Read project guides and real estate insights on Godrej Properties, home buying tips and property trends in Noida, Greater Noida, Gurugram and Delhi.</p>
          <div className="gh-grid3">
            {blog && (
              <article className="gh-tile">
                <img src={blog.img} alt={blog.imgAlt} loading="eager" decoding="async" width="720" height="440" />
                <div className="gh-tile-body">
                  <p className="gh-count">{blog.cat} · {blog.read}</p>
                  <h3><Link to={"/blogs/" + blog.slug}>{blog.title}</Link></h3>
                  <p>{blog.desc}</p>
                  <Link className="gh-btn" to={"/blogs/" + blog.slug}>Read Guide →</Link>
                </div>
              </article>
            )}
            <article className="gh-tile">
              <img src="/images/blog/godrej-arden-living-dining-interior.webp" alt="Premium living and dining interior (representative photograph)" loading="eager" decoding="async" width="720" height="440" />
              <div className="gh-tile-body">
                <p className="gh-count">Project Guide</p>
                <h3>Godrej Arden, Greater Noida</h3>
                <p>3 &amp; 4 BHK residences in Sigma III — highlights, RERA details and site-visit checks on the project page.</p>
                <Link className="gh-btn" to="/projects/godrej-arden">View Project →</Link>
              </div>
            </article>
            <article className="gh-tile">
              <img src="/images/home-new/loc-0.webp" alt="Noida residential towers (representative photograph)" loading="eager" decoding="async" width="440" height="388" />
              <div className="gh-tile-body">
                <p className="gh-count">Buyer Guides</p>
                <h3>All Blogs &amp; Buyer Guides</h3>
                <p>Every published guide on this website — new guides are added as projects launch.</p>
                <Link className="gh-btn" to="/blogs">View All Blogs →</Link>
              </div>
            </article>
          </div>
          <p className="gh-center"><Link className="gh-btn" to="/blogs">View All Blogs →</Link></p>
        </div>
      </section>

      {/* 10 — Premium + FAQ */}
      <section className="gh-sec">
        <div className="gh-wrap gh-two">
          <div>
            <p className="gh-eyebrow">Godrej Homes in Delhi NCR —</p>
            <h2 className="gh-h2">Premium Godrej Homes for Modern Lifestyles</h2>
            <p className="gh-body">Explore a wide range of Godrej Properties in Noida, Greater Noida, Gurugram and Delhi, offering thoughtfully designed 2 BHK, 3 BHK and 4 BHK flats. Known for quality, sustainability and modern architecture, Godrej homes provide a perfect blend of comfort, connectivity and long-term value for homebuyers and investors.</p>
            <div className="gh-about-points four">
              <span>⌖<b>Prime Locations</b></span>
              <span>▦<b>Thoughtful Design</b></span>
              <span>❧<b>Sustainable Living</b></span>
              <span>↗<b>Long-term Value</b></span>
            </div>
            <Link className="gh-btn" to="/projects">Explore Godrej Projects →</Link>
          </div>
          <figure className="gh-fig">
            <img src="/images/home-new/premium-interior.webp" alt="Premium living room with balcony view (representative photograph)" loading="eager" decoding="async" width="1100" height="625" />
            <figcaption>Representative photograph</figcaption>
          </figure>
        </div>
      </section>
      <section className="gh-faq">
        <div className="gh-wrap">
          <p className="gh-eyebrow center light">— FAQs —</p>
          <h2 className="gh-h2 center light">Frequently Asked Questions</h2>
          <p className="gh-sub center light">Find answers to common questions about Godrej projects, home buying, pricing and locations in Delhi NCR.</p>
          <div className="gh-faq-grid">
            {FAQS.map(([q, a]) => (
              <details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>

      {/* 11 — Enquire */}
      <section className="gh-sec gh-enquire">
        <div className="gh-wrap">
          <p className="gh-eyebrow center">— Get in Touch —</p>
          <h2 className="gh-h2 center">Enquire Now &amp; Schedule a Site Visit</h2>
          <p className="gh-sub center">Interested in a Godrej Properties project? Share your details and our <b>property expert</b> will get in touch with the latest project information, availability <b>and site visit</b> options.</p>
          <div className="gh-enquire-grid">
            <div className="gh-enquire-left">
              <div className="gh-trust left">
                <span>🎧 Expert Assistance</span>
                <span>▦ Project Site Visit</span>
                <span>▤ Latest Availability</span>
              </div>
              <figure className="gh-fig">
                <img src="/images/home-new/enquire.webp" alt="Godrej residential towers with landscaped lawns (representative photograph)" loading="eager" decoding="async" width="1200" height="612" />
                <figcaption>Representative photograph</figcaption>
              </figure>
              <div className="gh-contact-strip">
                <a href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click")}>☎ {SITE.phoneDisplay}</a>
                <span>⌖ Delhi NCR</span>
              </div>
            </div>
            <form className="gh-form" noValidate onSubmit={onEnquire}>
              <h3>Request a Callback</h3>
              <p>Fill in your details and our team will contact you shortly.</p>
              <div className="gh-form-row">
                <label>Your Name *
                  <input name="name" autoComplete="name" placeholder="Your Name *" value={form.name}
                    aria-invalid={String(!!errors.name)} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  {errors.name && <span className="field-err">{errors.name}</span>}
                </label>
                <label>Mobile Number *
                  <input name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="Mobile Number *" value={form.phone}
                    aria-invalid={String(!!errors.phone)} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  {errors.phone && <span className="field-err">{errors.phone}</span>}
                </label>
              </div>
              <label>Email Address
                <input name="email" type="email" autoComplete="email" placeholder="Email Address" value={form.email}
                  aria-invalid={String(!!errors.email)} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                {errors.email && <span className="field-err">{errors.email}</span>}
              </label>
              <label>Select Interested Project
                <select name="project" value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })}>
                  {SORTED.map((p) => <option key={p.slug} value={p.slug}>{p.name} — {p.location}</option>)}
                  <option value="general">General enquiry — help me choose</option>
                </select>
              </label>
              <label>Your Message (Optional)
                <textarea name="message" rows="3" placeholder="Your Message (Optional)" value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </label>
              <button type="submit" className="gh-btn lg full" disabled={sending}>{sending ? "Sending…" : "Submit Enquiry →"}</button>
              <p className="fineprint">Authorized channel partner desk. Submitting sends your details by email; prices confirmed on enquiry.</p>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

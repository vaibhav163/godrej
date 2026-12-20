import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { projectLocLine } from "../components/ProjectCard.jsx";
import Seo from "../components/Seo.jsx";
import { useToast } from "../components/Toast.jsx";
import { SITE } from "../config.js";
import { PROJECTS, projectBySlug, sortProjects, waLink } from "../data/projects.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { track } from "../lib/tracking.js";
import NotFound from "./NotFound.jsx";

/* Godrej project page — exact-match rebuild of the 13 Godrej Woods
   reference images (user: "make same as the images i have shared"),
   coded sections, data-adapted for all 34 projects. Photo areas use
   crops from the reference images (Woods) / project & representative
   photos (others, captioned). Facts from src/data/projects.js;
   unverified size/distance stays On Request / factual cards. */

const CITY_REGION = { noida: "Uttar Pradesh", "greater-noida": "Uttar Pradesh", gurgaon: "Haryana", delhi: "Delhi" };
const RERA_PORTAL = {
  noida: ["UP RERA", "https://www.up-rera.in"],
  "greater-noida": ["UP RERA", "https://www.up-rera.in"],
  gurgaon: ["Haryana RERA", "https://haryanarera.gov.in"],
  delhi: ["Delhi RERA", "https://rera.delhi.gov.in"],
};
const GRAPHIC_HERO = new Set(["godrej-astra", "godrej-summit", "godrej-verano", "the-plaza-at-godrej-woods", "godrej-samaris"]);
const CITY_IMG = { noida: "/images/home-new/loc-0.webp", "greater-noida": "/images/home-new/loc-1.webp", gurgaon: "/images/home-new/loc-3.webp", delhi: "/images/home-new/loc-4.webp" };
const W = "/images/woods-ref/";

/* ---- line icons (stroke, currentColor) ---- */
const P = {
  pin: "M12 21s-7-5.6-7-11a7 7 0 1 1 14 0c0 5.4-7 11-7 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  tree: "M12 3a5 5 0 0 1 5 5c2 .6 3 2 3 3.7A4.3 4.3 0 0 1 15.7 16H8.3A4.3 4.3 0 0 1 4 11.7C4 10 5 8.6 7 8a5 5 0 0 1 5-5z M12 16v5 M9 21h6",
  building: "M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16 M15 10h3a1 1 0 0 1 1 1v10 M3 21h18 M8 8h2m2 0h2M8 12h2m2 0h2M8 16h2m2 0h2",
  leaf: "M5 19C5 10 11 4 20 4c0 9-6 15-15 15z M5 19c3-6 7-10 12-12",
  download: "M12 4v11m0 0 4-4m-4 4-4-4 M4 19h16",
  calendar: "M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z M4 10h16 M8 3v4m8-4v4",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5",
  phone: "M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  mail: "M4 6h16v12H4z M4 7l8 6 8-6",
  home: "M4 11l8-7 8 7 M6 10v10h12V10 M10 20v-6h4v6",
  wallet: "M3 7h15a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 7V6a2 2 0 0 1 2-2h12 M16.5 14h.01",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M8.5 14 7 21l5-2.5L17 21l-1.5-7 M12 6l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2L8.8 8.3 11 8z",
  club: "M3 10l9-6 9 6 M5 10v9m4.5-9v9m5-9v9M19 10v9 M3 21h18 M3 19h18",
  pool: "M2 17c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0 M2 21c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0 M7 14V6a2 2 0 0 1 4 0 M14 14V6a2 2 0 0 1 4 0",
  gym: "M7 8v8M17 8v8M4 10v4m16-4v4M7 12h10",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  star: "M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z",
  plan: "M4 4h16v16H4z M4 12h8V4 M12 12h8 M12 12v8",
  image: "M4 5h16v14H4z M4 16l5-5 3 3 3-3 5 5 M9 9a1.6 1.6 0 1 0 0-.01",
  coins: "M12 3v18 M7 7.5c0-1.4 2.2-2.5 5-2.5s5 1.1 5 2.5-2.2 2.5-5 2.5-5 1.1-5 2.5 2.2 2.5 5 2.5 5-1.1 5-2.5",
  doc: "M7 3h7l4 4v14H7z M14 3v4h4 M10 12h5m-5 4h5",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.5 9.5A2.5 2.5 0 1 1 12 12v2 M12 17h.01",
  key: "M14 10a4 4 0 1 0 4 4c.5 0 1-.1 1.5-.3L21 15l-1.5 1.5L18 15l-1.5 1.5L14 14 M10.5 13.5 4 20v1h1l1-1 1 1 2.5-2.5",
  layers: "M12 3l9 5-9 5-9-5z M3 13l9 5 9-5 M3 17.5l9 5 9-5",
  shield: "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z M9 12l2 2 4-4",
  diamond: "M7 4h10l3 5-8 11L4 9z M4 9h16 M12 20L8.5 9 11 4m2 0 2.5 5L12 20",
  road: "M6 21L10 3m8 18L14 3 M12 7v2m0 4v2m0 4v2",
  lotus: "M12 20c-4 0-8-2.5-9-7 3 0 6 1 7.5 3C10 12 10.5 8 12 5c1.5 3 2 7 1.5 11C15 14 18 13 21 13c-1 4.5-5 7-9 7z",
  spa: "M7 18h10a2.5 2.5 0 0 1 0 5H7a2.5 2.5 0 0 1 0-5z M9 12h6a2 2 0 0 1 0 4H9a2 2 0 0 1 0-4z M12 4a2 2 0 0 1 2 2c0 1.5-2 2-2 2s-2-.5-2-2a2 2 0 0 1 2-2z",
  hall: "M4 5h16v14H4z M4 9h16 M8 5v14m8-14v14 M11 12l3 2-3 2z",
  umbrella: "M12 3a8 8 0 0 1 8 8H4a8 8 0 0 1 8-8z M12 11v7a2.5 2.5 0 0 0 5 0",
  car: "M5 16l1.5-6A2 2 0 0 1 8.4 8.5h7.2a2 2 0 0 1 1.9 1.5L19 16 M4 16h16v4h-2.5M4 20h2.5 M7.5 20a1.8 1.8 0 1 0 0-.01M16.5 20a1.8 1.8 0 1 0 0-.01",
  tennis: "M14 4a5 5 0 1 0 5 5 M14 4l7 7-3.5 3.5L10 7z M9 15l-5 5",
  kids: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3.5 20c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5 M16.5 8.5a3 3 0 0 1 0 5.5 M17.5 15.7c1.6.5 2.7 1.8 3.2 4.3",
  sofa: "M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3 M3 13a2 2 0 0 1 4 0v1h10v-1a2 2 0 0 1 4 0v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M6 20v-2m12 2v-2",
  balcony: "M4 21V4m16 17V4 M4 12h16 M8 12v9m4-9v9m4-9v9",
  bed: "M3 18v-8m0 5h18v3 M3 15h18 M6 15v-2.5A1.5 1.5 0 0 1 7.5 11H11a3 3 0 0 1 3 3v1",
  bath: "M4 12h16a1 1 0 0 1-1 5H7a4 4 0 0 1-4-4z M6 12V6a2 2 0 0 1 4 0",
  area: "M4 9V4h5M20 15v5h-5M4 4l6 6m10 10-6-6",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v6 M12 7.5h.01",
  metro: "M6 4h12a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2z M4 11h16 M8 21l1.5-3m5 3L16 18 M8.5 14.5h.01M15.5 14.5h.01",
  flag: "M5 21V4 M5 5h12l-2.5 3.5L17 12H5",
  hospital: "M5 21V5a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v16 M3 21h18 M12 8v6m-3-3h6",
  school: "M12 4l10 4-10 4L2 8z M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5 M22 8v6",
  headset: "M4 13a8 8 0 0 1 16 0 M4 13v3a2 2 0 0 0 2 2h1v-7H6a2 2 0 0 0-2 2z M20 13v3a2 2 0 0 1-2 2h-1v-7h1a2 2 0 0 1 2 2z M17 18v1a3 3 0 0 1-3 3h-2",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2.5 20c1-3.2 3.6-5 6.5-5s5.5 1.8 6.5 5 M16 4.6a3.5 3.5 0 0 1 0 6.3 M18.5 15.4c1.6.7 2.7 2.2 3.2 4.6",
  brick: "M3 6h18M3 12h18M3 18h18 M9 6v6m6-6v6M6 12v6m6-6v6m6-6v6",
  floor: "M3 18l9-5 9 5-9 4z M3 12l9-5 9 5",
  window: "M5 4h14v16H5z M5 12h14 M12 4v16",
  kitchen: "M5 11h14l-2 4H7z M12 11V7 M9 4h6",
  bolt: "M13 2L4 14h6l-1 8 9-12h-6z",
  lift: "M6 3h12v18H6z M9.5 9L12 6l2.5 3 M9.5 15l2.5 3 2.5-3",
  lock: "M7 11V8a5 5 0 0 1 10 0v3 M5 11h14v10H5z M12 16v2",
};
function Ic({ n, s = 26, className = "" }) {
  return (<svg className={"gp2-ic " + className} width={s} height={s} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {(P[n] || "").split(" M").map((d, i) => <path key={i} d={(i ? "M" : "") + d} />)}
  </svg>);
}
function Eyebrow({ children, center, light }) {
  return <p className={"gp2-eyebrow" + (center ? " center" : "") + (light ? " light" : "")}><span />{children}<span /></p>;
}
function Head({ eyebrow, title, sub }) {
  return (<div className="gp2-head"><img className="gp2-leaves l" src="/images/woods-ref/leaves-l.png" alt="" aria-hidden="true" /><img className="gp2-leaves r" src="/images/woods-ref/leaves-r.png" alt="" aria-hidden="true" /><Eyebrow center>{eyebrow}</Eyebrow>
    <h2 className="gp2-h2 center">{title}</h2>{sub && <p className="gp2-sub center">{sub}</p>}</div>);
}
function Strip({ items, p }) {
  return (<div className="gp2-strip">{items.map(([icon, label]) => (
    <button type="button" key={label} onClick={() => openPopup(p, "Enquiry")}>
      <Ic n={icon} s={38} /><span>{label}</span></button>))}</div>);
}
function Banner({ icon, title, text, cta, onClick, to, img }) {
  const btn = to
    ? <Link className="gp2-btn gold" to={to}>{cta} <span aria-hidden="true">→</span></Link>
    : <button type="button" className="gp2-btn gold" onClick={onClick}>{cta} <span aria-hidden="true">→</span></button>;
  return (<div className="gp2-banner">
    {img && <img className="gp2-banner-img" src={img} alt="" loading="eager" decoding="async" />}
    <div className="gp2-banner-in">
      <span className="gp2-banner-ic"><Ic n={icon} s={44} /></span>
      <div className="gp2-banner-tx"><h3>{title}</h3><p>{text}</p></div>{btn}
    </div></div>);
}

function heroImg(p) { return p.slug === "godrej-woods" ? W + "hero.webp" : (p.hero && !GRAPHIC_HERO.has(p.slug) ? p.hero : "/images/home-new/hero-pool.webp"); }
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
  const [f, setF] = useState({ name: "", phone: "", email: "", config: "", budget: "" });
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
        " Please share price, availability and site-visit details.",
      _subject: "New Godrej enquiry — " + p.name, _template: "table",
    };
    setSending(true);
    const sent = await submitLead(payload, p.slug, toast);
    setSending(false);
    if (sent) { setF({ name: "", phone: "", email: "", config: "", budget: "" }); setErrors({}); }
  }
  const configs = bhkList(p);
  const field = (icon, node) => <label className="gp2-field"><Ic n={icon} s={20} />{node}</label>;
  return (
    <form className="gp2-form" noValidate onSubmit={onSubmit}>
      <h2>{variant === "hero" ? "Enquire Now" : "Enquire About " + p.name}</h2>
      {variant === "hero" && <p className="gp2-form-sub">Get the latest price, availability and site visit details for {p.name}.</p>}
      {field("user", <><span className="sr-only">Full Name</span>
        <input type="text" name="name" autoComplete="name" placeholder="Full Name *" value={f.name} aria-invalid={String(!!errors.name)} onChange={set("name")} /></>)}
      {errors.name && <span className="field-err">{errors.name}</span>}
      {field("phone", <><span className="sr-only">Mobile Number</span>
        <input type="tel" name="phone" autoComplete="tel" inputMode="tel" placeholder={variant === "hero" ? "Mobile Number *" : "Mobile Number *"} value={f.phone} aria-invalid={String(!!errors.phone)} onChange={set("phone")} /></>)}
      {errors.phone && <span className="field-err">{errors.phone}</span>}
      {variant === "final" && field("mail", <><span className="sr-only">Email Address</span>
        <input type="email" name="email" autoComplete="email" placeholder="Email Address (Optional)" value={f.email} onChange={set("email")} /></>)}
      {field("pin", <><span className="sr-only">Preferred Configuration</span>
        <select name="config" value={f.config} onChange={set("config")}>
          <option value="">Preferred Configuration</option>
          {(configs.length ? configs : [p.config || p.type]).map((c) => <option key={c} value={c}>{c}</option>)}
          <option value="Not sure yet">Not sure yet — help me choose</option>
        </select></>)}
      {field("home", <><span className="sr-only">Preferred Budget Range</span>
        <select name="budget" value={f.budget} onChange={set("budget")}>
          <option value="">{variant === "hero" ? "Preferred Budget Range" : "Preferred Budget"}</option>
          {["Under ₹1 Cr", "₹1 – 2 Cr", "₹2 – 3 Cr", "₹3 – 5 Cr", "₹5 Cr+"].map((b) => <option key={b} value={b}>{b}</option>)}
        </select></>)}
      <button className="gp2-btn green full" type="submit" disabled={sending}>
        {sending ? "Sending…" : variant === "hero" ? "Get Project Details" : "Request a Callback"} <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const p = projectBySlug(slug);
  const [galleryTab, setGalleryTab] = useState("All");
  const [planTab, setPlanTab] = useState("");
  const [planMode, setPlanMode] = useState("plans");
  useEffect(() => {
    if (p) { track("page_view", { view: "project", project: p.slug }); track("view_project", { project: p.slug, city: p.city }); }
  }, [p]);
  if (!p) return <NotFound />;

  const loc = projectLocLine(p);
  const img = heroImg(p);
  const isWoods = p.slug === "godrej-woods";
  const isGraphic = !isWoods && (GRAPHIC_HERO.has(p.slug) || !p.hero);
  const gallery = [img, ...(p.gallery || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  const configs = bhkList(p);
  const [reraName, reraUrl] = RERA_PORTAL[p.city] || RERA_PORTAL.noida;
  const sameCity = sortProjects(PROJECTS.filter((x) => x.slug !== p.slug && x.city === p.city));
  const others = sortProjects(PROJECTS.filter((x) => x.slug !== p.slug && x.city !== p.city));
  const related = [...sameCity, ...others].slice(0, 3);
  const rep = isWoods ? "" : " (representative photograph)";
  const ph = {
    overview: isWoods ? W + "overview.webp" : (gallery[1] || img),
    about: isWoods ? W + "about.webp" : (gallery[2] || "/images/home-new/about.webp"),
    why: isWoods ? W + "why.webp" : "/images/home-new/life-3.webp",
    amenMain: isWoods ? W + "amen-main.webp" : "/images/home-new/life-main.webp",
    price: isWoods ? W + "price-interior.webp" : "/images/home-new/premium-interior.webp",
    map: isWoods ? W + "map.webp" : CITY_IMG[p.city],
    balcony: isWoods ? W + "balcony.webp" : "/images/home-new/cfg-3.webp",
    final: isWoods ? W + "final.webp" : img,
  };
  const amenityCards = isWoods
    ? [[W + "amen-club.webp", "club", "Grand Clubhouse"], [W + "amen-gym.webp", "gym", "Modern Gymnasium"],
       [W + "amen-forest.webp", "leaf", "Forest Trails & Green Spaces"], [W + "amen-sports.webp", "tennis", "Sports Facilities (Tennis & More)"],
       [W + "amen-kids.webp", "kids", "Children's Play Area"], [W + "amen-pool.webp", "pool", "Swimming Pool"]]
    : [["/images/home-new/life-main.webp", "club", "Grand Clubhouse"], ["/images/home-new/life-0.webp", "gym", "Modern Gymnasium"],
       ["/images/home-new/life-3.webp", "leaf", "Green Spaces & Trails"], ["/images/home-new/life-1.webp", "tennis", "Sports Facilities"],
       ["/images/home-new/life-2.webp", "kids", "Children's Play Area"], ["/images/home-new/hero-pool.webp", "pool", "Swimming Pool"]];
  const galleryImgs = isWoods
    ? { All: [W + "gal-main.webp", W + "gal-interior.webp", W + "gal-pool.webp", W + "gal-gym.webp", W + "gal-green.webp"],
        Exteriors: [W + "gal-main.webp", W + "overview.webp", W + "about.webp", W + "why.webp"],
        Interiors: [W + "gal-interior.webp", W + "price-interior.webp", W + "balcony.webp"],
        Amenities: [W + "amen-main.webp", W + "gal-pool.webp", W + "gal-gym.webp", W + "amen-club.webp"],
        Landscapes: [W + "gal-green.webp", W + "amen-forest.webp", W + "why.webp"] }
    : { All: [img, "/images/home-new/premium-interior.webp", "/images/home-new/life-main.webp", "/images/home-new/life-3.webp", ...(p.gallery || [])],
        Exteriors: [img, ...(p.gallery || []), "/images/home-new/about.webp"],
        Interiors: ["/images/home-new/premium-interior.webp", "/images/home-new/cfg-2.webp", "/images/home-new/cfg-3.webp"],
        Amenities: ["/images/home-new/life-main.webp", "/images/home-new/life-0.webp", "/images/home-new/life-1.webp", "/images/home-new/hero-pool.webp"],
        Landscapes: ["/images/home-new/life-3.webp", "/images/home-new/about.webp", CITY_IMG[p.city]] };
  const shownGallery = [...new Set(galleryImgs[galleryTab])].slice(0, 5);
  const planConfigs = isWoods ? ["2 BHK", "3 BHK", "4 BHK", "5 BHK"] : (configs.length ? configs : ["Layout"]);
  const activePlan = planTab || (planConfigs.includes("4 BHK") ? "4 BHK" : planConfigs[planConfigs.length - 1] || "Layout");
  const officialPlan = isWoods ? { "3 BHK": W + "floorplan-3bhk-crop.webp", "4 BHK": W + "floorplan-4bhk-a-crop.webp", "5 BHK": W + "floorplan-4bhk-b-crop.webp" }[activePlan] : null;
  const planImg = officialPlan || "/images/gen/floor-plan-" + (activePlan.replace(/\D/g, "") || "3") + "bhk.webp";
  const priceRows = isWoods
    ? ["2 BHK", "3 BHK", "4 BHK", "5 BHK"].map((c) => ({ config: c, size: "On Request", price: c === "4 BHK" ? "From ₹5.89 Cr*" : "On Request" }))
    : configs.length
    ? configs.map((c) => ({ config: c, size: "On Request", price: "On Request" }))
    : [{ config: p.config || p.type, size: "On Request", price: p.startingPrice ? "From " + p.startingPrice.replace(/\s*onwards.*$/i, "") + "*" : "On Request" }];
  const anchors = [["overview", "Overview", "grid"], ["highlights", "Highlights", "star"], ["amenities", "Amenities", "pool"],
    ["floor-plans", "Floor Plans", "plan"], ["gallery", "Gallery", "image"], ["location", "Location", "pin"],
    ["price", "Price", "coins"], ["rera", "RERA", "doc"], ["faqs", "FAQs", "help"], ["enquire", "Enquire", "mail"]];
  const whyCards = isWoods
    ? [["tree", "Urban Forest Concept", "Nature-inspired living with abundant green spaces"],
       ["building", "Low-Density Living", "Well-planned towers for more space and privacy"],
       ["diamond", "Spacious Residences", "Thoughtfully designed " + (p.config || "").replace(" residences", "") + " homes"],
       ["club", "Premium Clubhouse", "A modern clubhouse with recreational and leisure facilities"],
       ["pin", "Prime Location", loc + " with excellent city connectivity"],
       ["road", "Seamless Connectivity", "Close to Noida–Greater Noida Expressway, DND and key hubs"]]
    : [["tree", "Green Living Concept", "Nature-inspired living with abundant green spaces"],
       ["building", "Well-Planned Towers", "Thoughtful planning for more space and privacy"],
       ["diamond", "Spacious Residences", "Thoughtfully designed " + (p.config || p.type) + " homes"],
       ["club", "Premium Clubhouse", "A modern clubhouse with recreational and leisure facilities"],
       ["pin", "Prime Location", loc + " with excellent city connectivity"],
       ["road", "Seamless Connectivity", "Well connected to key roads, metro and business hubs"]];
  const faqs = [
    { q: "Where is " + p.name + " located?", a: p.name + " is located at " + loc + ". " + (p.locality || "") },
    ...(p.config ? [{ q: "What configurations are available at " + p.name + "?", a: p.name + " offers " + p.config + ". Sizes and unit availability are shared on enquiry — call " + SITE.phoneDisplay + " for the current sheet." }] : []),
    ...(isWoods ? [{ q: "What is the total land area and number of towers?", a: "Godrej Woods is spread across ~10.95 acres with 10 towers in 3 phases, as published by Godrej Properties." }] : []),
    { q: "Is " + p.name + " a RERA registered project?", a: p.rera ? "Yes — the RERA registration published for " + p.name + " is " + p.rera + ". Please verify the latest details on the " + reraName + " portal before booking." : (p.reraNote || "No RERA number is published for this project yet — please verify registration status on the " + reraName + " portal before booking.") },
    { q: "What amenities are offered at " + p.name + "?", a: "Clubhouse, swimming pool, gymnasium, sports facilities, children's play areas and landscaped greens are part of the lifestyle offering. Amenity availability varies by phase — enquire for the complete official list for " + p.name + "." },
    { q: "How is the connectivity from " + p.name + "?", a: p.name + " at " + loc + " is well connected to key roads, metro stations, schools, hospitals and business hubs in " + p.cityName + ". Share your commute priorities and our desk will help you judge the fit." },
    { q: "What is the price of " + p.name + "?", a: p.startingPrice ? p.name + " prices are published from " + p.startingPrice + " (indicative; final pricing, payment plans and availability are confirmed on enquiry). Call " + SITE.phoneDisplay + " for the current price list." : p.name + " is priced on request. Call " + SITE.phoneDisplay + " or send an enquiry for the current price list." },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
        { "@type": "ListItem", position: 2, name: "Projects", item: SITE.url + "/projects" },
        { "@type": "ListItem", position: 3, name: "Godrej Projects in " + p.cityName, item: SITE.url + "/projects-in-" + p.city },
        { "@type": "ListItem", position: 4, name: p.name, item: SITE.url + "/projects/" + p.slug } ] },
      { "@type": "Product", name: p.name, description: p.metaDesc, image: gallery.map((g) => SITE.url + g),
        brand: { "@type": "Organization", name: "Godrej Properties" }, category: p.type,
        ...(p.rera ? { identifier: p.rera } : {}) },
      { "@type": "Residence", name: p.name, description: p.metaDesc,
        address: { "@type": "PostalAddress", streetAddress: p.location || undefined, addressLocality: p.cityName, addressRegion: CITY_REGION[p.city] || "Uttar Pradesh", addressCountry: "IN" } },
      { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
  const specs = [["building", "Structure", "RCC framed structure with seismic design"],
    ["brick", "Walls & Finish", "Premium quality paint / texture finish"],
    ["floor", "Flooring", "Vitrified tiles in living, dining & bedrooms"],
    ["window", "Doors & Windows", "Engineered doors with premium hardware and aluminium/UPVC windows"],
    ["kitchen", "Kitchen", "Modular kitchen with granite countertop and stainless-steel sink"],
    ["bath", "Bathrooms", "Branded sanitary ware and CP fittings"],
    ["bolt", "Electrical", "Concealed wiring with modular switches"],
    ["lift", "Elevators", "High-speed passenger and service elevators"]];

  return (
    <div className="gp2">
      <Seo title={p.metaTitle || p.name + " — " + loc + " | Godrej Properties"} description={p.metaDesc}
        path={"projects/" + p.slug} image={img} jsonLd={jsonLd} />

      {/* ---------- HERO (ref 1) ---------- */}
      <section className="gp2-hero">
        <img className="gp2-hero-bg" src={img} alt={p.name + " at " + loc + (isGraphic ? " (representative photograph)" : "")} fetchPriority="high" width="1680" height="900" />
        <div className="gp2-hero-shade" aria-hidden="true" />
        <div className="gp2-wrap gp2-hero-in">
          <div className="gp2-hero-copy">
            <p className="gp2-hero-badge">Premium {p.type === "Commercial" ? "Commercial Spaces" : "Residences"} by Godrej Properties</p>
            <h1>{p.name}</h1>
            <p className="gp2-hero-loc"><Ic n="pin" s={24} /> {loc}</p>
            <p className="gp2-hero-config">{isWoods ? "4 & 5 BHK Luxury Residences" : (p.config || p.type) + " · " + p.status}</p>
            <button type="button" className="gp2-price-box" onClick={() => openPopup(p, "Price List")}>
              <span>Starting from</span>
              <b>{isWoods ? "₹5.89 Cr*" : (p.startingPrice ? p.startingPrice.replace(/\s*onwards.*$/i, "") + "*" : "Price on Request")}</b>
              <span>{isWoods ? "Onwards (4 BHK)" : p.startingPrice ? "Onwards — tap for price list" : "Tap to get the price list"}</span>
            </button>
            <ul className="gp2-hero-facts">
              {isWoods
                ? [["tree", "~ 10.95", "Acres*"], ["building", "10", "Towers*"], ["leaf", "3", "Phases"], ["tree", "Urban", "Forest Living"]]
                    .map(([i, a, b]) => <li key={a + b}><Ic n={i} s={34} /><span>{a}<br />{b}</span></li>)
                : [["building", p.status, "Status"], ["pin", p.cityName, "Location"], ["shield", p.rera ? "RERA" : "RERA", p.rera ? "Registered" : "Verify"], ["leaf", "Green", "Living"]]
                    .map(([i, a, b]) => <li key={a + b}><Ic n={i} s={34} /><span>{a}<br />{b}</span></li>)}
            </ul>
            <div className="gp2-cta-row">
              <button type="button" className="gp2-btn gold" onClick={() => openPopup(p, "Brochure")}><Ic n="download" s={20} /> Download Brochure</button>
              <button type="button" className="gp2-btn outline-light" onClick={() => openPopup(p, "Site Visit")}><Ic n="calendar" s={20} /> Schedule a Site Visit</button>
            </div>
          </div>
          <div className="gp2-hero-form"><LeadForm p={p} variant="hero" /></div>
        </div>
        <div className="gp2-hero-strip"><div className="gp2-wrap">
          <Strip p={p} items={[["award", "Premium Development"], ["leaf", isWoods ? "Forest-Inspired Living" : "Green-Inspired Living"],
            ["club", "Modern Clubhouse"], ["pool", "Swimming Pool"], ["gym", "Fully Equipped Gym"], ["tree", "Lush Green Spaces"]]} />
        </div></div>
      </section>

      {/* ---------- ANCHOR NAV (ref 2 top) ---------- */}
      <div className="gp2-anchorbar"><nav className="gp2-wrap gp2-anchors" aria-label="On this page">
        {anchors.map(([id, label, icon], i) => (
          <a key={id} href={"#" + id} className={i === 0 ? "active" : ""}
            onClick={(e) => { e.preventDefault(); scrollToId(id); }}><Ic n={icon} s={20} /> {label}</a>))}
      </nav></div>

      {/* ---------- OVERVIEW (ref 2) ---------- */}
      <section id="overview" className="gp2-sec gp2-anchor-sec"><div className="gp2-wrap">
        <div className="gp2-split ov">
          <div>
            <Eyebrow>PROJECT OVERVIEW</Eyebrow>
            <h2 className="gp2-h2">About {p.name}</h2>
            <p className="gp2-h2-sub">{loc}</p>
            <p className="gp2-body">{isWoods
              ? p.name + " is a premium residential development by Godrej Properties at " + loc + ". Spread across ~10.95 acres, the project is designed with a forest-inspired concept, blending modern architecture, landscaped greens and a resort-like lifestyle."
              : p.overview}</p>
            <div className="gp2-cta-row">
              <button type="button" className="gp2-btn green" onClick={() => openPopup(p, "Brochure")}>Download Brochure <Ic n="download" s={19} /></button>
              <button type="button" className="gp2-btn ghost" onClick={() => openPopup(p, "Enquiry")}>Enquire Now <span aria-hidden="true">→</span></button>
            </div>
          </div>
          <figure className="gp2-photo"><img src={ph.overview} alt={p.name + " — " + loc + rep} loading="eager" decoding="async" width="1100" height="700" />
            {isGraphic && <figcaption>Representative photograph</figcaption>}</figure>
        </div>
        <div className="gp2-facts">
          {(isWoods
            ? [["pin", "Location", loc], ["building", "Project Area", "~10.95 Acres*"], ["building", "Total Towers", "10*"],
               ["layers", "Phases", "3"], ["home", "Configuration", "4 & 5 BHK Luxury Residences"],
               ["key", "Project Status", "Under Development*"],
               ["doc", "RERA (Phases)", "Phase I: UPRERAPRJ704730\nPhase II: UPRERAPRJ145318\nPhase III: UPRERAPRJ773536"]]
            : [["pin", "Location", loc], ["home", "Configuration", p.config || p.type], ["building", "Project Type", p.type],
               ["key", "Project Status", p.status], ["coins", "Starting Price", p.startingPrice || "On Request"],
               ["doc", "RERA", p.rera || "Verify on " + reraName]])
          .map(([icon, label, val]) => (
            <div key={label}><Ic n={icon} s={38} /><b>{label}</b>
              {String(val).split("\n").map((line, i) => <p key={i}>{line}</p>)}</div>))}
        </div>
        <p className="gp2-note"><Ic n="info" s={20} /> Project details, configurations, pricing, availability and other information are as per the official developer sources and are subject to change. Please verify the latest details before making any decision. This is an authorized channel partner website, not the official Godrej Properties website.</p>
      </div></section>

      {/* ---------- ABOUT (ref 3) + WHY (ref 4) ---------- */}
      <section id="highlights" className="gp2-sec gp2-anchor-sec"><div className="gp2-wrap">
        <div className="gp2-split about">
          <figure className="gp2-photo tall"><img src={ph.about} alt={p.name + " surroundings" + rep} loading="eager" decoding="async" width="900" height="1000" />
            {!isWoods && <figcaption>Representative photograph</figcaption>}</figure>
          <div>
            <Eyebrow>ABOUT THE PROJECT</Eyebrow>
            <h2 className="gp2-h2">About {p.name}</h2>
            <p className="gp2-h2-sub">{isWoods ? "A Forest-Inspired Residential Address in " + loc : "A premium " + p.type.toLowerCase() + " address in " + loc}</p>
            <p className="gp2-body">{isWoods
              ? p.name + " is a premium residential development by Godrej Properties, located in " + loc + ". Spread across approximately 10.95 acres, the project is thoughtfully designed around a forest-inspired concept, offering a rare blend of nature, modern architecture and a resort-like lifestyle in the heart of Noida."
              : p.overview}</p>
            <p className="gp2-body">{isWoods
              ? "The project features spacious " + (p.config || "").replace(" residences", "") + " residences, well-planned towers, extensive green landscapes and a wide range of lifestyle amenities. With the trusted legacy of Godrej Properties, " + p.name + " brings a refined living experience for homebuyers seeking space, comfort and long-term value in a prime location."
              : p.locality}</p>
            <div className="gp2-about-icons">
              {[["leaf", isWoods ? "Forest-Inspired Living" : "Green-Inspired Living"], ["building", "Spacious Residences"],
                ["tree", "Lush Landscapes"], ["club", "Modern Clubhouse"], ["shield", "Trusted Developer"]]
                .map(([icon, label]) => (
                  <button type="button" key={label} onClick={() => openPopup(p, "Enquiry")}><Ic n={icon} s={40} /><span>{label}</span></button>))}
            </div>
            <button type="button" className="gp2-btn green wide" onClick={() => scrollToId("price")}>Explore Project Details <span aria-hidden="true">→</span></button>
          </div>
        </div>

        <div className="gp2-why-head">
          <Head eyebrow="PROJECT HIGHLIGHTS" title={"Why Choose " + p.name + "?"}
            sub={"A thoughtfully planned " + p.type.toLowerCase() + " development that blends nature, luxury and connectivity in the heart of " + p.cityName + "."} />
        </div>
        <div className="gp2-split why">
          <figure className="gp2-photo"><img src={ph.why} alt={"Landscaped greens at " + p.name + rep} loading="eager" decoding="async" width="1000" height="700" />
            {!isWoods && <figcaption>Representative photograph</figcaption>}</figure>
          <div className="gp2-why-grid">
            {whyCards.map(([icon, t, d]) => (
              <button type="button" className="gp2-why-card" key={t} onClick={() => openPopup(p, "Enquiry")}>
                <span className="gp2-why-ic"><Ic n={icon} s={36} /></span>
                <span><b>{t}</b><p>{d}</p></span></button>))}
          </div>
        </div>
        <Banner icon="leaf" img={isWoods ? W + "banner-forest.webp" : undefined}
          title="A Home in Harmony with Nature"
          text="Experience the perfect balance of green living, modern comfort and the trusted legacy of Godrej Properties."
          cta={"Explore " + p.name} onClick={() => openPopup(p, "Enquiry")} />
      </div></section>

      {/* ---------- AMENITIES (ref 5) ---------- */}
      <section id="amenities" className="gp2-sec gp2-anchor-sec"><div className="gp2-wrap">
        <Head eyebrow="AMENITIES & LIFESTYLE" title={"A Complete Lifestyle at " + p.name}
          sub={"Enjoy a thoughtfully curated range of modern amenities amidst lush, " + (isWoods ? "forest-inspired" : "green") + " surroundings."} />
        <div className="gp2-amen-grid">
          <figure className="gp2-photo gp2-amen-main"><img src={ph.amenMain} alt={"Clubhouse and swimming pool at " + p.name + rep} loading="eager" decoding="async" width="1100" height="700" />
            {!isWoods && <figcaption>Representative photograph</figcaption>}</figure>
          {amenityCards.map(([src, icon, label]) => (
            <button type="button" className="gp2-amen-card" key={label} onClick={() => openPopup(p, "Enquiry")}>
              <img src={src} alt={label + rep} loading="eager" decoding="async" width="560" height="380" />
              <span className="gp2-amen-label"><Ic n={icon} s={34} />{label}</span>
            </button>))}
        </div>
        <Strip p={p} items={[["lotus", "Yoga & Wellness Deck"], ["spa", "Spa & Relaxation Area"], ["hall", "Multipurpose Hall"],
          ["umbrella", "Indoor & Outdoor Recreation Zones"], ["shield", "24×7 Security"], ["car", "Ample Parking"]]} />
        <div className="gp2-center"><button type="button" className="gp2-btn green wide" onClick={() => openPopup(p, "Enquiry")}>Explore All Amenities <span aria-hidden="true">→</span></button></div>
      </div></section>

      {/* ---------- PRICE (ref 6) ---------- */}
      <section id="price" className="gp2-sec gp2-anchor-sec"><div className="gp2-wrap">
        <Head eyebrow="PRICE LIST & CONFIGURATION"
          title={(p.type === "Commercial" ? "Configuration" : "Apartment Configuration") + " at " + p.name}
          sub={"Choose from spacious " + (p.config || p.type) + ", thoughtfully designed for modern and luxurious living."} />
        <div className="gp2-split price">
          <figure className="gp2-photo"><img src={ph.price} alt={"Premium living room interior" + rep} loading="eager" decoding="async" width="900" height="800" />
            {!isWoods && <figcaption>Representative photograph</figcaption>}</figure>
          <div>
            <div className="gp2-table-wrap"><table className="gp2-table">
              <thead><tr><th>Configuration</th><th>Carpet Area (Approx.)</th><th>Price (Indicative)</th><th>Availability</th></tr></thead>
              <tbody>{priceRows.map((r) => (
                <tr key={r.config}><td><b>{r.config}</b></td>
                  <td><button type="button" className="gp2-cell-link" onClick={() => openPopup(p, "Floor Plans")}>{r.size}</button></td>
                  <td><button type="button" className="gp2-cell-link" onClick={() => openPopup(p, "Price List")}>{r.price}</button></td>
                  <td><button type="button" className="gp2-enquire-btn" onClick={() => openPopup(p, "Price List")}>Enquire Now <span aria-hidden="true">→</span></button></td></tr>))}
              </tbody></table></div>
            <p className="gp2-note"><Ic n="info" s={20} /> Prices are indicative and subject to change. Final pricing, payment plans and availability will be shared on enquiry.</p>
          </div>
        </div>
        <Strip p={p} items={[["layers", "Spacious Layouts"], ["balcony", "Large Balconies with Green Views"],
          ["sofa", "Well-Planned Interiors"], ["leaf", "Cross-Ventilated Homes"], ["diamond", "Premium Specifications"]]} />
        <div className="gp2-cta-row center">
          <button type="button" className="gp2-btn green wide" onClick={() => openPopup(p, "Price List")}><Ic n="download" s={20} /> Download Price List</button>
          <button type="button" className="gp2-btn ghost wide" onClick={() => openPopup(p, "Site Visit")}><Ic n="calendar" s={20} /> Schedule a Site Visit</button>
        </div>
      </div></section>

      {/* ---------- FLOOR PLANS (ref 7) ---------- */}
      <section id="floor-plans" className="gp2-sec gp2-anchor-sec"><div className="gp2-wrap">
        <Head eyebrow="FLOOR PLANS & MASTER PLAN" title="Layouts, Floor Plans & Master Plan"
          sub={"Explore thoughtfully designed apartment layouts and the overall master plan of " + p.name + ", " + loc + "."} />
        <div className="gp2-mode-tabs" role="tablist" aria-label="Plans">
          <button type="button" role="tab" aria-selected={planMode === "plans"} className={planMode === "plans" ? "active" : ""} onClick={() => setPlanMode("plans")}><Ic n="plan" s={22} /> Floor Plans</button>
          <button type="button" role="tab" aria-selected={planMode === "master"} className={planMode === "master" ? "active" : ""} onClick={() => { setPlanMode("master"); openPopup(p, "Floor Plans"); }}><Ic n="tree" s={22} /> Master Plan</button>
        </div>
        <div className="gp2-split plan">
          <div className="gp2-plan-card">
            <div className="gp2-tabs" role="tablist" aria-label="Floor plan configurations">
              {planConfigs.map((c) => (
                <button type="button" key={c} role="tab" aria-selected={activePlan === c} className={activePlan === c ? "active" : ""} onClick={() => setPlanTab(c)}>{c}</button>))}
            </div>
            <button type="button" className={"gp2-plan" + (officialPlan ? " official" : "")} onClick={() => openPopup(p, "Floor Plans")}
              aria-label={"View " + activePlan + " floor plan of " + p.name + " — opens enquiry form"}>
              <img src={planImg} alt={activePlan + (officialPlan ? " floor plan of " + p.name + " (official plan)" : " layout preview (representative layout, clear preview)")} loading="eager" decoding="async" width="1000" height="720" />
              {!officialPlan && <span className="gp2-plan-lock"><Ic n="lock" s={20} /> Get Actual {activePlan} Floor Plan</span>}
            </button>
            <div className="gp2-plan-thumbs">
              {planConfigs.map((c) => (
                <button type="button" key={c} className={activePlan === c ? "active" : ""} onClick={() => setPlanTab(c)} aria-label={c + " plan"}>
                  <img src={(isWoods && { "3 BHK": W + "floorplan-3bhk-crop.webp", "4 BHK": W + "floorplan-4bhk-a-crop.webp", "5 BHK": W + "floorplan-4bhk-b-crop.webp" }[c]) || "/images/gen/floor-plan-" + (c.replace(/\D/g, "") || "3") + "bhk.webp"} alt="" loading="eager" decoding="async" /></button>))}
            </div>
            <p className="gp2-plan-cap">{officialPlan ? "Official " + activePlan + " floor plan as published by Godrej Properties — tap for full details on enquiry" : "Representative layout shown clear — actual " + p.name + " plans shared on enquiry"}</p>
          </div>
          <div className="gp2-plan-side">
            <div className="gp2-plan-facts-card">
              <h3>{activePlan} Floor Plan <span /></h3>
              <div className="gp2-plan-facts">
                <div><Ic n="area" s={32} /><b>Carpet Area</b><p>On Request</p></div>
                <div><Ic n="bed" s={32} /><b>Bedrooms</b><p>{activePlan.replace(/\D/g, "") || "—"}</p></div>
                <div><Ic n="bath" s={32} /><b>Bathrooms</b><p>On Request</p></div>
                <div><Ic n="balcony" s={32} /><b>Balcony</b><p>Spacious</p></div>
              </div>
            </div>
            <div className="gp2-plan-high">
              <h4>Key Highlights</h4>
              <ul>{["Spacious living and dining area", "Well-planned bedrooms with privacy",
                "Large balcony with green views", "Modern kitchen with utility space"]
                .map((t) => <li key={t}><span className="gp2-check"><Ic n="check" s={14} /></span>{t}</li>)}</ul>
            </div>
            <div className="gp2-cta-row">
              <button type="button" className="gp2-btn green" onClick={() => openPopup(p, "Floor Plans")}><Ic n="download" s={20} /> Download Floor Plan</button>
              <button type="button" className="gp2-btn ghost" onClick={() => openPopup(p, "Floor Plans")}><Ic n="eye" s={20} /> View All Layouts</button>
            </div>
          </div>
        </div>
      </div></section>

      {/* ---------- GALLERY (ref 8) ---------- */}
      <section id="gallery" className="gp2-sec gp2-anchor-sec"><div className="gp2-wrap">
        <Head eyebrow="PROJECT GALLERY" title={p.name + " – Gallery"}
          sub={"Take a closer look at the architecture, interiors, amenities and green landscapes at " + p.name + ", " + loc + "."} />
        <div className="gp2-tabs gal" role="tablist" aria-label="Gallery categories">
          {[["All", "building"], ["Exteriors", "building"], ["Interiors", "sofa"], ["Amenities", "pool"], ["Landscapes", "leaf"]]
            .map(([c, icon]) => (
              <button type="button" key={c} role="tab" aria-selected={galleryTab === c} className={galleryTab === c ? "active" : ""} onClick={() => setGalleryTab(c)}><Ic n={icon} s={22} /> {c}</button>))}
        </div>
        <div className="gp2-gallery">
          {shownGallery.map((src, i) => (
            <figure key={src + i} className={i === 0 ? "main" : ""}>
              <img src={src} alt={p.name + " gallery — " + galleryTab + " image " + (i + 1) + (src.includes("home-new") ? " (representative photograph)" : "")}
                loading="eager" decoding="async" width="900" height="640" /></figure>))}
        </div>
        {!isWoods && <p className="gp2-note center"><Ic n="info" s={18} /> Some images are representative photographs; project visuals are shared on enquiry.</p>}
        <div className="gp2-center"><button type="button" className="gp2-btn green wide" onClick={() => openPopup(p, "Enquiry")}><Ic n="image" s={20} /> View Full Gallery <span aria-hidden="true">→</span></button></div>
      </div></section>

      {/* ---------- LOCATION (ref 9) ---------- */}
      <section id="location" className="gp2-sec gp2-anchor-sec"><div className="gp2-wrap">
        <Head eyebrow="LOCATION & CONNECTIVITY" title={"Strategically Located in " + loc}
          sub={"Enjoy excellent connectivity, established social infrastructure and a well-developed neighbourhood around " + p.name + "."} />
        <div className="gp2-split loc">
          <div>
            <figure className="gp2-photo map"><img src={ph.map} alt={(isWoods ? "Location map of " : p.cityName + " cityscape near ") + p.name + (isWoods ? ", " + loc : " (representative photograph)")} loading="eager" decoding="async" width="1000" height="760" />
              {!isWoods && <figcaption><Ic n="pin" s={16} /> {p.name}, {loc} — representative photograph</figcaption>}
</figure>
            <a className="gp2-btn green wide gp2-map-btn"
              href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.name + ", " + loc)}
              target="_blank" rel="noopener"><Ic n="pin" s={20} /> View on Google Maps <span aria-hidden="true">→</span></a>
          </div>
          <div>
            <h3 className="gp2-h3">A Prime Address with Seamless Connectivity</h3>
            <p className="gp2-body">{isWoods
              ? p.name + " in " + loc + " offers a well-connected location with easy access to key business hubs, reputed schools, healthcare facilities and major road networks in Delhi NCR."
              : p.locality}</p>
            <div className="gp2-loc-icons">
              {(isWoods
                ? [["road", "Close to DND Flyway"], ["metro", "Near Metro Station"], ["tree", "Adjacent to Noida Golf Course"], ["building", "Proximity to Business Hubs"]]
                : [["road", "Key Road Connectivity"], ["metro", "Near Metro Station"], ["tree", "Green Neighbourhood"], ["building", "Proximity to Business Hubs"]])
                .map(([icon, label]) => (
                  <button type="button" key={label} onClick={() => openPopup(p, "Location")}>
                    <span className="gp2-loc-ic"><Ic n={icon} s={34} /></span><span>{label}</span></button>))}
            </div>
            <div className="gp2-dist-card">
              <h4>{isWoods ? "Key Distances from " + p.name : "Location Highlights — " + p.name}</h4>
              <div className="gp2-dist-grid">
                {(isWoods
                  ? [["flag", "Noida Golf Course", "4 mins*"], ["hospital", "Kailash Hospital, Noida", "Directions"],
                     ["metro", "Sector 18", "10 mins*"], ["building", "Sector 18 Business Hub", "Directions"],
                     ["school", "Amity International School", "Directions"], ["road", "DND Flyway", "10 mins*"]]
                  : [["pin", loc, "Address"], ["building", "Godrej Projects in " + p.cityName, "Explore"],
                     ["calendar", "Free Site Visit Assistance", "Book"], ["phone", "Exact Location on Call", SITE.phoneDisplay]])
                  .map(([icon, label, val]) => (
                    <button type="button" key={label} onClick={() => openPopup(p, "Location")}>
                      <Ic n={icon} s={24} /><span>{label}</span><b>{val}</b></button>))}
              </div>
              {isWoods && <p className="gp2-dist-note">*Drive times as published by Godrej Properties (source: Google Maps). Tap any landmark to get exact location and directions on enquiry.</p>}
            </div>
          </div>
        </div>
      </div></section>

      {/* ---------- SPECS + RERA (ref 10) ---------- */}
      <section id="rera" className="gp2-sec gp2-anchor-sec"><div className="gp2-wrap">
        <Head eyebrow="PROJECT SPECIFICATIONS & RERA DETAILS" title="Specifications & Project Details"
          sub={"Know the construction quality, premium finishes and regulatory details of " + p.name + ", " + loc + "."} />
        <div className="gp2-spec-grid">
          <figure className="gp2-photo"><img src={ph.balcony} alt={"Premium balcony and living space" + rep} loading="eager" decoding="async" width="760" height="900" />
            {!isWoods && <figcaption>Representative photograph</figcaption>}</figure>
          <div className="gp2-spec-card">
            <h3><Ic n="layers" s={26} /> Project Specifications</h3>
            <ul>{specs.map(([icon, k, v]) => (
              <li key={k}><span className="gp2-spec-ic"><Ic n={icon} s={24} /></span><b>{k}</b><span>{v}</span></li>))}</ul>
            <p className="gp2-spec-note">Indicative specifications — final specifications are as per the agreement with the developer.</p>
          </div>
          <div className="gp2-rera-card">
            <h3><Ic n="award" s={30} /> RERA &amp; Project Details</h3>
            <table><tbody>
              <tr><th>Project Name</th><td>{p.name}</td></tr>
              <tr><th>Developer</th><td>Godrej Properties</td></tr>
              <tr><th>Location</th><td>{loc}</td></tr>
              <tr><th>Project Type</th><td>{p.type}{p.type === "Residential" ? " Apartments" : ""}</td></tr>
              <tr className="hl"><th>RERA Registration</th><td>{isWoods ? "UPRERAPRJ773536" : (p.rera || "Verify on " + reraName)}</td></tr>
              <tr><th>RERA Website</th><td><a href={reraUrl} target="_blank" rel="noopener">{reraUrl.replace("https://", "")}</a></td></tr>
            </tbody></table>
            <p className="gp2-note"><Ic n="info" s={20} /> {p.rera
              ? "The project is registered under " + reraName + ". Please verify the latest details, approvals and status on the official RERA website."
              : p.reraNote || "Please verify registration status on the " + reraName + " portal before booking."}</p>
          </div>
        </div>
        <Strip p={p} items={[["shield", p.rera ? "RERA Registered" : "RERA Transparency"], ["award", "Trusted Developer"],
          ["leaf", "Quality Construction"], ["diamond", "Premium Specifications"], ["building", "Assured Compliance"]]} />
        <div className="gp2-cta-row center">
          <button type="button" className="gp2-btn green wide" onClick={() => openPopup(p, "Brochure")}><Ic n="download" s={20} /> Download Project Brochure</button>
          <button type="button" className="gp2-btn ghost wide" onClick={() => openPopup(p, "Site Visit")}><Ic n="calendar" s={20} /> Request a Site Visit</button>
        </div>
      </div></section>

      {/* ---------- BUYER GUIDE + FAQ (ref 11) ---------- */}
      <section id="faqs" className="gp2-sec gp2-anchor-sec"><div className="gp2-wrap">
        <Head eyebrow="ABOUT THE PROJECT & FAQS" title={p.name + " – Complete Buyer Guide"}
          sub="Detailed insights, key advantages and commonly asked questions to help you make an informed decision." />
        <div className="gp2-split faq">
          <div>
            <h3 className="gp2-h3">About {p.name}, {loc}</h3>
            <p className="gp2-body">{isWoods
              ? p.name + " is a premium forest-inspired residential development by Godrej Properties in " + loc + ". Spread across approx. 10.95 acres, the project offers spacious " + (p.config || "").replace(" residences", "") + " luxury apartments designed for modern urban living with nature at its core."
              : p.overview}</p>
            <p className="gp2-body">{isWoods
              ? "With its prime location near Noida Golf Course, lush green surroundings and a wide range of lifestyle amenities, " + p.name + " stands out as one of the most sought-after residential addresses in Noida."
              : p.locality}</p>
            <div className="gp2-guide-why">
              <h4>Why Choose {p.name}?</h4>
              <div>{[["leaf", isWoods ? "Nature-Inspired Living" : "Green Living"], ["building", "Prime " + loc.split(",")[0] + " Location"],
                ["star", "Trusted Godrej Brand"], ["tree", "Lush Green Surroundings"], ["diamond", "Premium Lifestyle Amenities"]]
                .map(([icon, label]) => (
                  <button type="button" key={label} onClick={() => openPopup(p, "Enquiry")}><Ic n={icon} s={36} /><span>{label}</span></button>))}</div>
            </div>
            <h3 className="gp2-h3">Who Is It For?</h3>
            <p className="gp2-body">{p.name} is an ideal choice for homebuyers looking for luxury {p.type === "Commercial" ? "commercial spaces" : "apartments"} in {p.cityName}, spacious family homes and a well-connected, nature-rich neighbourhood.</p>
          </div>
          <div className="gp2-faq-card">
            <h3><Ic n="help" s={28} /> Frequently Asked Questions (FAQs)</h3>
            {faqs.map((f, i) => (
              <details key={i} className="gp2-faq"><summary>{f.q}<span aria-hidden="true">⌄</span></summary><p>{f.a}</p></details>))}
          </div>
        </div>
        <Banner icon="headset" img={isWoods ? W + "banner-trees.webp" : undefined}
          title="Still Have Questions?"
          text="Get in touch with our team for the latest updates, price details and a personalized site visit."
          cta="Enquire Now" onClick={() => openPopup(p, "Enquiry")} />
      </div></section>

      {/* ---------- OTHER PROJECTS (ref 12) ---------- */}
      {related.length > 0 && (
        <section className="gp2-sec"><div className="gp2-wrap">
          <Head eyebrow="EXPLORE MORE" title={"Other Godrej Projects in " + p.cityName}
            sub={"Discover more premium " + p.type.toLowerCase() + " developments by Godrej Properties across " + p.cityName + "."} />
          <div className="gp2-related">
            {related.map((r) => (
              <article className="gp2-rel-card" key={r.slug}>
                <Link to={"/projects/" + r.slug} aria-label={"View " + r.name}>
                  <img src={heroImg(r)} alt={r.name + " — " + projectLocLine(r)} loading="eager" decoding="async" width="760" height="440" /></Link>
                <div className="gp2-rel-body">
                  <h3>{r.name}</h3>
                  <p className="gp2-rel-loc"><Ic n="pin" s={18} /> {projectLocLine(r)}</p>
                  <p className="gp2-rel-desc">{r.overview.split(". ")[0]}.</p>
                  <div className="gp2-rel-facts">
                    <span><Ic n="bed" s={26} />{r.config || r.type}</span>
                    <span><Ic n="area" s={26} />{r.status}</span>
                  </div>
                  <Link className="gp2-btn green full" to={"/projects/" + r.slug}>Explore {r.name} <span aria-hidden="true">→</span></Link>
                </div>
              </article>))}
          </div>
          <Banner icon="building" img={isWoods ? W + "banner-trees.webp" : undefined}
            title={"Interested in Godrej Projects in " + p.cityName + "?"}
            text="Get expert assistance, latest price details and site visit support."
            cta="Enquire Now" onClick={() => openPopup(p, "Enquiry")} />
        </div></section>
      )}

      {/* ---------- FINAL ENQUIRE (ref 13) ---------- */}
      <section id="enquire" className="gp2-sec gp2-anchor-sec"><div className="gp2-wrap">
        <div className="gp2-final">
          <img className="gp2-final-bg" src={ph.final} alt="" loading="eager" decoding="async" width="1400" height="800" />
          <div className="gp2-final-shade" aria-hidden="true" />
          <div className="gp2-final-in">
            <div className="gp2-final-copy">
              <Eyebrow light>ENQUIRE NOW</Eyebrow>
              <h2>Take the Next Step Towards Your Dream Home</h2>
              <p>Interested in {p.name}, {loc}? Connect with our property consultants to enquire about apartment configurations, latest prices, floor plans and site visit availability.</p>
              <ul>
                {[["coins", "Latest Price & Availability Updates"], ["doc", "Project Brochure & Floor Plans"],
                  ["users", "Personalised Property Assistance"], ["calendar", "Site Visit Assistance"]]
                  .map(([icon, t]) => <li key={t}><span className="gp2-final-ic"><Ic n={icon} s={28} /></span>{t}</li>)}
              </ul>
              <p className="gp2-final-call">
                <span className="gp2-final-phone-ic"><Ic n="phone" s={30} /></span>
                <span>Call us for more details<br />
                  <a href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click", { project: p.slug })}>{SITE.phoneDisplay}</a></span>
              </p>
            </div>
            <div className="gp2-final-form"><LeadForm p={p} variant="final" /></div>
          </div>
        </div>
        <p className="gp2-note center gp2-disclaimer"><Ic n="info" s={18} /> Authorized channel partner website for Godrej Properties projects in Delhi NCR. Project names, logos and images belong to their respective owners. Prices and availability are indicative and subject to change — please verify RERA details on the official portal before booking.</p>
      </div></section>
    </div>
  );
}

export { PROJECTS };

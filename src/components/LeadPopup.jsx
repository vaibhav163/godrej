import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { SITE } from "../config.js";
import { PROJECTS, projectBySlug, sortProjects } from "../data/projects.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { useToast } from "./Toast.jsx";

// Minimalist lead popup (Arihant style): photo, Project, Name, Mobile,
// one button. Project preselected on project pages / Get Price clicks,
// selectable elsewhere; project name goes in the enquiry email.
// Auto-opens once per session — 25s on project pages (hero form first), 6s homepage/elsewhere.
// Any CTA can open it instantly: window.dispatchEvent(new CustomEvent(
//   "open-lead-popup", { detail: { slug, intent } }))
const SEEN_KEY = "leadpop-seen";
const PLACEHOLDER_SLUGS = new Set(["godrej-astra", "godrej-summit", "godrej-verano", "the-plaza-at-godrej-woods"]);
const SORTED = sortProjects(PROJECTS);

function eligible(pathname) {
  return (
    pathname === "/" ||
    /^\/projects\/[a-z0-9-]+$/.test(pathname) ||
    /^\/projects-in-[a-z-]+$/.test(pathname) ||
    /^\/(?:[2-5]bhk|residential|commercial)-projects$/.test(pathname) ||
    pathname === "/blogs" ||
    /^\/blogs\/[a-z0-9-]+$/.test(pathname)
  );
}

export default function LeadPopup() {
  const { pathname } = useLocation();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [project, setProject] = useState("");
  const [intent, setIntent] = useState("Enquiry");
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const slugMatch = pathname.match(/^\/projects\/([a-z0-9-]+)$/);
  const urlProject = slugMatch ? projectBySlug(slugMatch[1]) : null;
  const sel = projectBySlug(project);
  const heroImg = sel && sel.hero && !PLACEHOLDER_SLUGS.has(sel.slug) ? sel.hero : "/images/home-new/hero-pool.webp";

  useEffect(() => {
    if (!eligible(pathname)) return;
    let seen = false;
    try { seen = !!sessionStorage.getItem(SEEN_KEY); } catch (e) {}
    if (seen) return;
    const t = setTimeout(() => {
      setProject(urlProject ? urlProject.slug : SORTED[0].slug);
      setIntent("Enquiry");
      setOpen(true);
      try { sessionStorage.setItem(SEEN_KEY, "1"); } catch (e) {}
    }, /^\/projects\/[a-z0-9-]+$/.test(pathname) ? 25000 : 6000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const onOpen = (e) => {
      const d = (e && e.detail) || {};
      setProject(d.slug && projectBySlug(d.slug) ? d.slug : urlProject ? urlProject.slug : SORTED[0].slug);
      setIntent(d.intent || "Enquiry");
      setErrors({});
      setOpen(true);
    };
    window.addEventListener("open-lead-popup", onOpen);
    return () => window.removeEventListener("open-lead-popup", onOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  async function onSubmit(ev) {
    ev.preventDefault();
    const errs = {};
    if (!validName(name)) errs.name = "Please enter your name.";
    if (!validPhone(phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please fix the highlighted fields and try again.", "err");
      return;
    }
    const projectName = (projectBySlug(project) || {}).name || "General enquiry";
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      project: projectName,
      message: intent + " via popup for " + projectName + ". Consent: Yes — call/SMS/email/WhatsApp.",
      _subject: "New enquiry (" + intent + ") — " + projectName,
      _template: "table",
    };
    setSending(true);
    const sent = await submitLead(payload, project, toast);
    setSending(false);
    if (sent) setOpen(false);
  }

  const btnLabel =
    intent === "Price List" ? "Send Me Price List" :
    intent === "Site Visit" ? "Book My Site Visit" :
    intent === "Floor Plans" ? "Send Me Floor Plans" :
    intent === "Brochure" ? "Send Me Brochure" :
    intent === "Location" ? "Send Location Details" : "Request Callback";

  return (
    <div className="leadpop-overlay" onClick={() => setOpen(false)} role="presentation">
      <div className="leadpop-wrap leadpop-mini">
        <button type="button" className="leadpop-close" aria-label="Close popup" onClick={() => setOpen(false)}>×</button>
        <div className="leadpop-media" aria-hidden="true">
          <img src={heroImg} alt="" />
        </div>
        <form className="enquiry leadpop-form" noValidate onSubmit={onSubmit} role="dialog" aria-modal="true"
          aria-label="Enquire now" onClick={(e) => e.stopPropagation()}>
          <h2 className="serif">{sel ? sel.name : "Godrej Properties Projects"}</h2>
          <p className="leadpop-sub">Price list, availability &amp; site visit — one callback.</p>
          <label>
            Project
            <select name="project" value={project} onChange={(e) => setProject(e.target.value)}>
              {SORTED.map((p) => (
                <option key={p.slug} value={p.slug}>{p.name} — {p.location}</option>
              ))}
              <option value="general">General enquiry — help me choose</option>
            </select>
          </label>
          <label>
            Your Name
            <input type="text" name="name" autoComplete="name" placeholder="Your name" value={name}
              aria-invalid={String(!!errors.name)} onChange={(e) => setName(e.target.value)} />
            {errors.name && <span className="field-err">{errors.name}</span>}
          </label>
          <label>
            Mobile Number
            <span className="leadpop-phone">
              <span className="leadpop-cc">+91</span>
              <input type="tel" name="phone" autoComplete="tel" inputMode="tel"
                placeholder="10-digit mobile number" value={phone}
                aria-invalid={String(!!errors.phone)} onChange={(e) => setPhone(e.target.value)} />
            </span>
            {errors.phone && <span className="field-err">{errors.phone}</span>}
          </label>
          <button className="leadpop-submit" type="submit" disabled={sending}>
            {sending ? "Sending…" : btnLabel}
          </button>
          <p className="fineprint">
            Prefer talking? Call <a href={"tel:+" + SITE.phoneIntl} data-track="call_click">{SITE.phoneDisplay}</a>. No spam, ever.
          </p>
        </form>
      </div>
    </div>
  );
}

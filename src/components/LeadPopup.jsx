import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { SITE } from "../config.js";
import { PROJECTS, projectBySlug } from "../data/projects.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { useToast } from "./Toast.jsx";

// Lead-capture popup — appears once per session, ~6 seconds after landing
// on the home page, a project page or a city page. Submits through the
// same lead pipeline as every other form on the site (EmailJS first,
// WhatsApp fallback), preselecting the project on project pages.
// Design v2 (2026-11-30, per user's reference): project photo header,
// project name as the heading, two-column fields (name / mobile with
// +91 chip, email / message), pre-ticked consent line, rust Submit.
const SEEN_KEY = "leadpop-seen";

function eligible(pathname) {
  if (pathname === "/") return true;
  if (/^\/projects\/[a-z0-9-]+$/.test(pathname)) return true;
  if (/^\/projects-in-[a-z-]+$/.test(pathname)) return true;
  return false;
}

// Projects whose hero is the branded "photo coming soon" graphic — the popup
// skips the photo header for them (the graphic repeats the project name).
const PLACEHOLDER_SLUGS = new Set(["godrej-astra", "godrej-summit", "godrej-verano", "the-plaza-at-godrej-woods"]);

export default function LeadPopup() {
  const { pathname } = useLocation();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(true);
  const [project, setProject] = useState("");
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const slugMatch = pathname.match(/^\/projects\/([a-z0-9-]+)$/);
  const urlProject = slugMatch ? projectBySlug(slugMatch[1]) : null;
  const sel = projectBySlug(project);
  const heroImg = (sel && sel.hero && !PLACEHOLDER_SLUGS.has(sel.slug)) ? sel.hero : "";
  const heading = sel ? sel.name : "Godrej Properties Projects";

  useEffect(() => {
    if (!eligible(pathname)) return;
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(SEEN_KEY);
    } catch (e) {}
    if (seen) return;
    const t = setTimeout(() => {
      setProject(urlProject ? urlProject.slug : (PROJECTS[0] && PROJECTS[0].slug) || "general");
      setOpen(true);
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch (e) {}
    }, 6000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);

  if (!open) return null;

  async function onSubmit(ev) {
    ev.preventDefault();
    const errs = {};
    if (!validName(name)) errs.name = "Please enter your name.";
    if (!validPhone(phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = "Enter a valid email address.";
    if (!consent) errs.consent = "Please tick the consent box so we can contact you.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please fix the highlighted fields and try again.", "err");
      return;
    }
    const projectName = (projectBySlug(project) || {}).name || "General enquiry";
    const source =
      pathname === "/" ? "homepage popup" : urlProject ? "project page popup (" + urlProject.name + ")" : "city page popup";
    const bits = ["Enquiry via " + source + "."];
    if (message.trim()) bits.push(message.trim());
    if (email.trim()) bits.push("Email: " + email.trim());
    bits.push("Consent: Yes — call/SMS/email/WhatsApp.");
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      project: projectName,
      message: bits.join(" "),
      _subject: "New enquiry (popup) — " + projectName,
      _template: "table",
    };
    setSending(true);
    const sent = await submitLead(payload, project, toast);
    setSending(false);
    if (sent) setOpen(false);
  }

  return (
    <div className="leadpop-overlay" onClick={() => setOpen(false)} role="presentation">
      <div className="leadpop-wrap leadpop-v2">
        <button type="button" className="leadpop-close" aria-label="Close popup" onClick={() => setOpen(false)}>
          ×
        </button>
        {heroImg && (
          <div className="leadpop-media" aria-hidden="true">
            <img src={heroImg} alt="" />
          </div>
        )}
        <form
          className="enquiry leadpop-form"
          noValidate
          onSubmit={onSubmit}
          role="dialog"
          aria-modal="true"
          aria-label="Enquire now"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="serif">{heading}</h2>
          <p className="leadpop-sub">Find your dream home today with our expert assistance.</p>
          <label>
            Project of Interest
            <select name="project" value={project} onChange={(e) => setProject(e.target.value)}>
              {PROJECTS.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} — {p.location}
                </option>
              ))}
              <option value="general">General enquiry — help me choose</option>
            </select>
          </label>
          <div className="leadpop-grid">
            <label>
              Your Name
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                aria-invalid={String(!!errors.name)}
                onChange={(e) => setName(e.target.value)}
              />
              {errors.name && (
                <span className="field-err" data-err="name">
                  {errors.name}
                </span>
              )}
            </label>
            <label>
              Your Mobile Number
              <span className="leadpop-phone">
                <span className="leadpop-cc">+91</span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="10-digit mobile number"
                  value={phone}
                  aria-invalid={String(!!errors.phone)}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </span>
              {errors.phone && (
                <span className="field-err" data-err="phone">
                  {errors.phone}
                </span>
              )}
            </label>
            <label>
              Your Email Address
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                aria-invalid={String(!!errors.email)}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && (
                <span className="field-err" data-err="email">
                  {errors.email}
                </span>
              )}
            </label>
            <label>
              Message
              <input
                type="text"
                name="message"
                placeholder="I am interested in…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </label>
          </div>
          <label className="leadpop-consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              I authorize company representatives to Call, SMS, Email or WhatsApp me about its products and offers.
              This consent overrides any registration for DNC/NDNC.
            </span>
          </label>
          {errors.consent && (
            <span className="field-err" data-err="consent">
              {errors.consent}
            </span>
          )}
          <button className="leadpop-submit" type="submit" disabled={sending}>
            {sending ? "Sending…" : "Submit"}
          </button>
          <p className="fineprint">
            Prefer talking? Call{" "}
            <a href={"tel:+" + SITE.phoneIntl} data-track="call_click">
              {SITE.phoneDisplay}
            </a>
            . No spam, ever.
          </p>
        </form>
      </div>
    </div>
  );
}

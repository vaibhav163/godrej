import { Link } from "react-router-dom";
import { CITIES, SITE } from "../config.js";
import { LANDINGS, landingProjects } from "../data/landings.js";
import { PROJECTS, waLink } from "../data/projects.js";
import { track } from "../lib/tracking.js";


export default function Footer() {
  return (
    <>
      <footer>
        <div className="wrap">
          <div className="foot-grid">
            <div>
              <img
                className="foot-logo"
                src={SITE.logo}
                alt="Godrej Properties logo"
                width="132"
                height="44"
                loading="lazy"
                decoding="async"
              />
              <h3>Godrej Properties —  </h3>
              <p style={{ maxWidth: "44ch" }}>
                Residential and commercial projects by Godrej Properties
                across Noida, Greater Noida, Gurgaon and Delhi. Enquiries:{" "}
                <a href={"tel:+" + SITE.phoneIntl} data-track="call_click" onClick={() => track("call_click")}>
                  {SITE.phoneDisplay}
                </a>
                .
              </p>
            </div>
            <nav aria-label="Projects by city">
              <h3>Projects by City</h3>
              <ul>
                {CITIES.map((c) => (
                  <li key={c.slug}>
                    <Link to={"/projects-in-" + c.slug}>Godrej Projects in {c.name}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Projects by configuration and type">
              <h3>Projects by Configuration</h3>
              <ul>
                {LANDINGS.map((l) => (
                  <li key={l.slug}>
                    <Link to={"/" + l.slug}>
                      Godrej {l.label} ({landingProjects(l).length})
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Site">
              <h3>Explore</h3>
              <ul>
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/projects">All {PROJECTS.length} projects</Link>
                </li>
                <li>
                  <Link to="/blogs">Blogs &amp; buyer guides</Link>
                </li>
                <li>
                  <Link to="/about">About Godrej Properties</Link>
                </li>
                <li>
                  <Link to="/contact">Contact &amp; enquire</Link>
                </li>
                <li>
                  <a href="/sitemap.xml">Sitemap</a> · <a href="/robots.txt">robots.txt</a>
                </li>
              </ul>
            </nav>
          </div>
          <div className="disclaimer">
            <p>
              <b>Disclaimer:</b> This website is owned and operated by an <b> </b> of
              Godrej Properties and is <b>not</b> the official website of Godrej Properties (the official
              website is godrejproperties.com). Project names,
              images and details are shown for information only; images are representative renders and may
              differ from the actual project. Prices and availability change without notice and are
              confirmed on enquiry. RERA numbers, where shown, are as printed on the official project
              pages — please
              verify the current registration on the respective state RERA portal (e.g. up-rera.in,
              haryanarera.gov.in, rera.delhi.gov.in) and on the developer’s official website before booking. Projects shown
              without a RERA number may not yet be registered or the number is being re-verified.
            </p>
            <p>© 2026 Godrej Properties —  . All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Sticky mobile actions */}
      <div className="action-bar">
        <a
          className="btn small"
          href={"tel:+" + SITE.phoneIntl}
          data-track="call_click"
          onClick={() => track("call_click")}
        >
          ☎ Call now
        </a>
        <a
          className="btn small wa"
          target="_blank"
          rel="noopener"
          data-track="whatsapp_click"
          onClick={() => track("whatsapp_click")}
          href={waLink("Hi, I'm interested in a Godrej Properties project.")}
        >
          WhatsApp
        </a>
        <Link className="btn small on-dark" to="/contact">
          Enquire
        </Link>
      </div>
    </>
  );
}

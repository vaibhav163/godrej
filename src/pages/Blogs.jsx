import { Link, useParams } from "react-router-dom";
import Seo from "../components/Seo.jsx";
import { SITE } from "../config.js";
import { BLOGS, blogBySlug } from "../data/blogs.js";
import NotFound from "./NotFound.jsx";

export function BlogList() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Godrej Properties Project Guides —  ",
    url: SITE.url + "/blogs",
    blogPost: BLOGS.map((b) => ({
      "@type": "BlogPosting",
      headline: b.title,
      url: SITE.url + "/blogs/" + b.slug,
      datePublished: b.date,
    })),
  };
  return (
    <div className="wrap">
      <Seo
        title="Blogs & Buyer Guides | Godrej Properties Projects —  "
        description="Buyer guides for Godrej Properties projects in Noida, Greater Noida, Gurgaon and Delhi — prices, floor plans, RERA details and site-visit checks. Call +91 70429 63903."
        path="blogs"
        jsonLd={jsonLd}
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> <span aria-hidden="true">›</span>
        <span aria-current="page">Blogs</span>
      </nav>
      <section className="block" style={{ paddingTop: 18 }}>
        <div className="sec-title">
          <h1>Blogs &amp; Buyer Guides</h1>
          <p>Practical guides to Godrej Properties projects — location, floor plans, pricing and RERA checks before you visit.</p>
        </div>
        <div className="grid">
          {BLOGS.map((b) => (
            <article className="card" key={b.slug}>
              <Link className="card-media" to={"/blogs/" + b.slug}>
                <img src={b.img} alt={b.imgAlt} loading="lazy" decoding="async" />
              </Link>
              <div className="card-body">
                <p className="card-loc">{b.cat} · {b.date} · {b.read}</p>
                <h3>
                  <Link to={"/blogs/" + b.slug}>{b.title}</Link>
                </h3>
                <p className="card-desc">{b.desc}</p>
                <div className="card-foot">
                  <Link className="sec-link" to={"/blogs/" + b.slug}>Read guide →</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function renderBody(body) {
  return body.map((p, i) => {
    if (p.startsWith("## ")) return <h2 key={i}>{p.slice(3)}</h2>;
    if (p.startsWith("### ")) return <h3 key={i}>{p.slice(4)}</h3>;
    return <p key={i} dangerouslySetInnerHTML={{ __html: p }} />;
  });
}

export function BlogPost() {
  const { slug } = useParams();
  const b = blogBySlug(slug);
  if (!b) return <NotFound />;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: b.title,
    description: b.desc,
    image: SITE.url + b.img,
    datePublished: b.date,
    dateModified: b.date,
    author: { "@type": "Organization", name: SITE.name },
    publisher: { "@type": "Organization", name: SITE.name },
    mainEntityOfPage: SITE.url + "/blogs/" + b.slug,
  };
  return (
    <div className="wrap">
      <Seo title={b.metaTitle} description={b.desc} path={"blogs/" + b.slug} image={b.img} jsonLd={jsonLd} />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> <span aria-hidden="true">›</span>
        <Link to="/blogs">Blogs</Link> <span aria-hidden="true">›</span>
        <span aria-current="page">{b.title}</span>
      </nav>
      <section className="block" style={{ paddingTop: 18 }}>
        <article className="blog-body">
          <p className="card-loc">{b.cat} · {b.date} · {b.read}</p>
          <h1>{b.title}</h1>
          <img className="blog-hero" src={b.img} alt={b.imgAlt} fetchPriority="high" decoding="async" />
          {renderBody(b.body)}
          <div className="blog-cta">
            <p>
              <strong>Interested in {b.ctaName || "Godrej Arden"}?</strong> Get the latest price list, unit availability and a site visit.
            </p>
            <p>
              <Link className="btn" to={"/projects/" + (b.projectSlug || "godrej-arden")}>View {b.ctaName || "Godrej Arden"} project</Link>{" "}
              <a className="btn ghost" href={"tel:+" + SITE.phoneIntl}>☎ {SITE.phoneDisplay}</a>
            </p>
          </div>
          <p>
            <Link to="/blogs">← Back to all blogs</Link>
          </p>
        </article>
      </section>
    </div>
  );
}

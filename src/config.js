// SITE config — the ONLY file you need to edit for contact details,
// form keys and tracking IDs. Everything else reads from here.
export const SITE = {
  // PLACEHOLDER DOMAIN — the real domain is not fixed yet. Change this one
  // line (and rebuild / re-run tools/gen-data.mjs for sitemap + canonicals)
  // when the domain is decided.
  url: "https://www.godrejprojectsales.com",
  name: "Godrej Properties —  ",
  builder: "Godrej Properties",
  phoneDisplay: "+91 70429 63903",
  phoneIntl: "917042963903",
  whatsapp: "917042963903",
  // EmailJS keys — the shared account used across the channel partner
  // sites (publicKey / serviceId / templateId).
  emailjs: {
    publicKey: "xLfYDZXLlR6IeQ-C6",
    serviceId: "service_fkmfynb",
    templateId: "template_bdjcyq6",
  },
  formEndpoint: "",
  // Conversion tracking — paste your real IDs to activate (trackers load
  // on page load; events always queue to dataLayer).
  gaId: "", // e.g. "G-XXXXXXXXXX"
  googleAdsId: "", // e.g. "AW-XXXXXXXXX"
  metaPixelId: "", // e.g. "000000000000000"
  logo: "/assets/godrej-logo.png",
  ogImage: "/assets/og-image.jpg",
  heroImage: "/images/home/slider-1.webp",
};

export const CITIES = [
  { slug: "noida", name: "Noida", img: "/images/city/projects-in-noida.webp" },
  { slug: "greater-noida", name: "Greater Noida", img: "/images/city/projects-in-greater-noida.webp" },
  { slug: "gurgaon", name: "Gurgaon", img: "/images/city/projects-in-gurgaon.webp" },
  { slug: "delhi", name: "Delhi", img: "/images/city/projects-in-delhi.webp" },
];

export default SITE;

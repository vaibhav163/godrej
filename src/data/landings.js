import { PROJECTS, sortProjects } from "./projects.js";

// SEO landing pages by configuration / type. Matches come only from the
// recorded project data (config string / type) — nothing is invented.
// BHK numbers are read from the config exactly like the /projects filter:
// "1, 2 & 3 BHK" -> [1,2,3], "4+ BHK" -> [4], "2.5 BHK" -> [2.5] (so a
// 2.5 BHK project is not counted as 2 BHK or 3 BHK).
export function bhkNumbers(p) {
  return (String(p.config || "").match(/[0-9]+(?:\.[0-9]+)?(?=\s*(?:,|&|\+|BHK))/g) || []).map(Number);
}

export const LANDINGS = [
  {
    slug: "2bhk-projects",
    label: "2 BHK Projects",
    short: "2 BHK",
    h1: "Godrej Properties 2 BHK projects in NCR",
    title: "2 BHK Godrej Properties Projects in Noida, Greater Noida, Gurgaon & Delhi",
    intro:
      "Every Godrej Properties project in Noida, Greater Noida, Gurgaon and Delhi whose recorded configuration includes a 2 BHK residence — new launches first, then ongoing and under-construction projects, then delivered ones. Prices shown are as published for each project; where no price is published it is available on request.",
    match: (p) => bhkNumbers(p).includes(2),
  },
  {
    slug: "3bhk-projects",
    label: "3 BHK Projects",
    short: "3 BHK",
    h1: "Godrej Properties 3 BHK projects in NCR",
    title: "3 BHK Godrej Properties Projects in Noida, Greater Noida, Gurgaon & Delhi",
    intro:
      "Every Godrej Properties project in Noida, Greater Noida, Gurgaon and Delhi whose recorded configuration includes a 3 BHK residence — new launches first, then ongoing and under-construction projects, then delivered ones. Prices shown are as published for each project; where no price is published it is available on request.",
    match: (p) => bhkNumbers(p).includes(3),
  },
  {
    slug: "4bhk-projects",
    label: "4 BHK Projects",
    short: "4 BHK",
    h1: "Godrej Properties 4 BHK projects in NCR",
    title: "4 BHK Godrej Properties Projects in Noida, Greater Noida, Gurgaon & Delhi",
    intro:
      "Every Godrej Properties project in Noida, Greater Noida, Gurgaon and Delhi whose recorded configuration includes a 4 BHK (including 4+ BHK) residence — new launches first, then ongoing and under-construction projects, then delivered ones. Prices shown are as published for each project; where no price is published it is available on request.",
    match: (p) => bhkNumbers(p).includes(4),
  },
  {
    slug: "5bhk-projects",
    label: "5 BHK Projects",
    short: "5 BHK",
    h1: "Godrej Properties 5 BHK projects in NCR",
    title: "5 BHK Godrej Properties Projects in Noida, Greater Noida, Gurgaon & Delhi",
    intro:
      "Every Godrej Properties project in Noida, Greater Noida, Gurgaon and Delhi whose recorded configuration includes a 5 BHK residence. This is a short list — large-format Godrej homes are rare in NCR — so if nothing here fits, call us and we will check upcoming launches and 4+ BHK options for you.",
    match: (p) => bhkNumbers(p).includes(5),
  },
  {
    slug: "residential-projects",
    label: "Residential Projects",
    short: "Residential",
    h1: "Godrej Properties residential projects in NCR",
    title: "Godrej Properties Residential Projects in Noida, Greater Noida, Gurgaon & Delhi",
    intro:
      "All residential Godrej Properties projects we cover across Noida, Greater Noida, Gurgaon and Delhi — apartments, residences and villas — ordered new launch first, then ongoing and under construction, then delivered. Prices shown are as published for each project; where no price is published it is available on request.",
    match: (p) => p.type === "Residential",
  },
  {
    slug: "commercial-projects",
    label: "Commercial Projects",
    short: "Commercial",
    h1: "Godrej Properties commercial projects in NCR",
    title: "Godrej Properties Commercial Projects in Noida, Greater Noida, Gurgaon & Delhi",
    intro:
      "All commercial Godrej Properties projects we cover across Noida, Greater Noida, Gurgaon and Delhi, ordered new launch first, then ongoing and under construction, then delivered. Prices shown are as published for each project; where no price is published it is available on request.",
    match: (p) => p.type === "Commercial",
  },
];

export function landingBySlug(slug) {
  return LANDINGS.find((l) => l.slug === slug) || null;
}

export function landingProjects(landing) {
  return sortProjects(PROJECTS.filter(landing.match));
}

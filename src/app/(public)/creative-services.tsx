import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export const creativeServices = [
  {
    slug: "websites",
    title: "Website development",
    summary: "Design and build responsive websites around real user needs.",
    details:
      "Define the audience, pages, and key interactions, then move through design, development, and testing.",
    deliverables: ["Sitemap and wireframes", "Responsive website", "Testing and handoff"],
    example: "A portfolio site with a home page, project gallery, and contact form.",
  },
  {
    slug: "logos",
    title: "Logo design",
    summary: "Create a visual identity with a mark, color palette, and usage guidance.",
    details:
      "Start with the brand’s audience and personality, then explore concepts and refine the selected direction.",
    deliverables: ["Logo concepts and variations", "Color and typography guide", "Exported brand assets"],
    example: "A new identity for a neighborhood coffee shop, including a wordmark and icon.",
  },
  {
    slug: "video",
    title: "Video editing",
    summary: "Shape raw footage into clear, well-paced stories for each format.",
    details:
      "Agree on the audience, duration, source footage, and review process. Edit the sequence, sound, titles, and final exports.",
    deliverables: ["Edited video sequence", "Titles and audio mix", "Platform-ready exports"],
    example: "A 60-second product film with a shorter vertical cut for social media.",
  },
  {
    slug: "problems",
    title: "Problem solving",
    summary: "Break down a challenge and turn research into practical next steps.",
    details:
      "Frame the problem, gather relevant evidence, compare possible approaches, and agree on how to evaluate the chosen solution.",
    deliverables: ["Problem statement", "Options and recommendations", "Action plan"],
    example: "Investigate where visitors leave a signup flow and propose improvements to test.",
  },
] as const;

type ServiceSlug = (typeof creativeServices)[number]["slug"];

export function ServiceArt({ type }: { type: ServiceSlug }) {
  return (
    <div className={"mk-service-art mk-service-art-" + type} aria-hidden="true">
      <svg viewBox="0 0 280 160" fill="none">
        {type === "websites" && (
          <>
            <rect x="38" y="22" width="204" height="117" rx="9" fill="#d7f3eb" stroke="#70bdaf" strokeWidth="2" />
            <path d="M39 43h202" stroke="#70bdaf" strokeWidth="2" />
            {[50, 58, 66].map((x) => (
              <circle key={x} cx={x} cy="33" r="2.5" fill="#398f83" />
            ))}
            <rect x="52" y="55" width="81" height="7" rx="3.5" fill="#268a7a" />
            <path d="M52 73h69m-69 8h57m-57 8h45" stroke="#6aa89d" strokeWidth="4" strokeLinecap="round" />
            <rect x="52" y="104" width="46" height="15" rx="5" fill="#278c7a" />
            <rect x="145" y="54" width="83" height="66" rx="6" fill="#76c9b4" />
            <path d="m151 110 20-24 16 14 16-25 19 35" stroke="#247c6c" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="208" cy="70" r="6" fill="#e5f9d3" />
          </>
        )}
        {type === "logos" && (
          <>
            <path d="M61 119 138 28l79 91H61Z" stroke="#bb9fdf" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="140" cy="79" r="48" stroke="#aa8ed1" strokeWidth="1.5" />
            <path d="m140 35 42 72h-84l42-72Z" fill="#ad8cdb" stroke="#6c4b9e" strokeWidth="2" />
            <path d="m140 55 25 43h-50l25-43Z" fill="#f1e7ff" />
            {[
              [140, 35],
              [182, 107],
              [98, 107],
            ].map(([x, y]) => (
              <rect key={x} x={x - 4} y={y - 4} width="8" height="8" rx="1" fill="#6c4b9e" stroke="#f1e7ff" />
            ))}
            <path d="M73 39v13m-6-6h12m130 28v12m-6-6h12" stroke="#8a68b5" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        {type === "video" && (
          <>
            <rect x="50" y="20" width="180" height="88" rx="8" fill="#f8d8b0" stroke="#ce9558" strokeWidth="2" />
            <path d="m54 89 43-39 29 28 25-18 37 31 37-27v39H54V89Z" fill="#df9c59" />
            <circle cx="192" cy="41" r="9" fill="#fff1c8" />
            <circle cx="140" cy="64" r="17" fill="#fff3dd" fillOpacity=".9" />
            <path d="m136 55 13 9-13 9V55Z" fill="#a55e2e" />
            <path d="M50 119h180m-180 14h180" stroke="#b67b42" strokeWidth="2" />
            <rect x="57" y="115" width="54" height="9" rx="3" fill="#bf7341" />
            <rect x="117" y="129" width="71" height="9" rx="3" fill="#d68c43" />
            <path d="M158 111v29" stroke="#8e4c2b" strokeWidth="2" />
          </>
        )}
        {type === "problems" && (
          <>
            <path
              d="M68 80h39q14 0 14-20V46h41m-55 34q14 0 14 20v14h41m0-68h29q18 0 18 21v13m-47 34h29q18 0 18-22V80"
              stroke="#5087a6"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <rect x="43" y="62" width="35" height="35" rx="10" fill="#88bad0" stroke="#477d9c" strokeWidth="2" />
            <rect x="151" y="29" width="31" height="31" rx="9" fill="#b8ddea" stroke="#5a92ad" strokeWidth="2" />
            <rect x="151" y="99" width="31" height="31" rx="9" fill="#b8ddea" stroke="#5a92ad" strokeWidth="2" />
            <circle cx="210" cy="80" r="17" fill="#5d9bb7" stroke="#477d9c" strokeWidth="2" />
            <path
              d="m202 80 5 5 10-11"
              stroke="#e9f8ff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M53 79h15m-7-7v15" stroke="#477d9c" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}

export function ServiceCards() {
  return (
    <div className="mk-services-grid">
      {creativeServices.map((service) => (
        <Link key={service.slug} href={"/services#" + service.slug} className="mk-service-card">
          <ServiceArt type={service.slug} />
          <div className="mk-service-copy">
            <h3>
              {service.title} <ArrowUpRight size={17} />
            </h3>
            <p>{service.summary}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

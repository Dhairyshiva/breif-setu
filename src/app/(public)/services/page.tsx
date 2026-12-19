import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MarketingShell } from "../marketing-shell";
import { creativeServices, ServiceArt } from "../creative-services";

export default function ServicesPage() {
  return (
    <MarketingShell>
      <section className="mk-sub-hero">
        <div className="mk-container mk-enter">
          <div className="mk-overline">
            <span /> Creative services
          </div>
          <h1>
            From idea to <em>finished work.</em>
          </h1>
          <p>Explore project types, typical deliverables, and examples to help shape your next brief.</p>
        </div>
      </section>
      <div className="mk-container mk-service-details">
        {creativeServices.map((service) => (
          <section className="mk-service-detail" id={service.slug} key={service.slug}>
            <ServiceArt type={service.slug} />
            <div>
              <h2>{service.title}</h2>
              <p>{service.details}</p>
              <h3>Typical deliverables</h3>
              <ul>
                {service.deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="mk-service-example">
                <strong>Example brief</strong> {service.example}
              </p>
            </div>
          </section>
        ))}
      </div>
      <section className="mk-cta">
        <div className="mk-container mk-band-inner">
          <div>
            <h2>Ready to brief a project?</h2>
            <p>Create your workspace to get started.</p>
          </div>
          <Link href="/register" className="mk-button">
            Get started <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}

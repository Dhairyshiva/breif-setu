"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, FileText } from "lucide-react";

const slides = [
  {
    image: "/palette-photo-v1.jpg",
    alt: "Color swatches and a digital design workspace",
    category: "Brand design",
    title: "Brand identity refresh",
    scope: "Logo system, color palette and brand guidelines",
    timeline: "2 weeks",
    deliverables: ["Logo variations", "Color palette", "Brand guidelines"],
  },
  {
    image: "/project-planning-photo-v1.jpg",
    alt: "Colleagues reviewing project notes beside their laptops",
    category: "Project planning",
    title: "Product launch plan",
    scope: "Launch scope, milestones and review checkpoints",
    timeline: "3 weeks",
    deliverables: ["Launch brief", "Milestone plan", "Review checklist"],
  },
  {
    image: "/collaboration-photo-v1.jpg",
    alt: "A team collaborating around a table with laptops",
    category: "Collaboration",
    title: "Campaign production",
    scope: "Creative assets, review rounds and delivery",
    timeline: "4 weeks",
    deliverables: ["Creative direction", "Campaign assets", "Final handoff"],
  },
];

const INTERVAL = 7000;

export function ProjectShowcase() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => {
      if (reduced.matches) setPlaying(false);
    };
    const updateVisibility = () => setVisible(!document.hidden);
    updateMotion();
    updateVisibility();
    reduced.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      reduced.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!playing || hovered || focused || !visible) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), INTERVAL);
    return () => window.clearTimeout(timer);
  }, [index, playing, hovered, focused, visible]);

  function select(next: number) {
    setIndex((next + slides.length) % slides.length);
    setPlaying(false);
  }

  const slide = slides[index];
  return (
    <section
      className="mk-showcase"
      aria-label="Example project briefs"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          select(index + (e.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      <div className="mk-showcase-image">
        {slides.map((item, i) => (
          <img
            key={item.image}
            src={item.image}
            alt={i === index ? item.alt : ""}
            aria-hidden={i !== index}
            className={i === index ? "is-active" : ""}
            fetchPriority={i === 0 ? "high" : "auto"}
          />
        ))}
        <div className="mk-photo-tag">
          <span /> Project spotlight
        </div>
      </div>
      <div className="mk-showcase-body">
        <div className="mk-showcase-info" key={slide.title}>
          <div className="mk-showcase-category">
            <FileText size={14} /> {slide.category}
          </div>
          <h2>{slide.title}</h2>
          <p>{slide.scope}</p>
          <div className="mk-showcase-meta">
            <span>Example project</span>
            <strong>{slide.timeline}</strong>
          </div>
          <details className="mk-brief-details">
            <summary>View deliverables</summary>
            <ul>
              {slide.deliverables.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
        </div>
        <div className="mk-showcase-controls">
          <div className="mk-thumbnails" aria-label="Choose a slide">
            {slides.map((item, i) => (
              <button
                key={item.title}
                type="button"
                className={i === index ? "is-active" : ""}
                aria-label={"Show slide " + (i + 1) + ": " + item.title}
                aria-pressed={i === index}
                onClick={() => select(i)}
              >
                <img src={item.image} alt="" />
              </button>
            ))}
          </div>
          <div className="mk-slide-buttons">
            <button
              type="button"
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              onClick={() => setPlaying(!playing)}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <button type="button" aria-label="Previous slide" onClick={() => select(index - 1)}>
              <ChevronLeft size={18} />
            </button>
            <button type="button" aria-label="Next slide" onClick={() => select(index + 1)}>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

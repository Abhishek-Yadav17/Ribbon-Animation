import { useRef } from "react";
import { Link } from "react-router-dom";
import Hero from "../components/Hero.jsx";
import FrameSequence from "../components/FrameSequence.jsx";
import WebGLSection from "../components/WebGLSection.jsx";
import useReveal from "../hooks/useReveal.js";

const features = [
  {
    title: "Design that holds up",
    text: "Clear layouts and type that stay readable on every screen size.",
  },
  {
    title: "Built in React",
    text: "Component-based code your team can read, extend, and maintain.",
  },
  {
    title: "Motion with purpose",
    text: "Animation guides attention to what matters instead of decorating.",
  },
];

export default function Home() {
  const page = useRef(null);
  useReveal(page);

  return (
    <div ref={page}>
      <Hero
        title={["Websites that", "follow your scroll."]}
        text="Loomwork is a small studio designing and building fast, animated sites for growing businesses."
        primary={{ to: "/contact", label: "Start a project" }}
        secondary={{ to: "/services", label: "See services" }}
      />

      <section className="py-[clamp(60px,9vw,110px)]">
        <div className="mx-auto w-[min(1120px,92%)]">
          <h2 data-reveal className="mb-6 max-w-[640px] text-[clamp(2rem,4.5vw,3.2rem)] font-bold tracking-[-0.02em]">
            What we do well
          </h2>
          <div className="grid grid-cols-3 gap-6 max-[860px]:grid-cols-1">
            {features.map((f) => (
              <article key={f.title} className="rounded-[18px] bg-card p-8 shadow-card" data-reveal>
                <h3 className="mb-3 text-2xl">{f.title}</h3>
                <p className="text-muted">{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <WebGLSection />

      {/* <FrameSequence /> */}

      <section className="py-[clamp(60px,9vw,110px)]">
        <div className="mx-auto grid w-[min(1120px,92%)] grid-cols-[1.2fr_1fr] items-center gap-12 max-[860px]:grid-cols-1">
          <div data-reveal>
            <h2 className="mb-6 max-w-[640px] text-[clamp(2rem,4.5vw,3.2rem)] font-bold tracking-[-0.02em]">
              From first sketch to live site in weeks
            </h2>
            <p className="max-w-[460px] text-[1.15rem] text-muted">
              We keep teams small and feedback loops short, so you see progress
              every few days.
            </p>
          </div>
          <ul className="grid list-none gap-4 p-0" data-reveal>
            <li className="flex items-baseline gap-4 rounded-[18px] bg-card px-7 py-[22px] shadow-card">
              <strong className="font-display text-[2.2rem]">40+</strong>
              <span className="text-muted">sites launched</span>
            </li>
            <li className="flex items-baseline gap-4 rounded-[18px] bg-card px-7 py-[22px] shadow-card">
              <strong className="font-display text-[2.2rem]">3 wks</strong>
              <span className="text-muted">typical timeline</span>
            </li>
            <li className="flex items-baseline gap-4 rounded-[18px] bg-card px-7 py-[22px] shadow-card">
              <strong className="font-display text-[2.2rem]">98</strong>
              <span className="text-muted">average Lighthouse score</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="py-[clamp(60px,9vw,110px)] text-center">
        <div className="mx-auto w-[min(1120px,92%)]" data-reveal>
          <h2 className="mx-auto mb-6 max-w-[640px] text-[clamp(2rem,4.5vw,3.2rem)] font-bold tracking-[-0.02em]">Have a project in mind?</h2>
          <Link to="/contact" className="inline-block rounded-full border-2 border-ink bg-ink px-7 py-[14px] font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent">
            Tell us about it
          </Link>
        </div>
      </section>
    </div>
  );
}
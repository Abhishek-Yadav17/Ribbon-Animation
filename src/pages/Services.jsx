import { useRef } from "react";
import Hero from "../components/Hero.jsx";
import useReveal from "../hooks/useReveal.js";

const services = [
  {
    title: "Marketing sites",
    text: "Landing pages and multi-page sites that explain what you do and convert visitors.",
  },
  {
    title: "Web apps",
    text: "Dashboards and tools built with React and a backend that fits your team.",
  },
  {
    title: "Animation & interaction",
    text: "Scroll effects, transitions, and micro-interactions using GSAP.",
  },
  {
    title: "Redesigns",
    text: "Refresh an existing site without losing the traffic and content you have built.",
  },
];

export default function Services() {
  const page = useRef(null);
  useReveal(page);

  return (
    <div ref={page}>
      <Hero
        title={["What we", "can build for you."]}
        text="Pick a starting point. Most projects combine two or three of these."
        primary={{ to: "/contact", label: "Request a quote" }}
      />
      <section className="py-[clamp(60px,9vw,110px)]">
        <div className="mx-auto grid w-[min(1120px,92%)] grid-cols-2 gap-6 max-[860px]:grid-cols-1">
          {services.map((s) => (
            <article key={s.title} className="rounded-[18px] bg-card p-8 shadow-card" data-reveal>
              <h3 className="mb-3 text-2xl">{s.title}</h3>
              <p className="text-muted">{s.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

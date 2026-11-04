import { useRef } from "react";
import Hero from "../components/Hero.jsx";
import useReveal from "../hooks/useReveal.js";

const values = [
  {
    title: "Plain communication",
    text: "Weekly demos, honest timelines, no jargon.",
  },
  {
    title: "Maintainable code",
    text: "Clean structure and docs so handoff is painless.",
  },
  {
    title: "Performance first",
    text: "Fast load times are part of the design, not an afterthought.",
  },
];

export default function About() {
  const page = useRef(null);
  useReveal(page);

  return (
    <div ref={page}>
      <Hero
        title={["A small team,", "careful work."]}
        text="We started Loomwork to build the kind of sites we wished clients could get without agency overhead."
      />
      <section className="py-[clamp(60px,9vw,110px)]">
        <div className="mx-auto grid w-[min(1120px,92%)] grid-cols-3 gap-6 max-[860px]:grid-cols-1">
          {values.map((v) => (
            <article key={v.title} className="rounded-[18px] bg-card p-8 shadow-card" data-reveal>
              <h3 className="mb-3 text-2xl">{v.title}</h3>
              <p className="text-muted">{v.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

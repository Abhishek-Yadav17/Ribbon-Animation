import { useRef, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";

export default function Hero({ title, text, primary, secondary }) {
  const heroRef = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-hero-line]", {
        yPercent: 110,
        duration: 1,
        ease: "power4.out",
        stagger: 0.12,
      });
      gsap.from("[data-hero-fade]", {
        opacity: 0,
        y: 16,
        duration: 0.8,
        delay: 0.5,
        stagger: 0.1,
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="py-[clamp(70px,14vw,150px)] pb-[clamp(60px,10vw,110px)]"
    >
      <div className="mx-auto w-[min(1120px,92%)]">
        <h1 className="font-display text-[clamp(2.8rem,8vw,6.2rem)] font-extrabold tracking-[-0.03em]">
          {title.map((line) => (
            <span key={line} className="block overflow-hidden pb-[0.08em]">
              <span data-hero-line className="block">
                {line}
              </span>
            </span>
          ))}
        </h1>

        <p
          data-hero-fade
          className="mt-7 max-w-[520px] text-[1.2rem] text-muted"
        >
          {text}
        </p>

        {primary && (
          <div data-hero-fade className="mt-8 flex flex-wrap gap-[14px]">
            <Link
              to={primary.to}
              className="rounded-full border-2 border-ink bg-ink px-7 py-[14px] font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent"
            >
              {primary.label}
            </Link>

            {secondary && (
              <Link
                to={secondary.to}
                className="rounded-full border-2 border-ink bg-transparent px-7 py-[14px] font-semibold text-ink transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-white"
              >
                {secondary.label}
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
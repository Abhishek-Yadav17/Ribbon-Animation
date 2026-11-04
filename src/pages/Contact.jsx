import { useRef, useState } from "react";
import Hero from "../components/Hero.jsx";
import useReveal from "../hooks/useReveal.js";

export default function Contact() {
  const page = useRef(null);
  const [sent, setSent] = useState(false);
  useReveal(page);

  const onSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div ref={page}>
      <Hero
        title={["Let’s talk", "about your site."]}
        text="Share a few details and we will reply within two working days."
      />
      <section className="py-[clamp(60px,9vw,110px)]">
        <div className="mx-auto w-[min(1120px,92%)]">
          <form className="grid max-w-[560px] gap-5 rounded-[18px] bg-card p-9 shadow-card" onSubmit={onSubmit} data-reveal>
            <label className="grid gap-2 font-medium">
              Name
              <input className="rounded-xl border-[1.5px] border-[#ddd6e6] bg-paper px-[14px] py-3 font-sans text-base focus:border-transparent focus:outline focus:outline-2 focus:outline-violet" name="name" required />
            </label>
            <label className="grid gap-2 font-medium">
              Email
              <input className="rounded-xl border-[1.5px] border-[#ddd6e6] bg-paper px-[14px] py-3 font-sans text-base focus:border-transparent focus:outline focus:outline-2 focus:outline-violet" name="email" type="email" required />
            </label>
            <label className="grid gap-2 font-medium">
              Project details
              <textarea className="resize-y rounded-xl border-[1.5px] border-[#ddd6e6] bg-paper px-[14px] py-3 font-sans text-base focus:border-transparent focus:outline focus:outline-2 focus:outline-violet" name="message" rows="5" required />
            </label>
            <button className="w-fit cursor-pointer rounded-full border-2 border-ink bg-ink px-7 py-[14px] font-sans text-base font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent" type="submit">
              Send message
            </button>
            {sent && (
              <p className="font-medium text-[#1c7a4a]" role="status">
                Thanks — we received your message.
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}

import { useState, useEffect, useRef } from "react";
import { NavLink, Link } from "react-router-dom";

const links = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    function onScroll() {
      const currentY = Math.max(window.scrollY, 0);
      const difference = currentY - lastScrollY.current;

      if (Math.abs(difference) < 6) return;

      setHidden(difference > 0 && currentY > 80);
      lastScrollY.current = currentY;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-10 bg-paper/85 backdrop-blur-[10px] transition-transform duration-300 ${
        hidden && !open ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="mx-auto flex h-[72px] w-[min(1120px,92%)] items-center justify-between">
        <Link
          to="/"
          className="font-display text-2xl font-extrabold"
          onClick={() => setOpen(false)}
        >
          Loomwork
        </Link>
        <button
          className="relative hidden h-6 w-8 cursor-pointer border-0 bg-transparent max-[860px]:block"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="absolute left-0 top-[6px] h-0.5 w-full bg-ink" />
          <span className="absolute bottom-[6px] left-0 h-0.5 w-full bg-ink" />
        </button>
        <nav
          className={`flex items-center gap-7 max-[860px]:left-0 max-[860px]:right-0 max-[860px]:top-[72px] max-[860px]:flex-col max-[860px]:gap-[18px] max-[860px]:bg-paper max-[860px]:p-6 max-[860px]:shadow-[0_16px_24px_rgba(0,0,0,0.06)] ${open ? "max-[860px]:absolute max-[860px]:flex" : "max-[860px]:hidden"}`}
        >
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `font-medium ${isActive ? "text-ink" : "text-muted"}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <Link
            to="/contact"
            className="rounded-full border-2 border-ink bg-ink px-5 py-[9px] font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-accent"
            onClick={() => setOpen(false)}
          >
            Start a project
          </Link>
        </nav>
      </div>
    </header>
  );
}
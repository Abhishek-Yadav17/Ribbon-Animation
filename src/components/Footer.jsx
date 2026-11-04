import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="relative z-[1] bg-ink py-14 pb-8 text-[#e9e5ee]">
      <div className="mx-auto grid w-[min(1120px,92%)] grid-cols-[1fr_auto] gap-8 max-[640px]:grid-cols-1">
        <div>
          <p className="font-display text-[1.6rem] font-extrabold text-white">Loomwork</p>
          <p className="mt-1 text-[#a49fb0]">
            A small studio building websites that move.
          </p>
        </div>
        <div className="flex items-start gap-6 max-[640px]:flex-wrap">
          <Link to="/about">About</Link>
          <Link to="/services">Services</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <p className="col-span-full border-t border-[#3a3544] pt-5 text-[0.9rem] text-[#8a8496]">
          © {new Date().getFullYear()} Loomwork Studio
        </p>
      </div>
    </footer>
  );
}

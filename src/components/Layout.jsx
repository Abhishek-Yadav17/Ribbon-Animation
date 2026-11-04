import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import SnakeRibbon from "./SnakeRibbon.jsx";

export default function Layout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="relative isolate overflow-x-clip">
      <SnakeRibbon key={pathname} />
      <Navbar />
      <main className="relative z-[1]">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

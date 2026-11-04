# Ribbon Landing

React + Vite + GSAP multi-page landing site with a scroll-driven snake ribbon.

## Run
```
npm install
npm run dev
```

## Structure
```
src/
  components/  Layout, Navbar, Footer, Hero, SnakeRibbon
  pages/       Home, About, Services, Contact
  hooks/       useReveal (GSAP scroll reveals)
```
The ribbon lives in `components/SnakeRibbon.jsx`: edit `STEP` for curve length and the gradient stops for colour.

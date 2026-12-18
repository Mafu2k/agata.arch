# Atelier Lorem

Strona portfolio fikcyjnego studia architektury. Powstała jako ćwiczenie z animacji i przejść
między podstronami, dlatego wszystkie treści to lorem ipsum. Jest strona główna,
lista realizacji, kontakt i 404, do tego własny kursor, „magnetyczne” przyciski, płynny scroll
i animowane wejścia tekstu.

Podgląd: https://mafu2k.github.io/portfolio-v1.0.0.1/

## Technologie

React, TypeScript i Vite, routing w React Router, style w SCSS. Animacje korzystają z GSAP,
a płynne przewijanie z biblioteki Lenis. Strona respektuje `prefers-reduced-motion`: przy
ograniczeniu ruchu ustawionym w systemie efekty są wyłączone. Wszystkie treści są w jednym pliku,
`src/content/portfolio.ts`.

Workflow `.github/workflows/deploy.yml` przy każdym pushu na `main` buduje stronę i publikuje
ją na GitHub Pages.

## Uruchomienie

```bash
npm install
npm run dev
npm run lint
npm run build
```

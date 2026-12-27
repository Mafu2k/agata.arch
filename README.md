# agata.arch

Portfolio architektoniczne po polsku i angielsku, z panelem do samodzielnego dodawania projektów.

Next.js 16, React 19, TypeScript, Vercel Blob.

## Uruchomienie

```bash
npm install
cp .env.example .env.local
npm run dev
```

Strona działa pod `http://localhost:3000`, panel pod `/panel`. Bez Vercel Blob treść i zdjęcia zapisują się lokalnie w `.local-data`.

## Wdrożenie na Vercel

1. Zaimportuj repozytorium jako nowy projekt.
2. W zakładce Storage utwórz magazyn Blob z dostępem publicznym i podłącz go tylko do środowiska Production.
3. W Settings, Environment Variables dodaj `PANEL_PASSWORD` i `PANEL_SECRET` (opis w `.env.example`).
4. Podłącz domenę w Settings, Domains.
5. Wdróż projekt jeszcze raz, żeby zmienne i domena zaczęły działać.
6. Zgłoś `https://twojadomena.pl/sitemap.xml` w Google Search Console.

Wdrożenia podglądowe nie mają magazynu, więc pokazują projekty przykładowe i nie zmienią treści na stronie głównej.

## Panel

- **Projekty**: dodawanie, kolejność, ukrywanie. Zdjęcia można przeciągnąć z folderu, zmniejszają się same i tracą dane o miejscu wykonania.
- **Przejście przez okno**: na okładce projektu zaznacza się cztery rogi okna albo drzwi. Tam wlatuje kamera na stronie głównej. Bez zaznaczenia zdjęcia przenikają się.
- **Rzut do obracania**: rzut i cztery elewacje jako PDF, JPG albo PNG. Najostrzejszy jest PDF z ArchiCADa: w panelu wybiera się stronę i zaznacza budynek ramką. Marginesy i tło znikają same, linie robią się jasne. Każdej stronie można przypisać zdjęcie i zaznaczyć na nim rogi ściany, wtedy rysunek zamienia się w to zdjęcie.
- **O mnie i kontakt**: teksty, zdjęcie, e-mail, telefon, profile.
- **Historia zmian**: 30 ostatnich zapisów, do każdego można wrócić.

Projekty przykładowe mają oznaczenie przy tytule i nie trafiają do Google. W panelu usuwa je jeden przycisk.

## Bezpieczeństwo

- Sesja to podpisane ciasteczko `HttpOnly` ważne 14 dni. Zmiana hasła wylogowuje wszystkich.
- Po pięciu błędnych hasłach logowanie blokuje się na 15 minut. Licznik działa osobno w każdej instancji serwera, więc przy większym ruchu warto dodać regułę w Vercel Firewall dla `/panel/logowanie`.
- Zdjęcia ukrytych projektów mają publiczne, ale losowe adresy.

## Testy

```bash
npm run lint
npm run typecheck
npm test
npm run e2e
```

Testy e2e używają przeglądarki Edge.

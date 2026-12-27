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
2. W zakładce Storage utwórz magazyn Blob z dostępem publicznym i podłącz go do projektu.
3. W Settings, Environment Variables dodaj `PANEL_PASSWORD`, `PANEL_SECRET` i `SITE_URL` (opis w `.env.example`).
4. Podłącz domenę w Settings, Domains.
5. Wdróż projekt jeszcze raz, żeby zmienne zaczęły działać.
6. Zgłoś `https://twojadomena.pl/sitemap.xml` w Google Search Console.

Wdrożenia podglądowe korzystają z tego samego magazynu, więc zapis w ich panelu zmienia też stronę główną.

## Panel

- **Projekty**: dodawanie, kolejność, ukrywanie. Zdjęcia można przeciągnąć z folderu, zmniejszają się same i tracą dane o miejscu wykonania.
- **O mnie i kontakt**: teksty, zdjęcie, e-mail, telefon, profile.
- **Historia zmian**: 30 ostatnich zapisów, do każdego można wrócić.

Projekty przykładowe mają oznaczenie w opisie i nie trafiają do Google. W panelu usuwa je jeden przycisk.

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

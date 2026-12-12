# laurentis.ro — site nou pentru Laurentis Sound

Site de prezentare pentru **Laurentis Sound**, magazin + atelier car audio & multimedia din Râmnicu Vâlcea
(Calea București nr. 265, 240291). Utilizatorul (fiul proprietarului) scrie în română — răspunde în română.
Înlocuiește site-ul vechi din 2010 (BlueSky Design, 3 pagini).

## Tehnic
- HTML/CSS/JS simplu, **fără build** (pe PC nu era Node). Se poate deschide direct sau servi static.
- Pagini: `index.html`, `servicii.html`, `lucrari.html`, `contact.html`, `bmw-carplay-android-auto.html` (specialitatea userului; în meniu „CarPlay / Android Auto Unlock”; meniul trece în ☰ sub 1180px ca să încapă). Confirmat de user: doar software; NBT EVO = CarPlay + Android Auto (custom) wireless; NBT mai vechi (ID4) = ambele pe cablu USB. Prețuri: 450 lei la atelier, 430 lei instalare remote, 380 lei licență instalată singur acasă. Merge și pe MINI, Rolls-Royce, Toyota „aia cu NBT EVO” (modelul neconfirmat, pe site scris generic „Toyota făcută în parteneriat cu BMW”). Pe pagina asta telefonul/WhatsApp e al userului (fiul): 0750 703 608 (header, butoane, mobile-bar, FAQ); footer + schema firmei rămân 0745 322 712. Formular „Înscriere tester” (#tester-form în main.js) → mesaj WhatsApp către 40750703608: userul instalează remote sau la atelier, proprietarul testează și dă feedback. Soluția (nu site-ul) e marcată „Work in progress” / în dezvoltare activă; două benzi galbene animate „WIP – WORK IN PROGRESS” DOAR peste tableta desenată (.idrive .wip-tapes), pe PC și pe telefon — userul nu vrea bandă pe toată lățimea. Span-ul are flex:none + width:max-content și text lung, altfel bucla sare sau rămâne goală pe monitoare late..
- **Header, footer, sprite-ul de iconițe SVG și modalul video sunt copiate în fiecare pagină** — o modificare acolo se face în toate 5.
- `assets/css/style.css` (tokens în `:root`: albastru `--brand:#3ba3ff` + cyan `--ice` — tatăl preferă albastru; logo-ul rămâne galben), `assets/css/fonts.css` (Barlow Condensed + Inter, găzduite local, cu latin-ext pentru diacritice).
- `assets/js/main.js`: meniu mobil, reveal la scroll (doar cu clasa `js` pe `<html>`), video YouTube în modal (youtube-nocookie, se încarcă doar la click), filtre lucrări (`data-cat`), formular ofertă → mesaj precompletat pe WhatsApp (`wa.me/40745322712`) sau mailto.
- `assets/img/lucrari/<videoId>.jpg` + `-sm.jpg` (640px) = miniaturi YouTube. Poze Facebook (când există) în `assets/img/fb/`.
- `_redirects` (Netlify/Cloudflare Pages) mută URL-urile vechi (`galerie*.html`) spre paginile noi. `sitemap.xml`, `robots.txt`, JSON-LD `AutoPartsStore` în `index.html`.
- Previzualizare: orice server static în rădăcină (ex. `npx serve`, `python -m http.server`). Fonturile și YouTube pot să nu meargă pe `file://`.

## Versiunea în engleză
- `en/`: index.html, services.html, work.html, contact.html, bmw-carplay-android-auto.html (căi `../assets/...`). Orice modificare de conținut pe o pagină RO se face și în pagina EN corespunzătoare.
- Header: buton `.lang-switch` (EN pe paginile RO, RO pe cele EN) + link în footer; `<link rel="alternate" hreflang>` în head; sitemap.xml are perechile ro/en.
- `main.js` alege textele (mesaje WhatsApp, etichete galerie) după `<html lang>`.
- Meniul trece în ☰ sub 1300px (încape cu butonul de limbă).
- `404.html` autonom (merge și pe GitHub Pages în /laurentis-ro/, și pe laurentis.ro).

- Mărcile sunt linkuri spre site-urile oficiale (chips `a.brand-chip` pe index, `a.brand-link` pe servicii), în ambele limbi. Fără link: Meta, Avanti, Storm (nu au site oficial activ). Teyes → teyes.cn, Steelmate → en.steel-mate.com (steelmate.com e altă firmă!), Reiss → reissaudio.com.tr.

## Date confirmate
- Tel 0745 322 712 (are WhatsApp — confirmat pe pagina de Facebook), fix 0350 808 369 (neconfirmat dacă mai e activ), office@laurentis.ro.
- Facebook: facebook.com/LaurentisSound (~460 urmăritori, 100% recomandă din 8 recenzii). YouTube: @Laurentis_Sound.
- Dealer autorizat pentru mai multe mărci (pe site formulat general; lista exactă de cerut de la proprietar). Teyes Brand Ambassador, listat ca dealer pe soundhouse.ro. Mereu „CarPlay și Android Auto” împreună, niciodată doar CarPlay. Șoimii Comerțului 2025 medalie de aur, 9.8/10 din 47 recenzii.
- Furnizori care apar des în albumele FB: Edotec.ro, Autodrop.ro, Sound House.

## Ce arată Facebook (≈148 de albume = lucrări)
Serviciul nr. 1 ca volum: **multimedia Android + camere marșarier** (zeci de mașini: Audi, BMW, VW, Toyota, Nissan, Dacia, Ford, Mercedes, utilitare).
Altele: **camere trafic față/spate cu aspect OEM** (BYD Seal U, VW Tiguan 2025, BMW Seria 7, Toyota MR2), senzori parcare (Steelmate),
difuzoare dedicate (Focal, Hertz, Audison), insonorizări mari (Peugeot Boxer — 69 poze, VW Multivan T5, Suzuki Vitara), lumini ambientale,
ceasuri de bord digitale (Land Rover Discovery), camioane (Scania, Iveco + Clarion), bărci, moto, stații CB (Sirio, antene),
audio vintage Technics (pasiunea proprietarului), evenimente: SIAB 2018, Oltenia Tuning Challenge, EDX 2025, Alarm Service Sinaia 2014.
Albumul „Atelierul de muzica - Laurentis Sound” = poze cu atelierul nou (bun pentru „Despre noi”).

## De confirmat cu proprietarul
- Programul de lucru (pe FB apare doar „Închis acum”, fără ore).
- Lista de branduri (dedusă din clipuri și rafturi).
- Anul înființării / povestea pentru „Despre noi”.
- Dacă recenziile de pe FB pot apărea pe site cu numele clienților.

## Poze Facebook
- 74 de originale în `D:\Laurentis Sound\fb-raw\` (în afara repo-ului, doar pe PC). Pe site: 37 alese, în `assets/img/fb/<nume>.jpg` (max 1600px) + `<nume>-sm.jpg` (640×480, decupat).
- Fără poze cu numere de înmatriculare ale clienților și fără mașinile altora de la evenimente (SIAB, Oltenia Tuning).
- Galerie cu lightbox: orice `<a data-photo href="mare.jpg" data-caption="...">` (main.js).
- Lista „Mașini pe care am lucrat” din `lucrari.html` = titlurile albumelor de pe FB (109).

## Făcut
- v1 (4 pagini), apoi v2 cu poze FB: hero, lucrări recente, Despre (showroom), recenzii FB, galerie + listă mașini pe Lucrări, poze reale pe Servicii; navigațiile primele; camere trafic OEM și ceasuri digitale adăugate.

## Următorii pași
1. GitHub: FĂCUT, repo (acum public, pentru GitHub Pages) github.com/DAviS0d/laurentis-ro (branch main). Pe laptop: instalat Git + gh, `gh auth login`, `gh repo clone DAviS0d/laurentis-ro`.
2. Previzualizare ACUM: GitHub Pages, repo făcut public → https://davis0d.github.io/laurentis-ro/ . Paginile au temporar `<meta name="robots" content="noindex">` marcat TEMP-NOINDEX — DE SCOS la lansarea pe laurentis.ro. Alternativ, mai târziu: Cloudflare Pages legat de repo (adresă *.pages.dev, are noindex prin `_headers`); fiecare push pe main se publică automat. Apoi mutat DNS-ul laurentis.ro pe Cloudflare Pages.
3. Completat cu proprietarul: program, an înființare, poveste „Despre noi”, acord pentru recenzii cu nume, lista exactă a firmelor la care e dealer.

## SEO + căutare AI (ChatGPT, Perplexity etc.)
- Făcut: `robots.txt` permite explicit roboții AI; `llms.txt` = rezumatul firmei pentru AI; FAQ vizibil + schema FAQPage pe servicii.html; schema AutoPartsStore/AutoRepair extinsă în index.html (servicii, zonă, branduri, premiu). Fără aggregateRating (Google nu acceptă recenzii raportate de firmă despre ea însăși).
- Nu inventa fapte (prețuri, termene, garanții, „gratuit”); pune doar ce e confirmat.
- La lansare: scos TEMP-NOINDEX; Google Search Console + **Bing Webmaster Tools** (ChatGPT caută prin Bing) cu sitemap; **Google Business Profile** și **Bing Places** cu exact același nume/adresă/telefon; cerut clienților recenzii pe Google; adăugat `openingHours` în schema când avem programul.

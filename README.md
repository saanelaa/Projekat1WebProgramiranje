# IPI Akademija – Student Fun Zone (Web programiranje, Projekat 1)

Web stranica IPI Akademije sa sekcijom **Student Fun Zone** koja sadrži šest aktivnosti:
Bingo, Kviz, Whiteboard, Vision Board, Kanban i novu stranicu **Akvarijum**.
Sve stranice se otvaraju unutar istog izgleda stranice (zaglavlje, meni, podnožje).

Korištene tehnologije: čisti **HTML, CSS i JavaScript** (bez frameworka).
Za izvoz u PNG/PDF koriste se male biblioteke html2canvas i jsPDF.

---

## Pokretanje (setup)

1. Preuzeti ili klonirati repozitorij.
2. Otvoriti `index.html` u pregledniku (Chrome, Edge ili Firefox) – dvoklikom na fajl.
3. Za dugmad **Snimi kao PNG / PDF** potrebna je internet konekcija, jer se biblioteke
   html2canvas i jsPDF učitavaju sa cdnjs.cloudflare.com.

Nije potrebna nikakva instalacija ni server.

## Struktura projekta

```
index.html, o-ipi.html, tecajevi.html, raspored.html, prijava.html, kontakt.html
StudentFunZone.html          početna stranica Student Fun Zone
css/                         stilovi stranice (tekst, oblikovanje, pozicioniranje, obrasci, tablice)
css/funzone.css              zajednički stilovi za Fun Zone (traka s alatima, dugmad, pop-up)
js/funzone.js                zajedničke funkcije: Snimi kao PNG/PDF i pop-up "Pošalji mailom"
fontovi/                     NeoSans i NeoSansMedium
slike/                       logo i ikonice
Bingo/bingo.html
Kviz/kviz.html
Whiteboard/whiteboard.html   + javascript.js, style.css
VisionBoard/visionBoard.html + javascript.js, style.css, slikeUzorci.js, slike/
Kanban/kanban.html           + javascript1.js, style1.css
Akvarijum/akvarijum.html     + akvarijum.js, akvarijum.css, ribe.js, dekoracije.js
```

## Meni i "framework" stranice

- Vodoravni meni na svim stranicama. **Student Fun Zone** ima padajući podmeni
  (Bingo, Kviz, Whiteboard, Vision Board, Kanban, Akvarijum).
- Svaka aktivnost je vlastita stranica, ali koristi isto zaglavlje, meni, podnožje i CSS kao ostatak stranice.
- Paleta boja: šljiva `#3D2C5E`, roza `#E07A9B`, lavanda `#EFE7FA`, `#E8E2F2`; font NeoSans.
  Boje su definisane kao CSS varijable u `css/oblikovanje.css`.

## Opis funkcija

### Zajedničko za Whiteboard, Vision Board, Kanban i Akvarijum
- **Snimi kao PNG** – preuzima sliku ploče.
- **Snimi kao PDF** – preuzima PDF (A4) sa naslovom, datumom i slikom ploče.
- **Pošalji mailom** – otvara pop-up (napravljen od modala sa Kanban stranice) s poljem za email
  i dugmadima **Pošalji** i **Poništi**. Email se provjerava, a zatim se `mailto:` metodom otvara
  program za poštu s popunjenim primaocem, naslovom i tekstom (sadržaj ploče).
  Opcija "Preuzmi PDF za prilog" odmah preuzme PDF koji se priloži uz mail.

### Whiteboard
- Alati: olovka, marker (proziran), gumica (stvarno briše), linija, strelica, pravougaonik, krug,
  tekst i kanta boje (popunjava zatvoreno područje).
- Brze boje i izbornik boje, debljina, "Popuni oblik".
- Poništi / Vrati (i Ctrl+Z / Ctrl+Y), pozadina: bijela, kockice, linije, tačkice.
- Crtež je na tri sloja canvasa: pozadina, crtež i privremeni sloj za oblike.

### Vision Board
- Plutana ploča (tekstura napravljena samo CSS-om).
- Bilješke u šest boja, polaroid slike s natpisom, učitavanje vlastite slike s računara, citati.
- **Dodaj emoji** – izbornik sa 6 kategorija (Lica, Srca i simboli, Studij i posao, Putovanja,
  Priroda, Hrana i sport) i izborom veličine; koriste se emojiji ugrađeni u operativni sistem.
- Pomjeranje mišem, kontrole na hover: Okreni, Boja (bilješke), Veličina (emoji), Obriši. Klik na tekst ga mijenja.
- Sačuvaj ploču (localStorage) i Očisti ploču (pop-up za potvrdu).

### Kanban
- Četiri kolone: Za uraditi, U toku, Na provjeri, Završeno – s brojačem zadataka.
- Zadatak ima naziv, predmet, prioritet (boja) i rok; rok koji je prošao je označen crvenom.
- Dupli klik = uređivanje, × = brisanje, pretraga po nazivu i predmetu.
- Drag and drop na tačno mjesto u koloni, automatsko čuvanje u localStorage.

### Akvarijum
- **7 vrsta** u Minecraft stilu (vlastiti kockasti modeli): bakalar, losos, klaun riba, plavi kirurg,
  napuhača, aksolotl i svjetleća lignja.
- **8 biljaka i dekoracija**: morska trava, alga (kelp), koral, kamenčići, školjka, zvjezdača,
  dvorac i škrinja s blagom; pijesak na dnu.
- Dodavanje klikom ili **prevlačenjem** iz panela, pomjeranje mišem, **brisanje prevlačenjem u kantu**.
- Tri izgleda: **Duboko plavo** (početni), **Tropski greben** i **Stakleni akvarij**.
- Promjena **boje vode** (izbornik boje) i dugme Zadana.
- Dugme **Ugasi / Upali svjetlo** (noćni način – svjetleća lignja sija).

**Bonus funkcije:**
- **Sortiranje riba u zone staništa** – svaka riba pripada jednoj zoni (površina, sredina, dno).
  Dugme "Sortiraj u zone" prikaže zone i ribe otplivaju u svoju zonu; ako se riba prevuče u pogrešnu zonu,
  vrati se u svoju.
- **Animacija plivanja** (ribe mijenjaju smjer, ljuljaju se, aksolotl se povremeno odmara).
- **Mjehurići** sa dna, iz škrinje i iz ribe (klik na ribu).
- **Hranjenje** – dugme "Nahrani ribe" ili klik na vodu; hrana tone, a ribe plivaju do nje i pojedu je.
- Vlastita ideja: napuhača se napuše kad se klikne na nju, dan/noć, tri izgleda akvarijuma.

## Način korištenja

1. Otvoriti `index.html` i u meniju preći mišem preko **Student Fun Zone**.
2. Odabrati aktivnost iz padajućeg podmenija.
3. Na Akvarijumu: u panelu lijevo kliknuti ili prevući ribu/dekoraciju u akvarijum;
   element se briše prevlačenjem u kantu (pojavi se u donjem desnom uglu dok se element vuče).
4. Dugmad za snimanje i slanje mailom nalaze se ispod svake ploče.

## Izvori resursa

- **Modeli riba** – vlastiti pikselni crteži (`Akvarijum/ribe.js`), crtani kao kockasti 3D modeli iz koda.
  Stil je inspirisan igrom Minecraft (Mojang Studios); nijedna slika iz igre nije korištena.
- **Biljke i dekoracije** – vlastiti SVG crteži (`Akvarijum/dekoracije.js`).
- **Ikone** za kontakt i RSS (`slike/ikone/`) – vlastiti SVG crteži.
- **Fotografija zgrade IPI Akademije** (`slike/ipi-zgrada.png`) – IPI Akademija Tuzla.
- **Ilustracije na Vision Boardu** (`VisionBoard/slike/`) i logo IPI – materijali sa laboratorijskih vježbi.
- **Font NeoSans** – materijali sa laboratorijskih vježbi.
- **html2canvas** 1.4.1 – https://html2canvas.hertzen.com (MIT licenca)
- **jsPDF** 2.5.1 – https://github.com/parallax/jsPDF (MIT licenca)
- **html2pdf.js** 0.10.1 (Bingo) – https://github.com/eKoopmans/html2pdf.js (MIT licenca)
- Biblioteke se učitavaju sa https://cdnjs.com

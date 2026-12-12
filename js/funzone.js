/* =========================================================
   funzone.js - zajedničke funkcije za Student Fun Zone
   (Whiteboard, Vision Board, Kanban, Akvarijum)

   - snimiKaoPNG()  -> preuzima sliku ploče
   - snimiKaoPDF()  -> preuzima PDF (html2canvas + jsPDF)
   - pop-up "Pošalji mailom" (mailto) - napravljen od modala
     sa Kanban stranice (isti .modal / .modal-content / .modal-buttons)
   ========================================================= */

// ===== Kratka obavijest na dnu ekrana =====
function obavijest(tekst) {
    let el = document.getElementById("obavijest");
    if (!el) {
        el = document.createElement("div");
        el.id = "obavijest";
        el.className = "obavijest";
        document.body.appendChild(el);
    }
    el.textContent = tekst;
    el.classList.add("vidljiva");
    clearTimeout(el.tajmer);
    el.tajmer = setTimeout(() => el.classList.remove("vidljiva"), 2600);
}

// ===== Pomoćne funkcije =====
function datumDanas() {
    const d = new Date();
    return d.getDate() + "." + (d.getMonth() + 1) + "." + d.getFullYear() + ".";
}

function preuzmiFajl(url, imeFajla) {
    const link = document.createElement("a");
    link.href = url;
    link.download = imeFajla;
    document.body.appendChild(link);
    link.click();
    link.remove();
}

function bibliotekeSpremne(trebaPDF) {
    if (typeof html2canvas === "undefined" || (trebaPDF && !window.jspdf)) {
        obavijest("Biblioteka za snimanje nije učitana. Provjeri internet konekciju.");
        return false;
    }
    return true;
}

// "izvor" je HTML element (snima se pomoću html2canvas) ili funkcija
// koja sama vraća gotov <canvas> (npr. Whiteboard koji već crta na canvasu)
function slikaIzvora(izvor) {
    if (typeof izvor === "function") {
        return Promise.resolve(izvor());
    }
    return html2canvas(izvor, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
        logging: false
    });
}

// Iznad slike dodaje traku s naslovom i datumom (za PDF)
function dodajZaglavlje(slika, naslov) {
    const k = slika.width / 1000;               // razmjera prema širini slike
    const visinaTrake = Math.round(90 * k);
    const margina = Math.round(24 * k);

    const c = document.createElement("canvas");
    c.width = slika.width + margina * 2;
    c.height = slika.height + visinaTrake + margina * 2;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.fillStyle = "#3D2C5E";
    ctx.fillRect(0, 0, c.width, visinaTrake);
    ctx.fillStyle = "#E07A9B";
    ctx.fillRect(0, visinaTrake - Math.round(6 * k), c.width, Math.round(6 * k));

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold " + Math.round(30 * k) + "px NeoSans, Arial, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(naslov, margina, visinaTrake * 0.42);

    ctx.fillStyle = "#CFC2EA";
    ctx.font = Math.round(15 * k) + "px NeoSans, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("IPI Akademija  ·  Student Fun Zone  ·  " + datumDanas(), c.width - margina, visinaTrake * 0.42);

    ctx.drawImage(slika, margina, visinaTrake + margina);
    return c;
}

// ===== Snimi kao PNG =====
function snimiKaoPNG(izvor, imeFajla) {
    if (typeof izvor !== "function" && !bibliotekeSpremne(false)) return Promise.reject();
    obavijest("Pripremam sliku...");
    return slikaIzvora(izvor).then((canvas) => {
        preuzmiFajl(canvas.toDataURL("image/png"), imeFajla + ".png");
        obavijest("Slika je preuzeta.");
    }).catch((greska) => {
        console.error(greska);
        obavijest("Snimanje slike nije uspjelo.");
    });
}

// ===== Snimi kao PDF =====
function snimiKaoPDF(izvor, naslov, imeFajla) {
    if (!bibliotekeSpremne(true)) return Promise.reject();
    obavijest("Pripremam PDF...");
    return slikaIzvora(izvor).then((slika) => {
        const sastav = dodajZaglavlje(slika, naslov);
        const { jsPDF } = window.jspdf;
        const polozeno = sastav.width >= sastav.height;
        const pdf = new jsPDF({ orientation: polozeno ? "landscape" : "portrait", unit: "mm", format: "a4" });

        const sirinaStr = pdf.internal.pageSize.getWidth();
        const visinaStr = pdf.internal.pageSize.getHeight();
        const margina = 10;
        const omjer = Math.min((sirinaStr - 2 * margina) / sastav.width, (visinaStr - 2 * margina) / sastav.height);
        const w = sastav.width * omjer;
        const h = sastav.height * omjer;

        pdf.addImage(sastav.toDataURL("image/jpeg", 0.92), "JPEG", (sirinaStr - w) / 2, margina, w, h);
        pdf.save(imeFajla + ".pdf");
        obavijest("PDF je preuzet.");
    }).catch((greska) => {
        console.error(greska);
        obavijest("Snimanje PDF-a nije uspjelo.");
    });
}

// ===== Pop-up "Pošalji mailom" =====
// opcije: { izvor, naslov, imeFajla, tekstPoruke: funkcija koja vraća tekst maila }
function postaviMailPopup(opcije) {
    const modal = document.getElementById("mailModal");
    const input = document.getElementById("mailInput");
    const greska = document.getElementById("mailGreska");
    const prilog = document.getElementById("mailPrilog");

    function otvori() {
        modal.style.display = "block";
        input.value = "";
        greska.textContent = "";
        input.focus();
    }

    function zatvori() {
        modal.style.display = "none";
    }

    function posalji() {
        const email = input.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            greska.textContent = "Unesi ispravnu email adresu.";
            input.focus();
            return;
        }

        const predmet = "Student Fun Zone - " + opcije.naslov;
        let tijelo = "Zdravo,\n\nevo mog rada sa stranice Student Fun Zone (IPI Akademija): " + opcije.naslov + ".\n\n";
        tijelo += opcije.tekstPoruke() + "\n\n";

        let pdf = Promise.resolve();
        if (prilog && prilog.checked) {
            tijelo += "PDF je preuzet na moj računar i nalazi se u prilogu.\n\n";
            pdf = snimiKaoPDF(opcije.izvor, opcije.naslov, opcije.imeFajla).catch(() => {});
        }
        tijelo += "Pozdrav!";

        zatvori();
        // mailto metoda - otvara program za email s popunjenim primaocem, naslovom i tekstom
        pdf.then(() => {
            window.location.href = "mailto:" + email +
                "?subject=" + encodeURIComponent(predmet) +
                "&body=" + encodeURIComponent(tijelo);
        });
    }

    document.getElementById("mailBtn").addEventListener("click", otvori);
    document.getElementById("mailPosalji").addEventListener("click", posalji);
    document.getElementById("mailPonisti").addEventListener("click", zatvori);

    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") posalji();
        if (e.key === "Escape") zatvori();
    });

    // Zatvori van modala (kao na Kanban stranici)
    window.addEventListener("click", (e) => {
        if (e.target === modal) zatvori();
    });
}

// ===== Poveži dugmad PNG / PDF / Mail na stranici =====
function postaviIzvoz(opcije) {
    const png = document.getElementById("pngBtn");
    const pdf = document.getElementById("pdfBtn");
    if (png) png.addEventListener("click", () => snimiKaoPNG(opcije.izvor, opcije.imeFajla));
    if (pdf) pdf.addEventListener("click", () => snimiKaoPDF(opcije.izvor, opcije.naslov, opcije.imeFajla));
    postaviMailPopup(opcije);
}

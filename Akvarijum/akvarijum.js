/* =========================================================
   akvarijum.js - logika akvarijuma
   - dodavanje riba i dekoracija (klik ili prevlačenje iz panela)
   - pomjeranje mišem i brisanje prevlačenjem u kantu
   - plivanje, mjehurići, hranjenje (bonus)
   - sortiranje riba u zone staništa (bonus)
   - izgled akvarijuma, boja vode, dan/noć
   ========================================================= */

// ====== Elementi ======
const okvir = document.getElementById("okvir");
const akv = document.getElementById("akvarijum");
const sloj = document.getElementById("sloj");
const voda = document.getElementById("voda");
const kanta = document.getElementById("kanta");
const bojaVode = document.getElementById("bojaVode");
const zoneBtn = document.getElementById("zoneBtn");
const svjetloBtn = document.getElementById("svjetloBtn");

// ====== Postavke ======
const PIKSEL = 4;                 // velicina "piksela" na modelu ribe
const VISINA_PIJESKA = 0.14;      // dio visine akvarijuma koji zauzima pijesak

// brzina plivanja (piksela u sekundi)
const BRZINE = { bakalar: 42, losos: 56, klaun: 46, kirurg: 50, napuhaca: 24, aksolotl: 18, lignja: 14 };

// zone stanista - gdje se nalazi sredina ribe (dio visine akvarijuma)
const ZONE = {
    povrsina: [0.08, 0.25],
    sredina: [0.37, 0.55],
    dno: [0.67, 0.79]
};

const IZGLEDI = {
    duboko: { naziv: "Duboko plavo", boja: "#0B3352" },
    greben: { naziv: "Tropski greben", boja: "#2FA6C8" },
    staklo: { naziv: "Stakleni akvarij", boja: "#6BBBD6" }
};

let izgled = "duboko";
let ribe = [];
let hrana = [];
let zoneAktivne = false;
let pojedeno = 0;

function nasumicno(min, max) {
    return min + Math.random() * (max - min);
}

function ogranici(v, min, max) {
    return Math.max(min, Math.min(max, v));
}

function sirinaAkv() { return akv.clientWidth; }
function visinaAkv() { return akv.clientHeight; }
function vrhPijeska() { return visinaAkv() * (1 - VISINA_PIJESKA); }

// ====== Panel s ribama i dekoracijama ======
function napraviPalete() {
    const paletaRiba = document.getElementById("paletaRiba");
    Object.keys(VRSTE_RIBA).forEach((kljuc) => {
        const vrsta = VRSTE_RIBA[kljuc];
        const karta = document.createElement("div");
        karta.className = "karta";
        karta.draggable = true;
        karta.title = "Dodaj: " + vrsta.naziv;
        karta.innerHTML = '<div class="slicica"><img alt=""></div><span class="ime"></span>' +
            '<span class="zona-oznaka zona-' + vrsta.zona + '">' + ZONE_RIBA[vrsta.zona] + '</span>';
        karta.querySelector("img").src = slikaRibe(kljuc, { piksel: 3 });
        karta.querySelector(".ime").textContent = vrsta.naziv;
        poveziKartu(karta, "riba", kljuc);
        paletaRiba.appendChild(karta);
    });

    const paletaDek = document.getElementById("paletaDekoracija");
    Object.keys(DEKORACIJE).forEach((kljuc) => {
        const karta = document.createElement("div");
        karta.className = "karta";
        karta.draggable = true;
        karta.title = "Dodaj: " + DEKORACIJE[kljuc].naziv;
        karta.innerHTML = '<div class="slicica"><img alt=""></div><span class="ime"></span>';
        karta.querySelector("img").src = slikaDekoracije(kljuc);
        karta.querySelector(".ime").textContent = DEKORACIJE[kljuc].naziv;
        poveziKartu(karta, "dek", kljuc);
        paletaDek.appendChild(karta);
    });
}

// kartice "Ribe" / "Dekoracije" u panelu
const SAVJETI = {
    paletaRiba: "Klikni ili prevuci ribu u akvarijum. Oznaka pokazuje zonu u kojoj riba živi.",
    paletaDekoracija: "Klikni ili prevuci biljku ili dekoraciju. Bez prevlačenja ide na pijesak."
};

document.querySelectorAll(".panel-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".panel-tab").forEach((t) => {
            t.classList.toggle("aktivan", t === tab);
            document.getElementById(t.dataset.panel).hidden = t !== tab;
        });
        document.getElementById("savjetPanel").textContent = SAVJETI[tab.dataset.panel];
    });
});

function poveziKartu(karta, tip, kljuc) {
    // klik = dodaj na slučajno mjesto
    karta.addEventListener("click", () => {
        if (tip === "riba") dodajRibu(kljuc);
        else dodajDekoraciju(kljuc);
    });
    // drag and drop iz panela u akvarijum
    karta.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", tip + ":" + kljuc);
        e.dataTransfer.effectAllowed = "copy";
        const img = karta.querySelector("img");
        e.dataTransfer.setDragImage(img, img.width / 2, img.height / 2);
    });
}

akv.addEventListener("dragover", (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
});

akv.addEventListener("drop", (e) => {
    e.preventDefault();
    const [tip, kljuc] = e.dataTransfer.getData("text/plain").split(":");
    const r = akv.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (tip === "riba" && VRSTE_RIBA[kljuc]) dodajRibu(kljuc, x, y);
    if (tip === "dek" && DEKORACIJE[kljuc]) dodajDekoraciju(kljuc, x, y);
});

// ====== Pomjeranje elemenata mišem + brisanje u kanti ======
function iznadKante(e) {
    const r = kanta.getBoundingClientRect();
    return e.clientX > r.left - 12 && e.clientX < r.right + 12 &&
           e.clientY > r.top - 12 && e.clientY < r.bottom + 12;
}

function omoguciPomjeranje(el, kadPocne, kadZavrsi, kadKlik) {
    el.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const r = akv.getBoundingClientRect();
        const pomakX = e.clientX - r.left - el.offsetLeft;
        const pomakY = e.clientY - r.top - el.offsetTop;
        const startX = e.clientX, startY = e.clientY;
        let pomjeren = false;
        el.setPointerCapture(e.pointerId);

        function pomjeri(ev) {
            // mali pomak se racuna kao klik
            if (!pomjeren && Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) < 5) return;
            if (!pomjeren) {
                pomjeren = true;
                kadPocne();
                akv.classList.add("vuce");
                el.classList.add("vucen");
            }
            const x = ogranici(ev.clientX - r.left - pomakX, -el.offsetWidth / 2, sirinaAkv() - el.offsetWidth / 2);
            const y = ogranici(ev.clientY - r.top - pomakY, -el.offsetHeight / 3, visinaAkv() - el.offsetHeight / 2);
            el.style.left = x + "px";
            el.style.top = y + "px";
            kanta.classList.toggle("iznad", iznadKante(ev));
        }

        function pusti(ev) {
            el.removeEventListener("pointermove", pomjeri);
            el.removeEventListener("pointerup", pusti);
            el.removeEventListener("pointercancel", pusti);
            akv.classList.remove("vuce");
            el.classList.remove("vucen");
            kanta.classList.remove("iznad");
            if (!pomjeren) {
                if (kadKlik) kadKlik();
                return;
            }
            kadZavrsi(iznadKante(ev), el.offsetLeft, el.offsetTop);
        }

        el.addEventListener("pointermove", pomjeri);
        el.addEventListener("pointerup", pusti);
        el.addEventListener("pointercancel", pusti);
    });
}

// ====== Dekoracije ======
function dodajDekoraciju(kljuc, x, y) {
    const dek = DEKORACIJE[kljuc];
    const div = document.createElement("div");
    div.className = "dek" + (kljuc === "trava" || kljuc === "kelp" ? " njise" : "");
    div.dataset.kljuc = kljuc;
    const { w, h } = velicinaDekoracije(kljuc);
    const img = document.createElement("img");
    img.src = slikaDekoracije(kljuc);
    img.alt = dek.naziv;
    img.width = w;
    img.height = h;
    div.appendChild(img);
    sloj.appendChild(div);

    // bez zadane pozicije - dekoracija ide na pijesak
    if (x === undefined) {
        x = nasumicno(w / 2 + 10, sirinaAkv() - w / 2 - 10);
        y = vrhPijeska() + nasumicno(visinaAkv() * 0.02, visinaAkv() * 0.07) - h / 2;
    }
    div.style.left = (x - w / 2) + "px";
    div.style.top = Math.min(y - h / 2, visinaAkv() - h) + "px";

    omoguciPomjeranje(div, () => {}, (brisi) => {
        if (brisi) {
            div.remove();
            azurirajStatistiku();
        }
    });
    azurirajStatistiku();
}

// ====== Ribe ======
function velicinaRibe(kljuc, napuhana) {
    const m = napraviRibuSVG(kljuc, { piksel: PIKSEL, napuhana: napuhana });
    return { w: m.sirina, h: m.visina };
}

function opsegY(riba) {
    // y (gornja ivica ribe) u kojem riba smije plivati
    const H = visinaAkv();
    if (zoneAktivne) {
        const z = ZONE[VRSTE_RIBA[riba.kljuc].zona];
        return [z[0] * H - riba.h / 2, z[1] * H - riba.h / 2];
    }
    return [H * 0.05, vrhPijeska() - riba.h * 0.8];
}

function noviCiljY(riba) {
    const [min, max] = opsegY(riba);
    return nasumicno(min, Math.max(min, max));
}

function dodajRibu(kljuc, x, y) {
    const el = document.createElement("div");
    el.className = "riba";
    el.dataset.kljuc = kljuc;
    const img = document.createElement("img");
    img.src = slikaRibe(kljuc, { piksel: PIKSEL });
    img.alt = VRSTE_RIBA[kljuc].naziv;
    img.style.animationDelay = (-Math.random()) + "s";
    el.appendChild(img);
    sloj.appendChild(el);

    const vel = velicinaRibe(kljuc, false);
    const brzina = BRZINE[kljuc] * nasumicno(0.85, 1.15);
    const riba = {
        kljuc: kljuc, el: el, img: img,
        w: vel.w, h: vel.h,
        brzina: brzina,
        vx: (Math.random() < 0.5 ? -1 : 1) * brzina,
        x: 0, y: 0, ciljY: 0,
        faza: Math.random() * 6,
        odmor: 0, vuce: false, napuhana: false, smjer: 1
    };

    if (x === undefined) {
        riba.x = nasumicno(10, sirinaAkv() - riba.w - 10);
        const z = ZONE[VRSTE_RIBA[kljuc].zona];
        riba.y = nasumicno(z[0], z[1]) * visinaAkv() - riba.h / 2;
    } else {
        riba.x = ogranici(x - riba.w / 2, 4, sirinaAkv() - riba.w - 4);
        riba.y = ogranici(y - riba.h / 2, 4, vrhPijeska() - riba.h / 2);
    }
    riba.ciljY = zoneAktivne ? noviCiljY(riba) : riba.y;

    omoguciPomjeranje(el,
        () => { riba.vuce = true; },
        (brisi, nx, ny) => {
            riba.vuce = false;
            if (brisi) {
                ukloniRibu(riba);
                return;
            }
            riba.x = nx;
            riba.y = ny;
            // u modu zona riba se sama vraca u svoju zonu
            riba.ciljY = zoneAktivne ? noviCiljY(riba) : ogranici(ny, opsegY(riba)[0], opsegY(riba)[1]);
        },
        () => kliknutaRiba(riba)
    );

    ribe.push(riba);
    postaviRibu(riba, 0);
    azurirajStatistiku();
    return riba;
}

function ukloniRibu(riba) {
    riba.el.remove();
    ribe = ribe.filter((r) => r !== riba);
    azurirajStatistiku();
}

function kliknutaRiba(riba) {
    if (riba.kljuc === "napuhaca") {
        napuhni(riba);
    } else {
        // ostale ribe puste par mjehurića
        for (let i = 0; i < 3; i++) {
            setTimeout(() => mjehur(ustaRibe(riba).x, ustaRibe(riba).y, nasumicno(4, 7)), i * 150);
        }
    }
}

function napuhni(riba) {
    if (riba.napuhana) return;
    const stara = { w: riba.w, h: riba.h };
    const nova = velicinaRibe("napuhaca", true);
    riba.napuhana = true;
    riba.img.src = slikaRibe("napuhaca", { piksel: PIKSEL, napuhana: true });
    riba.w = nova.w; riba.h = nova.h;
    riba.x -= (nova.w - stara.w) / 2;
    riba.y -= (nova.h - stara.h) / 2;

    setTimeout(() => {
        if (!ribe.includes(riba)) return;
        riba.img.src = slikaRibe("napuhaca", { piksel: PIKSEL });
        riba.w = stara.w; riba.h = stara.h;
        riba.x += (nova.w - stara.w) / 2;
        riba.y += (nova.h - stara.h) / 2;
        riba.napuhana = false;
    }, 3000);
}

// pozicija usta ribe (modeli gledaju lijevo, pa se okrenu kad plivaju desno)
function ustaRibe(riba) {
    const naprijed = riba.smjer < 0 ? riba.w * 0.92 : riba.w * 0.08;
    return { x: riba.x + naprijed, y: riba.y + riba.h * 0.45 };
}

function postaviRibu(riba, vrijeme) {
    const ljuljanje = Math.sin(vrijeme / 650 + riba.faza) * (riba.kljuc === "lignja" ? 8 : 3);
    riba.el.style.left = riba.x + "px";
    riba.el.style.top = (riba.y + ljuljanje) + "px";
    // lignja je simetricna pa se ne okrece
    riba.el.style.transform = riba.kljuc === "lignja" ? "" : "scaleX(" + (riba.smjer < 0 ? -1 : 1) + ")";
}

// ====== Hranjenje (bonus) ======
function bacHranu(x, y) {
    const el = document.createElement("div");
    el.className = "hrana";
    sloj.appendChild(el);
    const komad = { el: el, x: x, y: y, brzina: nasumicno(16, 26), faza: Math.random() * 6, naDnu: 0 };
    hrana.push(komad);
    postaviHranu(komad);
}

function postaviHranu(k) {
    k.el.style.left = k.x + "px";
    k.el.style.top = k.y + "px";
}

function ukloniHranu(k) {
    k.el.remove();
    hrana = hrana.filter((h) => h !== k);
}

document.getElementById("hraniBtn").addEventListener("click", () => {
    for (let i = 0; i < 10; i++) {
        setTimeout(() => bacHranu(nasumicno(30, sirinaAkv() - 30), nasumicno(4, 18)), i * 90);
    }
});

// klik na vodu = baci hranu na to mjesto
akv.addEventListener("click", (e) => {
    if (e.target.closest(".riba, .dek, .kanta")) return;
    const r = akv.getBoundingClientRect();
    const y = e.clientY - r.top;
    if (y > vrhPijeska()) return;
    bacHranu(e.clientX - r.left, y);
});

function najblizaHrana(riba) {
    const usta = ustaRibe(riba);
    let najbliza = null, min = Infinity;
    hrana.forEach((k) => {
        const d = Math.hypot(k.x - usta.x, k.y - usta.y);
        if (d < min) { min = d; najbliza = k; }
    });
    return najbliza;
}

// ====== Mjehurići (bonus) ======
function mjehur(x, y, velicina) {
    const m = document.createElement("span");
    m.className = "mjehur";
    const v = velicina || nasumicno(4, 12);
    m.style.width = m.style.height = v + "px";
    m.style.left = x + "px";
    m.style.top = y + "px";
    m.style.setProperty("--put", (-y - 20) + "px");
    m.style.animationDuration = (y / 70 + nasumicno(0.5, 2)) + "s";
    m.addEventListener("animationend", () => m.remove());
    sloj.appendChild(m);
}

// mjehurići sa dna i iz škrinje s blagom
setInterval(() => {
    if (document.hidden) return;
    mjehur(nasumicno(20, sirinaAkv() - 20), vrhPijeska() + 6);
}, 650);

setInterval(() => {
    if (document.hidden) return;
    sloj.querySelectorAll('.dek[data-kljuc="skrinja"]').forEach((s) => {
        for (let i = 0; i < 6; i++) {
            setTimeout(() => mjehur(s.offsetLeft + s.offsetWidth / 2 + nasumicno(-12, 12), s.offsetTop + 14, nasumicno(5, 11)), i * 120);
        }
    });
}, 4500);

// ====== Glavna petlja animacije ======
let prosloVrijeme = performance.now();

function animiraj(vrijeme) {
    const dt = Math.min(0.05, (vrijeme - prosloVrijeme) / 1000);
    prosloVrijeme = vrijeme;
    const W = sirinaAkv();
    const dnoHrane = vrhPijeska() + visinaAkv() * 0.03;

    // hrana tone prema dnu
    hrana.slice().forEach((k) => {
        if (k.y < dnoHrane) {
            k.y += k.brzina * dt;
            k.x += Math.sin(vrijeme / 400 + k.faza) * 0.25;
        } else {
            k.naDnu += dt;
            if (k.naDnu > 7) k.el.style.opacity = 0;
            if (k.naDnu > 8) ukloniHranu(k);
        }
        postaviHranu(k);
    });

    ribe.forEach((riba) => {
        if (riba.vuce) return;
        const brzina = riba.napuhana ? riba.brzina * 0.3 : riba.brzina;
        const meta = najblizaHrana(riba);

        if (meta) {
            // riba pliva prema hrani
            const usta = ustaRibe(riba);
            const dx = meta.x - usta.x, dy = meta.y - usta.y;
            const d = Math.hypot(dx, dy);
            if (d < 10) {
                ukloniHranu(meta);
                pojedeno++;
                azurirajStatistiku();
                riba.el.classList.remove("jede");
                void riba.el.offsetWidth;
                riba.el.classList.add("jede");
                riba.ciljY = zoneAktivne ? noviCiljY(riba) : riba.y;
            } else {
                const v = brzina * 2.2 + 25;
                riba.x += dx / d * v * dt;
                riba.y += dy / d * v * dt;
                if (Math.abs(dx) > 8) riba.smjer = dx > 0 ? -1 : 1;
                riba.vx = -riba.smjer * Math.abs(riba.vx);
            }
        } else {
            // obicno plivanje lijevo-desno
            if (riba.odmor > 0) {
                riba.odmor -= dt;
            } else {
                riba.x += riba.vx * dt;
                if (riba.kljuc === "aksolotl" && Math.random() < 0.004) riba.odmor = nasumicno(1.5, 4);
                if (Math.random() < 0.0015) riba.vx = -riba.vx;   // ponekad se okrene
            }
            if (riba.x < 4) { riba.x = 4; riba.vx = Math.abs(riba.vx); }
            if (riba.x > W - riba.w - 4) { riba.x = W - riba.w - 4; riba.vx = -Math.abs(riba.vx); }
            riba.smjer = riba.vx > 0 ? -1 : 1;

            // gore-dolje prema cilju (u zonama brze ako je riba izvan svoje zone)
            const [min, max] = opsegY(riba);
            const izvan = riba.y < min - 10 || riba.y > max + 10;
            const vy = izvan ? 75 : 20;
            const razlika = riba.ciljY - riba.y;
            riba.y += ogranici(razlika, -vy * dt, vy * dt);
            if (Math.abs(razlika) < 2) riba.ciljY = noviCiljY(riba);

            // ribe ponekad puste mjehurić
            if (Math.random() < 0.0025) {
                const u = ustaRibe(riba);
                mjehur(u.x, u.y, nasumicno(3, 6));
            }
        }
        postaviRibu(riba, vrijeme);
    });

    requestAnimationFrame(animiraj);
}

// ====== Sortiranje u zone (bonus) ======
zoneBtn.addEventListener("click", () => {
    zoneAktivne = !zoneAktivne;
    okvir.classList.toggle("zone-aktivne", zoneAktivne);
    zoneBtn.textContent = zoneAktivne ? "Slobodno plivanje" : "Sortiraj u zone";
    zoneBtn.classList.toggle("aktivno", zoneAktivne);
    ribe.forEach((riba) => { riba.ciljY = noviCiljY(riba); });
});

// ====== Izgled, boja vode, svjetlo ======
function postaviIzgled(novi) {
    izgled = novi;
    okvir.classList.remove("izgled-duboko", "izgled-greben", "izgled-staklo");
    okvir.classList.add("izgled-" + novi);
    document.querySelectorAll(".izgled").forEach((b) => b.classList.toggle("aktivno", b.dataset.izgled === novi));
    voda.style.background = "";
    bojaVode.value = IZGLEDI[novi].boja;
}

document.querySelectorAll(".izgled").forEach((dugme) => {
    dugme.addEventListener("click", () => postaviIzgled(dugme.dataset.izgled));
});

bojaVode.addEventListener("input", () => {
    const b = bojaVode.value;
    voda.style.background = "linear-gradient(180deg, " + nijansaBoje(b, 0.35) + " 0%, " + b + " 45%, " + nijansaBoje(b, -0.55) + " 100%)";
});

document.getElementById("vratiBoju").addEventListener("click", () => {
    voda.style.background = "";
    bojaVode.value = IZGLEDI[izgled].boja;
});

svjetloBtn.addEventListener("click", () => {
    const noc = okvir.classList.toggle("noc");
    svjetloBtn.textContent = noc ? "Upali svjetlo" : "Ugasi svjetlo";
    svjetloBtn.classList.toggle("aktivno", noc);
});

// ====== Isprazni akvarijum (pop-up kao na Kanban stranici) ======
const clearModal = document.getElementById("clearModal");

document.getElementById("isprazniBtn").addEventListener("click", () => {
    clearModal.style.display = "block";
});

document.getElementById("clearYes").addEventListener("click", () => {
    ribe.slice().forEach(ukloniRibu);
    hrana.slice().forEach(ukloniHranu);
    sloj.querySelectorAll(".dek").forEach((d) => d.remove());
    clearModal.style.display = "none";
    azurirajStatistiku();
});

document.getElementById("clearNo").addEventListener("click", () => {
    clearModal.style.display = "none";
});

window.addEventListener("click", (e) => {
    if (e.target === clearModal) clearModal.style.display = "none";
});

// ====== Statistika ispod akvarijuma ======
function azurirajStatistiku() {
    const brojDek = sloj.querySelectorAll(".dek").length;
    document.getElementById("statistika").textContent =
        "Ribe: " + ribe.length + "  ·  Biljke i dekoracije: " + brojDek + "  ·  Pojedeno hrane: " + pojedeno;
}

// ====== Snimi kao PNG / PDF / Pošalji mailom ======
function tekstZaMail() {
    const broj = {};
    ribe.forEach((r) => { broj[r.kljuc] = (broj[r.kljuc] || 0) + 1; });
    let tekst = "Izgled akvarijuma: " + IZGLEDI[izgled].naziv + "\n\n";
    tekst += "Ribe (" + ribe.length + "):\n";
    Object.keys(broj).forEach((k) => {
        tekst += "- " + VRSTE_RIBA[k].naziv + " x" + broj[k] + " (zona: " + ZONE_RIBA[VRSTE_RIBA[k].zona].toLowerCase() + ")\n";
    });
    const dek = [...sloj.querySelectorAll(".dek")].map((d) => DEKORACIJE[d.dataset.kljuc].naziv);
    tekst += "\nBiljke i dekoracije: " + (dek.length ? dek.join(", ") : "nema") + "\n";
    tekst += "Ribe su pojele " + pojedeno + " komadića hrane.";
    return tekst;
}

postaviIzvoz({
    izvor: akv,
    naslov: "Akvarijum",
    imeFajla: "moj_akvarijum",
    tekstPoruke: tekstZaMail
});

// ====== Početni akvarijum ======
function pocetniAkvarijum() {
    const W = sirinaAkv();
    const dno = vrhPijeska() + visinaAkv() * 0.04;
    const dekoracije = [
        ["kelp", 0.05], ["koral", 0.16], ["trava", 0.28], ["skrinja", 0.40],
        ["kamencici", 0.53], ["dvorac", 0.67], ["skoljka", 0.80], ["trava", 0.91]
    ];
    dekoracije.forEach(([kljuc, dio]) => {
        dodajDekoraciju(kljuc);
        const div = sloj.lastElementChild;
        const img = div.querySelector("img");
        div.style.left = (W * dio - img.width / 2) + "px";
        div.style.top = (dno - img.height) + "px";
    });
    ["losos", "kirurg", "klaun", "bakalar", "napuhaca", "klaun", "aksolotl", "lignja"].forEach((k) => dodajRibu(k));
}

napraviPalete();
postaviIzgled("duboko");
// sačekaj da se učitaju slike dekoracija (da znamo njihovu veličinu)
window.addEventListener("load", () => {
    pocetniAkvarijum();
    requestAnimationFrame(animiraj);
});

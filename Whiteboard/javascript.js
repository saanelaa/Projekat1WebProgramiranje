// ====== Prikupi sve DOM elemente ======
const canvas = document.getElementById("board");          // sloj s crtežom
const ctx = canvas.getContext("2d");
const pozadina = document.getElementById("pozadina");     // sloj s pozadinom (kockice, linije...)
const pctx = pozadina.getContext("2d");
const pregled = document.getElementById("pregled");       // privremeni sloj (oblici i marker dok se crtaju)
const prctx = pregled.getContext("2d");

const colorPicker = document.getElementById("colorPicker");
const brushSize = document.getElementById("brushSize");
const brushValue = document.getElementById("brushValue");
const ispuna = document.getElementById("ispuna");
const clearBtn = document.getElementById("clearBtn");
const undoBtn = document.getElementById("undoBtn");
const redoBtn = document.getElementById("redoBtn");
const pozadinaIzbor = document.getElementById("pozadinaIzbor");
const tekstUnos = document.getElementById("tekstUnos");

// ====== Pocetne postavke ======
let drawing = false;
let currentColor = colorPicker.value;
let alat = "olovka";
let pocetak = null;       // tacka gdje je pocelo crtanje oblika
let zadnja = null;        // zadnja pozicija misa
let tackeMarkera = [];
let tekstPozicija = null;

const historija = [];     // za "Poništi"
const buducnost = [];     // za "Vrati"
const OBLICI = ["linija", "strelica", "pravougaonik", "krug"];

// ====== Pozadina ploče ======
function nacrtajPozadinu() {
    const w = pozadina.width, h = pozadina.height;
    pctx.fillStyle = "#ffffff";
    pctx.fillRect(0, 0, w, h);
    pctx.strokeStyle = "#E3DAF2";
    pctx.fillStyle = "#CFC2EA";
    pctx.lineWidth = 1;

    if (pozadinaIzbor.value === "kockice") {
        for (let x = 25; x < w; x += 25) linija(pctx, x, 0, x, h);
        for (let y = 25; y < h; y += 25) linija(pctx, 0, y, w, y);
    } else if (pozadinaIzbor.value === "linije") {
        for (let y = 60; y < h; y += 32) linija(pctx, 0, y, w, y);
        pctx.strokeStyle = "#F2B8C9";
        linija(pctx, 70, 0, 70, h);
    } else if (pozadinaIzbor.value === "tackice") {
        for (let x = 20; x < w; x += 25) {
            for (let y = 20; y < h; y += 25) {
                pctx.beginPath();
                pctx.arc(x, y, 1.6, 0, Math.PI * 2);
                pctx.fill();
            }
        }
    }
}

function linija(c, x1, y1, x2, y2) {
    c.beginPath();
    c.moveTo(x1 + 0.5, y1 + 0.5);
    c.lineTo(x2 + 0.5, y2 + 0.5);
    c.stroke();
}

// ====== Pozicija misa na ploči ======
function pozicija(e) {
    const rect = canvas.getBoundingClientRect();

    // Prilagodite polozaj misa velicini ploce
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
    };
}

// ====== Poništi / Vrati ======
function sacuvajStanje() {
    historija.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (historija.length > 40) historija.shift();
    buducnost.length = 0;
    azurirajDugmad();
}

function ponisti() {
    if (historija.length === 0) return;
    buducnost.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    ctx.putImageData(historija.pop(), 0, 0);
    azurirajDugmad();
}

function vrati() {
    if (buducnost.length === 0) return;
    historija.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    ctx.putImageData(buducnost.pop(), 0, 0);
    azurirajDugmad();
}

function azurirajDugmad() {
    undoBtn.disabled = historija.length === 0;
    redoBtn.disabled = buducnost.length === 0;
    undoBtn.style.opacity = undoBtn.disabled ? 0.5 : 1;
    redoBtn.style.opacity = redoBtn.disabled ? 0.5 : 1;
}

// ====== Funkcije crtanja ======
function startDraw(e) {
    const p = pozicija(e);

    if (alat === "tekst") {
        otvoriTekst(p);
        return;
    }
    if (alat === "kanta") {
        sacuvajStanje();
        popuni(Math.floor(p.x), Math.floor(p.y));
        return;
    }

    sacuvajStanje();
    drawing = true;
    pocetak = p;
    zadnja = p;
    tackeMarkera = [p];
    canvas.setPointerCapture(e.pointerId);

    if (alat === "olovka" || alat === "gumica") {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        draw(e);
    }
}

function draw(e) {
    if (!drawing) return;
    const p = pozicija(e);
    zadnja = p;

    if (alat === "olovka" || alat === "gumica") {
        // gumica stvarno briše piksele (ne crta bijelom bojom)
        ctx.globalCompositeOperation = alat === "gumica" ? "destination-out" : "source-over";
        ctx.lineWidth = alat === "gumica" ? brushSize.value * 3 : brushSize.value;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = currentColor;

        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
    } else if (alat === "marker") {
        // marker se crta na privremeni sloj da prozirnost bude ujednačena
        tackeMarkera.push(p);
        prctx.clearRect(0, 0, pregled.width, pregled.height);
        nacrtajMarker(prctx);
    } else if (OBLICI.includes(alat)) {
        prctx.clearRect(0, 0, pregled.width, pregled.height);
        nacrtajOblik(prctx, pocetak, p);
    }
}

function endDraw() {
    if (!drawing) return;
    drawing = false;

    if (alat === "marker") {
        ctx.drawImage(pregled, 0, 0);
    } else if (OBLICI.includes(alat)) {
        nacrtajOblik(ctx, pocetak, zadnja);
    }
    prctx.clearRect(0, 0, pregled.width, pregled.height);
    ctx.globalCompositeOperation = "source-over";
    ctx.beginPath();
}

function nacrtajMarker(c) {
    c.save();
    c.globalAlpha = 0.35;
    c.strokeStyle = currentColor;
    c.lineWidth = brushSize.value * 4;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(tackeMarkera[0].x, tackeMarkera[0].y);
    tackeMarkera.forEach((t) => c.lineTo(t.x, t.y));
    c.stroke();
    c.restore();
}

function nacrtajOblik(c, a, b) {
    c.save();
    c.strokeStyle = currentColor;
    c.fillStyle = currentColor;
    c.lineWidth = brushSize.value;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();

    if (alat === "linija" || alat === "strelica") {
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.stroke();
        if (alat === "strelica") {
            const ugao = Math.atan2(b.y - a.y, b.x - a.x);
            const d = 12 + brushSize.value * 2.5;
            c.beginPath();
            c.moveTo(b.x, b.y);
            c.lineTo(b.x - d * Math.cos(ugao - 0.45), b.y - d * Math.sin(ugao - 0.45));
            c.lineTo(b.x - d * Math.cos(ugao + 0.45), b.y - d * Math.sin(ugao + 0.45));
            c.closePath();
            c.fill();
        }
    } else {
        if (alat === "pravougaonik") {
            c.rect(a.x, a.y, b.x - a.x, b.y - a.y);
        } else {
            c.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2, 0, 0, Math.PI * 2);
        }
        if (ispuna.checked) {
            c.globalAlpha = 0.25;
            c.fill();
            c.globalAlpha = 1;
        }
        c.stroke();
    }
    c.restore();
}

// ====== Tekst ======
function velicinaFonta() {
    return 16 + brushSize.value * 2;
}

function otvoriTekst(p) {
    zatvoriTekst(true);
    const rect = canvas.getBoundingClientRect();
    const odnos = rect.width / canvas.width;
    tekstPozicija = p;
    tekstUnos.style.left = p.x * odnos + "px";
    tekstUnos.style.top = p.y * odnos + "px";
    tekstUnos.style.fontSize = velicinaFonta() * odnos + "px";
    tekstUnos.style.color = currentColor;
    tekstUnos.value = "";
    tekstUnos.style.display = "block";
    setTimeout(() => tekstUnos.focus(), 0);
}

function zatvoriTekst(upisi) {
    if (tekstUnos.style.display !== "block") return;
    const tekst = tekstUnos.value.trim();
    tekstUnos.style.display = "none";
    if (upisi && tekst !== "" && tekstPozicija) {
        sacuvajStanje();
        ctx.fillStyle = currentColor;
        ctx.font = velicinaFonta() + "px NeoSans, Arial, sans-serif";
        ctx.textBaseline = "top";
        ctx.fillText(tekst, tekstPozicija.x + 4, tekstPozicija.y + 3);
    }
    tekstPozicija = null;
}

tekstUnos.addEventListener("keydown", (e) => {
    if (e.key === "Enter") zatvoriTekst(true);
    if (e.key === "Escape") zatvoriTekst(false);
});
// klik van polja upisuje tekst (mala pauza jer klik na ploču odmah otvara novo polje)
tekstUnos.addEventListener("blur", () => {
    setTimeout(() => {
        if (document.activeElement !== tekstUnos) zatvoriTekst(true);
    }, 150);
});

// ====== Kanta boje (popunjavanje zatvorenog područja) ======
function hexURgb(hex) {
    return [parseInt(hex.substr(1, 2), 16), parseInt(hex.substr(3, 2), 16), parseInt(hex.substr(5, 2), 16)];
}

function popuni(x0, y0) {
    const w = canvas.width, h = canvas.height;
    if (x0 < 0 || y0 < 0 || x0 >= w || y0 >= h) return;

    const slika = ctx.getImageData(0, 0, w, h);
    const d = slika.data;
    const start = (y0 * w + x0) * 4;
    const cilj = [d[start], d[start + 1], d[start + 2], d[start + 3]];
    const nova = hexURgb(currentColor);
    const posjeceno = new Uint8Array(w * h);

    // da li je piksel slican boji koju popunjavamo
    function isti(i) {
        const p = i * 4;
        return Math.abs(d[p] - cilj[0]) + Math.abs(d[p + 1] - cilj[1]) +
               Math.abs(d[p + 2] - cilj[2]) + Math.abs(d[p + 3] - cilj[3]) <= 100;
    }

    const stog = [[x0, y0]];
    while (stog.length > 0) {
        let [x, y] = stog.pop();
        while (x >= 0 && !posjeceno[y * w + x] && isti(y * w + x)) x--;
        x++;
        let gore = false, dolje = false;
        while (x < w && !posjeceno[y * w + x] && isti(y * w + x)) {
            const i = y * w + x;
            posjeceno[i] = 1;
            d[i * 4] = nova[0]; d[i * 4 + 1] = nova[1]; d[i * 4 + 2] = nova[2]; d[i * 4 + 3] = 255;

            if (y > 0) {
                const g = i - w;
                if (!posjeceno[g] && isti(g)) {
                    if (!gore) { stog.push([x, y - 1]); gore = true; }
                } else gore = false;
            }
            if (y < h - 1) {
                const g = i + w;
                if (!posjeceno[g] && isti(g)) {
                    if (!dolje) { stog.push([x, y + 1]); dolje = true; }
                } else dolje = false;
            }
            x++;
        }
    }
    ctx.putImageData(slika, 0, 0);
}

// ====== Pointer Events (mis, olovka i dodir) ======
canvas.addEventListener("pointerdown", startDraw);
canvas.addEventListener("pointermove", draw);
canvas.addEventListener("pointerup", endDraw);
canvas.addEventListener("pointercancel", endDraw);

// ====== Toolbar Logic ======
document.querySelectorAll(".alat").forEach((dugme) => {
    dugme.addEventListener("click", () => {
        zatvoriTekst(true);
        document.querySelectorAll(".alat").forEach((d) => d.classList.remove("aktivan"));
        dugme.classList.add("aktivan");
        alat = dugme.dataset.alat;

        canvas.className = "";
        if (OBLICI.includes(alat)) canvas.classList.add("oblik");
        if (alat === "gumica" || alat === "tekst" || alat === "kanta") canvas.classList.add(alat);
    });
});

document.querySelectorAll(".boja").forEach((dugme) => {
    dugme.addEventListener("click", () => {
        postaviBoju(dugme.dataset.boja);
        document.querySelectorAll(".boja").forEach((d) => d.classList.remove("aktivna"));
        dugme.classList.add("aktivna");
    });
});

function postaviBoju(boja) {
    currentColor = boja;
    colorPicker.value = boja;
    tekstUnos.style.color = boja;
    if (alat === "gumica") document.querySelector('[data-alat="olovka"]').click();
}

colorPicker.addEventListener("input", () => {
    postaviBoju(colorPicker.value);
    document.querySelectorAll(".boja").forEach((d) => d.classList.remove("aktivna"));
});

brushSize.addEventListener("input", () => {
    brushValue.textContent = brushSize.value;
});

pozadinaIzbor.addEventListener("change", nacrtajPozadinu);
undoBtn.addEventListener("click", ponisti);
redoBtn.addEventListener("click", vrati);

clearBtn.addEventListener("click", () => {
    sacuvajStanje();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    obavijest("Ploča je očišćena. Poništi vraća crtež.");
});

document.addEventListener("keydown", (e) => {
    if (document.activeElement === tekstUnos) return;
    if (e.ctrlKey && e.key.toLowerCase() === "z") { e.preventDefault(); ponisti(); }
    if (e.ctrlKey && e.key.toLowerCase() === "y") { e.preventDefault(); vrati(); }
});

// ====== Snimi kao PNG / PDF / Pošalji mailom ======
// pozadina + crtež spojeni u jednu sliku
function slikaPloce() {
    const c = document.createElement("canvas");
    c.width = canvas.width;
    c.height = canvas.height;
    const k = c.getContext("2d");
    k.drawImage(pozadina, 0, 0);
    k.drawImage(canvas, 0, 0);
    return c;
}

postaviIzvoz({
    izvor: slikaPloce,
    naslov: "Whiteboard",
    imeFajla: "moj_crtez",
    tekstPoruke: () => "Crtež je napravljen na interaktivnom Whiteboardu (pozadina: " +
        pozadinaIzbor.options[pozadinaIzbor.selectedIndex].text.toLowerCase() + ")."
});

nacrtajPozadinu();
azurirajDugmad();

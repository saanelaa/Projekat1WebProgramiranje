// Dodaj zadatak
const modal = document.getElementById("taskModal");
const taskInput = document.getElementById("taskInput");
const predmetInput = document.getElementById("predmetInput");
const prioritetInput = document.getElementById("prioritetInput");
const rokInput = document.getElementById("rokInput");
const modalNaslov = document.getElementById("modalNaslov");
const modalAdd = document.getElementById("modalAdd");
const taskGreska = document.getElementById("taskGreska");
const pretraga = document.getElementById("pretraga");
const ploca = document.getElementById("ploca");

const NAZIVI_KOLONA = { todo: "Za uraditi", progress: "U toku", review: "Na provjeri", done: "Završeno" };
let uredjujeSe = null;   // zadatak koji se trenutno uređuje (null = novi zadatak)

document.getElementById("addTaskBtn").addEventListener("click", () => otvoriModal(null));

function otvoriModal(task) {
    uredjujeSe = task;
    modalNaslov.textContent = task ? "Uredi zadatak" : "Dodaj zadatak";
    modalAdd.textContent = task ? "Sačuvaj" : "Dodaj";
    taskInput.value = task ? task.dataset.naziv : "";
    predmetInput.value = task ? task.dataset.predmet : "";
    prioritetInput.value = task ? task.dataset.prioritet : "srednji";
    rokInput.value = task ? task.dataset.rok : "";
    taskGreska.textContent = "";
    modal.style.display = "block";
    taskInput.focus();
}

// Handle modal buttons
modalAdd.addEventListener("click", () => {
    let text = taskInput.value.trim();
    if (text === "") {
        taskGreska.textContent = "Upiši naziv zadatka.";
        taskInput.focus();
        return;
    }

    const podaci = {
        naziv: text,
        predmet: predmetInput.value.trim(),
        prioritet: prioritetInput.value,
        rok: rokInput.value
    };

    if (uredjujeSe) {
        popuniZadatak(uredjujeSe, podaci);
    } else {
        const task = createTask(podaci);
        document.querySelector('[data-status="todo"] .taskList').appendChild(task);
    }

    modal.style.display = "none";
    osvjezi();
});

taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") modalAdd.click();
});

document.getElementById("modalCancel").addEventListener("click", () => {
    modal.style.display = "none";
});


// Kreiraj novi zadatak
function createTask(podaci) {
    const task = document.createElement("div");
    task.draggable = true;
    popuniZadatak(task, podaci);

    task.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", podaci.naziv);   // potrebno za Firefox
        task.classList.add("dragging");
    });

    task.addEventListener("dragend", () => {
        task.classList.remove("dragging");
        document.querySelectorAll(".column").forEach((k) => k.classList.remove("iznad"));
        osvjezi();
    });

    // dupli klik = uredi zadatak
    task.addEventListener("dblclick", () => otvoriModal(task));

    return task;
}

// Upiši podatke u zadatak (koristi se i za novi i za uređeni zadatak)
function popuniZadatak(task, p) {
    task.dataset.naziv = p.naziv;
    task.dataset.predmet = p.predmet || "";
    task.dataset.prioritet = p.prioritet || "srednji";
    task.dataset.rok = p.rok || "";
    task.className = "task " + task.dataset.prioritet;
    task.innerHTML = "";

    const naziv = document.createElement("div");
    naziv.className = "naziv";
    naziv.textContent = p.naziv;
    task.appendChild(naziv);

    const detalji = document.createElement("div");
    detalji.className = "detalji";
    const predmet = document.createElement("span");
    if (p.predmet) {
        predmet.className = "predmet";
        predmet.textContent = p.predmet;
    }
    detalji.appendChild(predmet);
    if (p.rok) {
        const rok = document.createElement("span");
        rok.className = "rok";
        rok.textContent = "Rok: " + formatDatuma(p.rok);
        detalji.appendChild(rok);
    }
    task.appendChild(detalji);

    const obrisi = document.createElement("button");
    obrisi.className = "obrisi";
    obrisi.title = "Obriši zadatak";
    obrisi.textContent = "×";
    obrisi.addEventListener("click", (e) => {
        e.stopPropagation();
        task.remove();
        osvjezi();
    });
    task.appendChild(obrisi);
}

function formatDatuma(iso) {
    const [g, m, d] = iso.split("-");
    return Number(d) + "." + Number(m) + "." + g + ".";
}

// Handle Drag & Drop
function elementIspod(lista, y) {
    // zadatak ispred kojeg treba ubaciti prevučeni zadatak
    const zadaci = [...lista.querySelectorAll(".task:not(.dragging)")];
    return zadaci.find((z) => {
        const r = z.getBoundingClientRect();
        return y < r.top + r.height / 2;
    });
}

document.querySelectorAll(".column").forEach(kolona => {
    const list = kolona.querySelector(".taskList");

    kolona.addEventListener("dragover", e => {
        e.preventDefault();
        const dragging = document.querySelector(".dragging");
        if (!dragging) return;
        document.querySelectorAll(".column").forEach((k) => k.classList.toggle("iznad", k === kolona));
        const ispod = elementIspod(list, e.clientY);
        if (ispod) list.insertBefore(dragging, ispod);
        else list.appendChild(dragging);
    });

    kolona.addEventListener("drop", e => e.preventDefault());
});

// Pretraga
pretraga.addEventListener("input", () => {
    const upit = pretraga.value.trim().toLowerCase();
    document.querySelectorAll(".task").forEach((task) => {
        const tekst = (task.dataset.naziv + " " + task.dataset.predmet).toLowerCase();
        task.classList.toggle("sakriven", upit !== "" && !tekst.includes(upit));
    });
});

// Brojači, prazne kolone, rokovi koji kasne i automatsko čuvanje
function osvjezi() {
    const danas = new Date().toISOString().slice(0, 10);
    let ukupno = 0, zavrseno = 0;

    document.querySelectorAll(".column").forEach((kolona) => {
        const list = kolona.querySelector(".taskList");
        const zadaci = list.querySelectorAll(".task");
        kolona.querySelector(".brojac").textContent = zadaci.length;
        ukupno += zadaci.length;
        if (kolona.dataset.status === "done") zavrseno = zadaci.length;

        zadaci.forEach((task) => {
            const rok = task.querySelector(".rok");
            if (rok) rok.classList.toggle("kasni", kolona.dataset.status !== "done" && task.dataset.rok < danas);
        });

        let prazno = list.querySelector(".prazna-kolona");
        if (zadaci.length === 0 && !prazno) {
            prazno = document.createElement("div");
            prazno.className = "prazna-kolona";
            prazno.textContent = "Prevuci zadatak ovdje";
            list.appendChild(prazno);
        } else if (zadaci.length > 0 && prazno) {
            prazno.remove();
        }
    });

    const posto = ukupno ? Math.round(zavrseno / ukupno * 100) : 0;
    document.getElementById("statistika").textContent =
        "Ukupno zadataka: " + ukupno + "  ·  završeno: " + zavrseno + " (" + posto + "%)";

    sacuvaj();
}

function podaciPloce() {
    const zadaci = [];
    document.querySelectorAll(".column").forEach((kolona) => {
        kolona.querySelectorAll(".task").forEach((task) => {
            zadaci.push({
                status: kolona.dataset.status,
                naziv: task.dataset.naziv,
                predmet: task.dataset.predmet,
                prioritet: task.dataset.prioritet,
                rok: task.dataset.rok
            });
        });
    });
    return zadaci;
}

function sacuvaj() {
    localStorage.setItem("kanbanZadaci", JSON.stringify(podaciPloce()));
}

function ucitaj() {
    let zadaci = null;
    try {
        zadaci = JSON.parse(localStorage.getItem("kanbanZadaci"));
    } catch (greska) {
        zadaci = null;
    }
    if (!Array.isArray(zadaci)) zadaci = pocetniZadaci();

    zadaci.forEach((z) => {
        const list = document.querySelector('[data-status="' + z.status + '"] .taskList');
        if (list) list.appendChild(createTask(z));
    });
    osvjezi();
}

// primjer zadataka kad se ploča otvori prvi put
function pocetniZadaci() {
    return [
        { status: "todo", naziv: "PDF izvještaj za projekat", predmet: "Web programiranje", prioritet: "visok", rok: "2026-12-16" },
        { status: "todo", naziv: "Pročitati poglavlje o normalizaciji", predmet: "Baze podataka", prioritet: "srednji", rok: "2026-12-20" },
        { status: "todo", naziv: "Kupiti sveske", predmet: "Ostalo", prioritet: "nizak", rok: "" },
        { status: "progress", naziv: "README fajl", predmet: "Web programiranje", prioritet: "visok", rok: "2026-12-15" },
        { status: "progress", naziv: "Prezentacija", predmet: "Engleski jezik", prioritet: "srednji", rok: "2026-12-18" },
        { status: "review", naziv: "Akvarijum stranica", predmet: "Web programiranje", prioritet: "visok", rok: "2026-12-16" },
        { status: "done", naziv: "Whiteboard", predmet: "Web programiranje", prioritet: "nizak", rok: "" },
        { status: "done", naziv: "Kviz", predmet: "Web programiranje", prioritet: "nizak", rok: "" }
    ];
}

// Ocisti plocu
const clearModal = document.getElementById("clearModal");

document.getElementById("clearBoardBtn").addEventListener("click", () => {
    clearModal.style.display = "block";
});

// "DA - Ocisti plocu" button
document.getElementById("clearYes").addEventListener("click", () => {
    document.querySelectorAll(".taskList").forEach(list => list.innerHTML = "");
    clearModal.style.display = "none";
    osvjezi();
});

// "NE - Cancel" button
document.getElementById("clearNo").addEventListener("click", () => {
    clearModal.style.display = "none";
});

// Zatvori van modala
window.addEventListener("click", e => {
    if (e.target === clearModal) {
        clearModal.style.display = "none";
    }
    if (e.target === modal) {
        modal.style.display = "none";
    }
});

// Snimi plocu kao PNG / PDF / Pošalji mailom
document.getElementById("saveBoardBtn").addEventListener("click", () => {
    snimiKaoPNG(ploca, "kanban_board");
});

function tekstZaMail() {
    const zadaci = podaciPloce();
    let tekst = "";
    Object.keys(NAZIVI_KOLONA).forEach((status) => {
        const uKoloni = zadaci.filter((z) => z.status === status);
        tekst += NAZIVI_KOLONA[status] + " (" + uKoloni.length + "):\n";
        uKoloni.forEach((z) => {
            tekst += "- " + z.naziv;
            if (z.predmet) tekst += " [" + z.predmet + "]";
            if (z.rok) tekst += ", rok " + formatDatuma(z.rok);
            tekst += "\n";
        });
        tekst += "\n";
    });
    return tekst.trim();
}

postaviIzvoz({
    izvor: ploca,
    naslov: "Kanban ploča",
    imeFajla: "kanban_board",
    tekstPoruke: tekstZaMail
});

ucitaj();

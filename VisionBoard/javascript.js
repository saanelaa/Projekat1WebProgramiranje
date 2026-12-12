// ======= Vision Board Logic =======

// Odaberi glavni element
const board = document.getElementById("board");
const addNoteBtn = document.getElementById("addNoteBtn");
const addImageBtn = document.getElementById("addImageBtn");
const uploadBtn = document.getElementById("uploadBtn");
const uploadInput = document.getElementById("uploadInput");
const addQuoteBtn = document.getElementById("addQuoteBtn");
const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");

// Boje za ljepljive bilješke
const colors = ["color1", "color2", "color3", "color4", "color5", "color6"];
let odabranaBoja = "color1";

// Uglovi za "Okreni"
const uglovi = [-6, -3, 0, 3, 6];

// Primjeri slika (iz slikeUzorci.js) i citata
const sampleImages = UZORCI_SLIKA;
let sljedecaSlika = 0;

const sampleQuotes = [
  ["Svaka dovoljno napredna tehnologija jednaka je magiji.", "Arthur C. Clarke"],
  ["Tehnologija je riječ koja opisuje nešto što još ne funkcionira.", "Douglas Adams"],
  ["Ne osnivate zajednice. Zajednice već postoje. Pitanje koje treba postaviti je kako im možete pomoći da budu bolje.", "Mark Zuckerberg"],
  ["Svaki stručnjak je nekad bio početnik.", "Helen Hayes"],
  ["Uspjeh je zbir malih napora, ponavljanih iz dana u dan.", "Robert Collier"]
];

let najviseZ = 10;   // za donošenje elementa naprijed

// svi elementi koji mogu biti na ploči
const ELEMENTI = ".note, .quote, .pinned-img, .emoji-naljepnica";

// ======= Emoji (izbornik po kategorijama) =======
const EMOJI_KATEGORIJE = {
  "Lica": ["😀", "😃", "😄", "😁", "😆", "😊", "😇", "🙂", "😉", "😍", "🥰", "😘", "😎", "🤩", "🥳", "🤓", "🤔", "😅", "😂", "😴", "😌", "🙃", "😋", "🤗"],
  "Srca i simboli": ["❤️", "🧡", "💛", "💚", "💙", "💜", "🤍", "🖤", "💖", "💕", "💯", "✨", "⭐", "🌟", "💫", "🔥", "✅", "🎉", "🎊", "🏆", "🥇", "🎁", "🍀", "🌈"],
  "Studij i posao": ["📚", "📖", "✏️", "📝", "🎓", "💻", "🖥️", "📅", "⏰", "💡", "🧠", "📊", "📈", "📌", "📎", "🎯", "🧪", "🔬", "🎨", "🎵", "💼", "💰", "🗂️", "🖊️"],
  "Putovanja": ["✈️", "🌍", "🗺️", "🏖️", "🏝️", "🏔️", "🗼", "🏛️", "🗽", "🎡", "🚗", "🚆", "⛵", "🚀", "🎒", "🧳", "📷", "🌅", "🌆", "🏕️", "🏠", "🌃", "🚲", "⛺"],
  "Priroda": ["🌸", "🌺", "🌻", "🌷", "🌹", "🌼", "🌿", "🌳", "🌵", "🍁", "☀️", "🌙", "☁️", "❄️", "🌊", "🦋", "🐝", "🐶", "🐱", "🐰", "🐼", "🐬", "🐢", "🦄"],
  "Hrana i sport": ["☕", "🍵", "🍕", "🍔", "🍩", "🍰", "🧁", "🍫", "🍓", "🍉", "🍎", "🥗", "⚽", "🏀", "🎾", "🏐", "🏊", "🚴", "🧘", "💪", "🎮", "🎸", "🎬", "🎤"]
};
const VELICINE_EMOJI = [44, 64, 96, 128];
let velicinaEmoji = 64;

// ======= Usluzni program za stvaranje stavki koje se mogu povlaciti i brisati =======
function makeDraggable(el) {
  let offsetX, offsetY, startX, startY, pomjeren;

  // Kontrole: Okreni / Boja / Obriši
  const kontrole = document.createElement("div");
  kontrole.className = "kontrole";
  kontrole.setAttribute("data-html2canvas-ignore", "true");

  const okreniBtn = document.createElement("button");
  okreniBtn.textContent = "Okreni";
  okreniBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const sada = uglovi.indexOf(Number(el.dataset.rot || 0));
    postaviUgao(el, uglovi[(sada + 1) % uglovi.length]);
  });
  kontrole.appendChild(okreniBtn);

  if (el.classList.contains("note")) {
    const bojaBtn = document.createElement("button");
    bojaBtn.textContent = "Boja";
    bojaBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const sada = colors.findIndex((c) => el.classList.contains(c));
      el.classList.remove(colors[sada]);
      el.classList.add(colors[(sada + 1) % colors.length]);
    });
    kontrole.appendChild(bojaBtn);
  }

  if (el.classList.contains("emoji-naljepnica")) {
    const velicinaBtn = document.createElement("button");
    velicinaBtn.textContent = "Veličina";
    velicinaBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const sada = VELICINE_EMOJI.indexOf(Number(el.dataset.velicina));
      postaviVelicinuEmoji(el, VELICINE_EMOJI[(sada + 1) % VELICINE_EMOJI.length]);
    });
    kontrole.appendChild(velicinaBtn);
  }

  // Kreiranje delete (X) button
  const delBtn = document.createElement("button");
  delBtn.textContent = "Obriši";
  delBtn.className = "delete-btn";
  kontrole.appendChild(delBtn);
  el.appendChild(kontrole);

  // Brisanje elementa na click
  delBtn.addEventListener("click", (e) => {
    e.stopPropagation(); // prevent starting drag
    el.remove();
    provjeriPraznu();
  });

  // logika povlacenja
  el.addEventListener("mousedown", dragStart);

  function dragStart(e) {
    if (kontrole.contains(e.target)) return; // preskoci povlacenja ako se klikne na kontrole
    el.style.zIndex = ++najviseZ;           // element dolazi naprijed
    offsetX = e.clientX - el.offsetLeft;
    offsetY = e.clientY - el.offsetTop;
    startX = e.clientX;
    startY = e.clientY;
    pomjeren = false;
    document.addEventListener("mousemove", drag);
    document.addEventListener("mouseup", dragEnd);
  }

  function drag(e) {
    // mali pomak = klik (npr. za pisanje teksta), veći pomak = povlačenje
    if (!pomjeren && Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) < 4) return;
    if (!pomjeren) {
      pomjeren = true;
      if (document.activeElement && el.contains(document.activeElement)) document.activeElement.blur();
    }
    e.preventDefault();
    // element ostaje unutar ploče
    const maxX = board.clientWidth - el.offsetWidth;
    const maxY = board.clientHeight - el.offsetHeight;
    el.style.left = Math.max(0, Math.min(maxX, e.clientX - offsetX)) + "px";
    el.style.top = Math.max(0, Math.min(maxY, e.clientY - offsetY)) + "px";
  }

  function dragEnd() {
    document.removeEventListener("mousemove", drag);
    document.removeEventListener("mouseup", dragEnd);
  }
}

function postaviUgao(el, ugao) {
  el.dataset.rot = ugao;
  el.style.transform = "rotate(" + ugao + "deg)";
}

function nasumicno(min, max) {
  return Math.round(min + Math.random() * (max - min));
}

function slucajnaPozicija(el, sirina, visina) {
  el.style.left = nasumicno(20, Math.max(20, board.clientWidth - sirina - 20)) + "px";
  el.style.top = nasumicno(30, Math.max(30, board.clientHeight - visina - 30)) + "px";
}

// ======= Pravljenje elemenata =======
function napraviBiljesku(podaci) {
  const note = document.createElement("div");
  note.className = "note " + (podaci.boja || odabranaBoja);
  note.innerHTML = '<div class="traka-papir"></div><div class="sadrzaj" contenteditable="true"></div>';
  note.querySelector(".sadrzaj").textContent = podaci.tekst || "Napiši nešto...";
  return note;
}

function napraviPolaroid(podaci) {
  const div = document.createElement("div");
  div.className = "pinned-img";
  div.innerHTML = '<div class="pin"></div><img alt="Slika"><div class="natpis" contenteditable="true"></div>';
  div.querySelector("img").src = podaci.src;
  div.querySelector(".natpis").textContent = podaci.natpis || "Upiši natpis";
  return div;
}

function napraviCitat(podaci) {
  const q = document.createElement("div");
  q.className = "quote";
  q.innerHTML = '<div class="sadrzaj" contenteditable="true"></div><div class="autor" contenteditable="true"></div>';
  q.querySelector(".sadrzaj").textContent = "„" + podaci.tekst + "“";
  q.querySelector(".autor").textContent = "– " + podaci.autor;
  return q;
}

function napraviEmoji(podaci) {
  const e = document.createElement("div");
  e.className = "emoji-naljepnica";
  e.innerHTML = '<span class="znak"></span>';
  e.querySelector(".znak").textContent = podaci.znak;
  postaviVelicinuEmoji(e, podaci.velicina || velicinaEmoji);
  return e;
}

function postaviVelicinuEmoji(el, velicina) {
  el.dataset.velicina = velicina;
  el.querySelector(".znak").style.fontSize = velicina + "px";
}

// postavi poziciju, ugao i povlačenje pa dodaj na ploču
function dodajNaPlocu(el, podaci, sirina, visina) {
  if (podaci.x !== undefined) {
    el.style.left = podaci.x + "px";
    el.style.top = podaci.y + "px";
  } else {
    slucajnaPozicija(el, sirina, visina);
  }
  postaviUgao(el, podaci.rot !== undefined ? podaci.rot : uglovi[nasumicno(0, uglovi.length - 1)]);
  el.style.zIndex = podaci.z || ++najviseZ;
  najviseZ = Math.max(najviseZ, Number(el.style.zIndex));
  makeDraggable(el);
  board.appendChild(el);
  provjeriPraznu();
  return el;
}

// ======= Dodaj Post It =======
addNoteBtn.addEventListener("click", () => {
  const note = dodajNaPlocu(napraviBiljesku({}), {}, 170, 150);
  const sadrzaj = note.querySelector(".sadrzaj");
  sadrzaj.focus();
  document.execCommand("selectAll", false, null);
});

document.querySelectorAll(".boja-b").forEach((dugme) => {
  dugme.addEventListener("click", () => {
    odabranaBoja = dugme.dataset.boja;
    document.querySelectorAll(".boja-b").forEach((d) => d.classList.remove("aktivna"));
    dugme.classList.add("aktivna");
  });
});

// ======= Dodaj sliku =======
addImageBtn.addEventListener("click", () => {
  const src = sampleImages[sljedecaSlika % sampleImages.length];
  sljedecaSlika++;
  dodajNaPlocu(napraviPolaroid({ src: src }), {}, 190, 210);
});

// ======= Moja slika (s računara) =======
uploadBtn.addEventListener("click", () => uploadInput.click());

uploadInput.addEventListener("change", () => {
  const fajl = uploadInput.files[0];
  if (!fajl) return;
  const citac = new FileReader();
  citac.onload = () => {
    // smanji sliku da ploča ne bude prevelika za localStorage
    const img = new Image();
    img.onload = () => {
      const max = 420;
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      dodajNaPlocu(napraviPolaroid({ src: c.toDataURL("image/jpeg", 0.85), natpis: fajl.name.replace(/\.[^.]+$/, "") }), {}, 190, 210);
    };
    img.src = citac.result;
  };
  citac.readAsDataURL(fajl);
  uploadInput.value = "";
});

// ======= Dodaj citat =======
addQuoteBtn.addEventListener("click", () => {
  const [tekst, autor] = sampleQuotes[Math.floor(Math.random() * sampleQuotes.length)];
  dodajNaPlocu(napraviCitat({ tekst: tekst, autor: autor }), {}, 250, 130);
});

// ======= Dodaj emoji (izbornik) =======
const emojiOmot = document.getElementById("emojiOmot");
const emojiIzbornik = document.getElementById("emojiIzbornik");
const emojiKategorije = document.getElementById("emojiKategorije");
const emojiMreza = document.getElementById("emojiMreza");

function prikaziKategoriju(naziv) {
  emojiKategorije.querySelectorAll("button").forEach((b) => b.classList.toggle("aktivna", b.textContent === naziv));
  emojiMreza.innerHTML = "";
  EMOJI_KATEGORIJE[naziv].forEach((znak) => {
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.textContent = znak;
    dugme.addEventListener("click", () => {
      const el = dodajNaPlocu(napraviEmoji({ znak: znak }), {}, velicinaEmoji + 10, velicinaEmoji + 10);
      el.classList.add("nova");
      emojiIzbornik.hidden = true;
    });
    emojiMreza.appendChild(dugme);
  });
}

Object.keys(EMOJI_KATEGORIJE).forEach((naziv) => {
  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.textContent = naziv;
  dugme.addEventListener("click", () => prikaziKategoriju(naziv));
  emojiKategorije.appendChild(dugme);
});
prikaziKategoriju("Lica");

document.getElementById("addEmojiBtn").addEventListener("click", () => {
  emojiIzbornik.hidden = !emojiIzbornik.hidden;
});

document.querySelectorAll(".velicina-e").forEach((dugme) => {
  dugme.addEventListener("click", () => {
    velicinaEmoji = Number(dugme.dataset.v);
    document.querySelectorAll(".velicina-e").forEach((d) => d.classList.toggle("aktivna", d === dugme));
  });
});

// klik van izbornika ga zatvara
document.addEventListener("click", (e) => {
  if (!emojiOmot.contains(e.target)) emojiIzbornik.hidden = true;
});

// ======= Prazna ploča =======
function provjeriPraznu() {
  let poruka = board.querySelector(".prazna-ploca");
  const imaElemenata = board.querySelector(ELEMENTI);
  if (!imaElemenata && !poruka) {
    poruka = document.createElement("div");
    poruka.className = "prazna-ploca";
    poruka.textContent = "Ploča je prazna. Dodaj bilješku, sliku, citat ili emoji.";
    board.appendChild(poruka);
  } else if (imaElemenata && poruka) {
    poruka.remove();
  }
}

// ======= Snimi Visual Board =======
saveBtn.addEventListener("click", saveBoard);

function podaciElementa(el) {
  const data = {
    x: el.offsetLeft,
    y: el.offsetTop,
    rot: Number(el.dataset.rot || 0),
    z: Number(el.style.zIndex || 1)
  };
  if (el.classList.contains("note")) {
    data.type = "note";
    data.boja = colors.find((c) => el.classList.contains(c));
    data.tekst = el.querySelector(".sadrzaj").innerText;
  } else if (el.classList.contains("quote")) {
    data.type = "quote";
    data.tekst = el.querySelector(".sadrzaj").innerText.replace(/^„|“$/g, "");
    data.autor = el.querySelector(".autor").innerText.replace(/^– /, "");
  } else if (el.classList.contains("emoji-naljepnica")) {
    data.type = "emoji";
    data.znak = el.querySelector(".znak").textContent;
    data.velicina = Number(el.dataset.velicina);
  } else {
    data.type = "image";
    data.src = el.querySelector("img").src;
    data.natpis = el.querySelector(".natpis").innerText;
  }
  return data;
}

function saveBoard() {
  const items = [];
  board.querySelectorAll(ELEMENTI).forEach((el) => items.push(podaciElementa(el)));
  try {
    localStorage.setItem("visionBoardItems", JSON.stringify(items));
    obavijest("Ploča je sačuvana.");
  } catch (greska) {
    obavijest("Nema dovoljno mjesta za čuvanje. Obriši neku sliku pa pokušaj ponovo.");
  }
}

// ======= Ucitaj Visual Board =======
function dodajIzPodataka(item) {
  if (item.type === "note") dodajNaPlocu(napraviBiljesku(item), item);
  else if (item.type === "quote") dodajNaPlocu(napraviCitat(item), item);
  else if (item.type === "emoji") dodajNaPlocu(napraviEmoji(item), item);
  else dodajNaPlocu(napraviPolaroid(item), item);
}

function loadBoard() {
  let items = null;
  try {
    items = JSON.parse(localStorage.getItem("visionBoardItems"));
  } catch (greska) {
    items = null;
  }

  // stari format (iz prve verzije vježbe) se ne može učitati - krećemo od početnog izgleda
  if (!Array.isArray(items) || (items.length > 0 && items[0].x === undefined)) {
    items = pocetniIzgled();
  }
  items.forEach(dodajIzPodataka);
  provjeriPraznu();
}

// početni izgled ploče kad još ništa nije sačuvano
function pocetniIzgled() {
  return [
    { type: "image", src: sampleImages[2], natpis: "Završiti projekat", x: 40, y: 40, rot: -3 },
    { type: "note", boja: "color1", tekst: "Naučiti JavaScript do kraja semestra", x: 280, y: 60, rot: 3 },
    { type: "quote", tekst: sampleQuotes[3][0], autor: sampleQuotes[3][1], x: 500, y: 70, rot: -1 },
    { type: "image", src: sampleImages[0], natpis: "Više druženja", x: 790, y: 50, rot: 4 },
    { type: "note", boja: "color2", tekst: "Ljeto: putovanje s prijateljima", x: 300, y: 300, rot: -4 },
    { type: "note", boja: "color4", tekst: "Svaki dan barem 30 minuta šetnje", x: 560, y: 320, rot: 2 },
    { type: "image", src: sampleImages[1], natpis: "Praksa u IT firmi", x: 60, y: 320, rot: 2 },
    { type: "emoji", znak: "🎓", velicina: 64, x: 236, y: 236, rot: -6 },
    { type: "emoji", znak: "✈️", velicina: 44, x: 482, y: 300, rot: 3 },
    { type: "emoji", znak: "💪", velicina: 44, x: 748, y: 380, rot: 0 }
  ];
}

loadBoard();

// ======= Ocisti Visual Board (pop-up kao na Kanban stranici) =======
const clearModal = document.getElementById("clearModal");

clearBtn.addEventListener("click", () => {
  clearModal.style.display = "block";
});

document.getElementById("clearYes").addEventListener("click", () => {
  board.querySelectorAll(ELEMENTI).forEach((el) => el.remove());
  localStorage.setItem("visionBoardItems", "[]");
  clearModal.style.display = "none";
  provjeriPraznu();
});

document.getElementById("clearNo").addEventListener("click", () => {
  clearModal.style.display = "none";
});

window.addEventListener("click", (e) => {
  if (e.target === clearModal) clearModal.style.display = "none";
});

// ======= Snimi kao PNG / PDF / Pošalji mailom =======
function tekstZaMail() {
  const biljeske = [], citati = [], emoji = [];
  let slike = 0;
  board.querySelectorAll(ELEMENTI).forEach((el) => {
    const d = podaciElementa(el);
    if (d.type === "note") biljeske.push("- " + d.tekst.trim());
    else if (d.type === "quote") citati.push("- „" + d.tekst.trim() + "“ (" + d.autor.trim() + ")");
    else if (d.type === "emoji") emoji.push(d.znak);
    else slike++;
  });
  let tekst = "";
  if (biljeske.length) tekst += "Moji ciljevi i bilješke:\n" + biljeske.join("\n") + "\n\n";
  if (citati.length) tekst += "Citati koji me motivišu:\n" + citati.join("\n") + "\n\n";
  if (emoji.length) tekst += "Emoji na ploči: " + emoji.join(" ") + "\n\n";
  tekst += "Broj slika na ploči: " + slike + ".";
  return tekst;
}

postaviIzvoz({
  izvor: board,
  naslov: "Vision Board",
  imeFajla: "vision_board",
  tekstPoruke: tekstZaMail
});

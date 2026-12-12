/* =========================================================
   ribe.js - kockasti (Minecraft-stil) modeli riba
   ---------------------------------------------------------
   Vlastiti crtez: svaka riba je 2D pikselna mapa (pogled sa
   strane, glava gleda LIJEVO). Funkcija napraviRibuSVG mapu
   "izvlaci" u 3D kockice (voxele) i crta ih kao SVG:
   prednja strana + gornja (svjetlija) + lijeva (tamnija).
   U modu "2d" crta se samo ravni pikselni sprite.

   Znak "." u mapi = prazno. Svaki drugi znak je boja iz
   objekta "boje". Znakovi iz "tanko" su peraja - debljine
   samo jedne kockice (kao u Minecraftu).
   ========================================================= */

var VRSTE_RIBA = {

    bakalar: {
        naziv: "Bakalar",
        zona: "sredina",
        dubina: 4,
        tanko: "F",
        boje: {
            T: "#A08467", B: "#7D644D", D: "#5C4937", L: "#B8A588",
            G: "#8C857B", E: "#141414", K: "#4A3B2D", F: "#5B4938"
        },
        mapa: [
            ".......FF...FF........",
            "..TTTTTTTTTTTTTT...FFF",
            ".TTTTTTTTTTTTTTTT.FF..",
            ".BEBBDBBBBBBBBBBBFF...",
            "KBBBBDBBBBBBBBBBBF....",
            ".LLLLDLLLLLLLLLLLFF...",
            ".GGGGGGGGGGGGGGGG.FF..",
            "..GGGGGGGGGGGGGG...FFF",
            "....FF................"
        ]
    },

    losos: {
        naziv: "Losos",
        zona: "povrsina",
        dubina: 4,
        tanko: "F",
        boje: {
            T: "#6E3027", R: "#B5432F", S: "#8E3324", O: "#D8664A",
            L: "#EBA68E", E: "#151515", K: "#5A241D", F: "#4D5B44"
        },
        mapa: [
            "........FFF..............",
            "..TTTTTTTTTTTTTTTTTT...FF",
            ".TTTTTTTTTTTTTTTTTTTT.FF.",
            ".RERRRSRRRRRSRRRRRRRRFF..",
            "KRRRRRRRRRSRRRRRRRSRRF...",
            ".OOOOOOOOOOOOOOOOOOOOFF..",
            ".LLLLLLLLLLLLLLLLLLLL.FF.",
            "..LLLLLLLLLLLLLLLLLL...FF",
            ".....FF.......FF........."
        ]
    },

    klaun: {
        naziv: "Klaun riba",
        zona: "sredina",
        dubina: 4,
        tanko: "F",
        boje: {
            O: "#F0801F", o: "#F7A24E", W: "#F6F4EE", E: "#141414",
            K: "#B35A12", F: "#E06C12"
        },
        mapa: [
            "......FFF.........",
            "...OOWWOOOWWOO....",
            "..OOOWWOOOWWOOO.FF",
            ".OEOOWWOOOWWOOOFF.",
            "KOOOOWWOOOWWOOOF..",
            ".ooOOWWOOOWWOOOFF.",
            "..oooWWoooWWooo.FF",
            "...ooWWoooWWoo....",
            ".....F.....F......"
        ]
    },

    kirurg: {
        naziv: "Plavi kirurg",
        zona: "povrsina",
        dubina: 3,
        tanko: "dY",
        boje: {
            B: "#2D5BC6", D: "#16286B", L: "#6E93E6", E: "#0D0D0D",
            K: "#1B3A8A", d: "#1B2F7A", Y: "#F2C12E"
        },
        mapa: [
            ".....dddddd.......",
            "...BBBBBBBBBB.....",
            "..BBDDDBBBBBBB..YY",
            ".BEBBBDDDBBBBBBYYY",
            "KBBBBBBBDDDBBBBYY.",
            ".BBBBBBBBBDDBBBYYY",
            "..LBBBBBBBBBBBB.YY",
            "...LLLLLLLLLL.....",
            ".....dddddd......."
        ]
    },

    napuhaca: {
        naziv: "Napuhača",
        zona: "sredina",
        dubina: 6,
        tanko: "FS",
        tankoNaprijed: true,   // bodlje i peraja na prednjoj strani da se vide
        boje: {
            Y: "#E3BD3A", y: "#F3DC7C", b: "#8A6B28", E: "#141414",
            K: "#6B5420", F: "#C9A230", S: "#F7F1D2"
        },
        mapa: [
            "..bbbbbbbb...",
            ".bYbYbYbYbb..",
            ".YEYYYYYYYY.F",
            "KYYYYYYYYYYFF",
            ".yyyyyyyyyY.F",
            ".yyyyyyyyyy..",
            "..yyyyyyyy...",
            "...F....F...."
        ],
        // kad se riba "napuhne" (klik na nju)
        dubinaNapuhana: 10,
        mapaNapuhana: [
            "....S...S...S.....",
            "..S.bbbbbbbbb.S...",
            "...bYbYbYbYbYb....",
            ".SbYYYYYYYYYYYbS..",
            "..YEYYYYYYYYYYY...",
            "SKYYYYYYYYYYYYYYF.",
            "..YYYYYYYYYYYYYFF.",
            ".SyyyyyyyyyyyyyyF.",
            "..yyyyyyyyyyyyyy..",
            ".Syyyyyyyyyyyyyy.S",
            "...yyyyyyyyyyyy...",
            "..S.yyyyyyyyyy.S..",
            "....S...S...S....."
        ]
    },

    aksolotl: {
        naziv: "Aksolotl",
        zona: "dno",
        dubina: 4,
        tanko: "MFl",
        boje: {
            P: "#F2A3BF", p: "#F8C8D9", M: "#D9468C", E: "#2B1622",
            K: "#C2577F", F: "#F6B8CE", l: "#E58BAE"
        },
        mapa: [
            "..M..M..................",
            ".MM.MM.M................",
            "PPPPPPPMM...........FF..",
            "PEPPPPPPPPPPPPPPPPFFFFF.",
            "PPPPPPPPPPPPPPPPPPPPPPPF",
            "KKPPPPPPPPPPPPPPPPPPPF..",
            "ppppppppppppppppp.FF....",
            "...ll.......ll..........",
            "...ll.......ll.........."
        ]
    },

    lignja: {
        naziv: "Svjetleća lignja",
        zona: "dno",
        dubina: 7,
        tanko: "T",
        boje: {
            C: "#1E8C86", c: "#48C8B8", g: "#A6F7E6", E: "#0C2B29",
            T: "#2AA89C"
        },
        mapa: [
            "...CCCCCC...",
            "..CcCCCCcC..",
            "..CCCcCCCC..",
            "..CCCCCCcC..",
            "..CcCCCCCC..",
            "..CCCCcCCC..",
            "..gEgCCgEg..",
            "..CCCCCCCC..",
            "..T.T..T.T..",
            ".T..T..T..T.",
            ".T..T..T..T.",
            ".T.T....T.T.",
            "T..T....T..T",
            "T...T..T...T",
            "....T..T...."
        ]
    }
};

// Nazivi zona (za bonus: sortiranje riba u zone stanista)
var ZONE_RIBA = {
    povrsina: "Površina",
    sredina: "Sredina",
    dno: "Dno"
};

// Posvijetli (f > 0) ili potamni (f < 0) heks boju
function nijansaBoje(hex, f) {
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    if (f >= 0) {
        r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f;
    } else {
        r *= (1 + f); g *= (1 + f); b *= (1 + f);
    }
    return "#" + [r, g, b].map(function (c) {
        var h = Math.max(0, Math.min(255, Math.round(c))).toString(16);
        return h.length < 2 ? "0" + h : h;
    }).join("");
}

// Napravi SVG kod jedne ribe. Vraca { svg, sirina, visina }
function napraviRibuSVG(kljuc, opcije) {
    opcije = opcije || {};
    var vrsta = VRSTE_RIBA[kljuc];
    var napuhana = opcije.napuhana && vrsta.mapaNapuhana;
    var mapa = napuhana ? vrsta.mapaNapuhana : vrsta.mapa;
    var dubina = napuhana ? vrsta.dubinaNapuhana : vrsta.dubina;
    var P = opcije.piksel || 6;          // velicina jednog piksela
    var dvaD = opcije.mod === "2d";
    var s = 0.5;                          // pomak po dubini (koso gledanje)
    var x, y, z;

    var H = mapa.length, W = 0;
    for (y = 0; y < H; y++) W = Math.max(W, mapa[y].length);

    // 1) pretvori mapu u kockice
    var kocke = {}, lista = [];
    for (y = 0; y < H; y++) {
        for (x = 0; x < W; x++) {
            var znak = mapa[y].charAt(x);
            var boja = vrsta.boje[znak];
            if (!boja) continue;
            // blagi "sum" boje da izgleda kao pikselna tekstura
            boja = nijansaBoje(boja, (((x * 7 + y * 13) % 5) - 2) * 0.025);
            var tanko = vrsta.tanko.indexOf(znak) !== -1;
            var d = dvaD ? 1 : (tanko ? 1 : dubina);
            var z0 = (dvaD || !tanko || vrsta.tankoNaprijed) ? 0 : Math.floor((dubina - 1) / 2);
            for (z = z0; z < z0 + d; z++) {
                kocke[x + "," + y + "," + z] = true;
                lista.push([x, y, z, boja]);
            }
        }
    }

    function ima(a, b, c) { return kocke[a + "," + b + "," + c] === true; }

    // 2) crtaj od najdalje prema najblizoj kockici (slikarski algoritam)
    lista.sort(function (a, b) {
        return (s * (b[0] + b[1]) + b[2]) - (s * (a[0] + a[1]) + a[2]);
    });

    var pomak = dvaD ? 0 : dubina * s;
    function t(a, b, c) {
        return ((a - s * c + pomak) * P) + "," + ((b - s * c + pomak) * P);
    }
    function poligon(tacke, boja) {
        return '<polygon points="' + tacke.join(" ") + '" fill="' + boja + '"/>';
    }

    var crtez = "";
    for (var i = 0; i < lista.length; i++) {
        x = lista[i][0]; y = lista[i][1]; z = lista[i][2];
        var bj = lista[i][3];
        if (!dvaD) {
            if (!ima(x, y - 1, z)) crtez += poligon([t(x, y, z), t(x + 1, y, z), t(x + 1, y, z + 1), t(x, y, z + 1)], nijansaBoje(bj, 0.22));
            if (!ima(x - 1, y, z)) crtez += poligon([t(x, y, z), t(x, y + 1, z), t(x, y + 1, z + 1), t(x, y, z + 1)], nijansaBoje(bj, -0.28));
        }
        if (!ima(x, y, z - 1)) crtez += poligon([t(x, y, z), t(x + 1, y, z), t(x + 1, y + 1, z), t(x, y + 1, z)], bj);
    }

    var sirina = (W + pomak) * P;
    var visina = (H + pomak) * P;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + sirina + '" height="' + visina +
        '" viewBox="0 0 ' + sirina + ' ' + visina + '" shape-rendering="crispEdges">' + crtez + '</svg>';
    return { svg: svg, sirina: sirina, visina: visina };
}

// Vraca sliku ribe kao data-URI (spremno za <img src="...">)
var RIBE_KES = {};
function slikaRibe(kljuc, opcije) {
    opcije = opcije || {};
    var k = kljuc + "|" + (opcije.mod || "3d") + "|" + (opcije.piksel || 6) + "|" + (opcije.napuhana ? 1 : 0);
    if (!RIBE_KES[k]) {
        RIBE_KES[k] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(napraviRibuSVG(kljuc, opcije).svg);
    }
    return RIBE_KES[k];
}

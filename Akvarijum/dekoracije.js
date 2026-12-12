/* =========================================================
   dekoracije.js - biljke i dekoracije za akvarijum
   Vlastiti SVG crtezi (glatki stil - NISU Minecraft,
   Minecraft stil imaju samo ribe).
   ========================================================= */

var DEKORACIJE = {

    trava: {
        naziv: "Morska trava",
        vrsta: "biljka",
        svg: '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="130" viewBox="0 0 80 130">' +
            '<path d="M26 130 C18 108 6 92 8 66 C9 52 4 42 0 34 C14 44 20 60 19 80 C18 98 28 116 33 130Z" fill="#3DAA68"/>' +
            '<path d="M50 130 C56 108 68 92 66 64 C65 48 70 36 78 26 C64 36 58 54 58 74 C58 98 48 116 44 130Z" fill="#4CBF77"/>' +
            '<path d="M38 130 C34 100 26 84 30 56 C33 36 28 18 22 4 C38 20 42 44 40 66 C38 92 44 112 46 130Z" fill="#2E8B57"/>' +
            '<path d="M44 130 C46 110 52 96 50 78 C49 66 54 58 58 50 C52 60 46 70 46 84 C46 100 40 116 40 130Z" fill="#24794A"/>' +
            '</svg>'
    },

    kelp: {
        naziv: "Alga (kelp)",
        vrsta: "biljka",
        svg: '<svg xmlns="http://www.w3.org/2000/svg" width="70" height="190" viewBox="0 0 70 190">' +
            '<path d="M34 190 C28 165 42 145 35 120 C28 95 43 75 36 50 C31 32 39 16 35 2" stroke="#5E7F2B" stroke-width="5" fill="none" stroke-linecap="round"/>' +
            '<path d="M35 160 C48 150 60 152 68 140 C55 138 44 142 35 154Z" fill="#86AE3E"/>' +
            '<path d="M33 138 C20 128 8 130 2 118 C15 116 26 122 33 132Z" fill="#76A035"/>' +
            '<path d="M36 108 C50 98 60 100 68 88 C55 86 44 92 36 102Z" fill="#8DB845"/>' +
            '<path d="M35 82 C22 72 10 74 3 62 C16 60 27 66 35 76Z" fill="#76A035"/>' +
            '<path d="M37 56 C49 46 58 48 65 36 C53 35 44 40 37 50Z" fill="#9BC353"/>' +
            '<path d="M36 30 C26 22 16 22 10 12 C22 11 31 16 36 24Z" fill="#86AE3E"/>' +
            '<circle cx="42" cy="70" r="3.2" fill="#C9D86A"/><circle cx="31" cy="122" r="3.2" fill="#C9D86A"/><circle cx="39" cy="20" r="2.6" fill="#C9D86A"/>' +
            '</svg>'
    },

    koral: {
        naziv: "Koral",
        vrsta: "biljka",
        svg: '<svg xmlns="http://www.w3.org/2000/svg" width="110" height="105" viewBox="0 0 110 105">' +
            '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
            '<g stroke="#E8566A" stroke-width="10">' +
            '<path d="M55 103 L55 62 L36 40 L32 16"/><path d="M55 62 L74 40 L80 18"/>' +
            '<path d="M55 78 L24 62 L14 44"/><path d="M55 76 L88 60 L98 42"/></g>' +
            '<g stroke="#FF7F8E" stroke-width="7">' +
            '<path d="M43 48 L50 28"/><path d="M68 48 L62 28"/><path d="M30 64 L28 50"/><path d="M82 62 L86 48"/></g></g>' +
            '<g fill="#FFB3BC"><circle cx="32" cy="16" r="5"/><circle cx="80" cy="18" r="5"/><circle cx="14" cy="44" r="5"/>' +
            '<circle cx="98" cy="42" r="5"/><circle cx="50" cy="28" r="4"/><circle cx="62" cy="28" r="4"/>' +
            '<circle cx="28" cy="50" r="3.5"/><circle cx="86" cy="48" r="3.5"/></g>' +
            '<g fill="#B83A50" opacity=".45"><circle cx="55" cy="90" r="2"/><circle cx="53" cy="70" r="1.6"/>' +
            '<circle cx="40" cy="46" r="1.5"/><circle cx="71" cy="45" r="1.5"/><circle cx="30" cy="61" r="1.4"/></g>' +
            '</svg>'
    },

    kamencici: {
        naziv: "Kamenčići",
        vrsta: "dekoracija",
        svg: '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="50" viewBox="0 0 120 50">' +
            '<ellipse cx="22" cy="36" rx="20" ry="12" fill="#8E9AA3"/><ellipse cx="17" cy="31" rx="9" ry="4" fill="#B9C3CA" opacity=".7"/>' +
            '<ellipse cx="55" cy="32" rx="24" ry="16" fill="#A69380"/><ellipse cx="49" cy="25" rx="11" ry="5" fill="#CBBBA8" opacity=".7"/>' +
            '<ellipse cx="91" cy="38" rx="18" ry="10" fill="#6F7C86"/><ellipse cx="87" cy="34" rx="8" ry="3.5" fill="#9AA6AE" opacity=".7"/>' +
            '<ellipse cx="73" cy="43" rx="10" ry="6" fill="#D8CBB5"/><ellipse cx="108" cy="44" rx="9" ry="6" fill="#B8A48C"/>' +
            '<ellipse cx="38" cy="44" rx="8" ry="5" fill="#C7BBA8"/>' +
            '</svg>'
    },

    skoljka: {
        naziv: "Školjka",
        vrsta: "dekoracija",
        svg: '<svg xmlns="http://www.w3.org/2000/svg" width="76" height="64" viewBox="0 0 76 64">' +
            '<path d="M38 60 L6 28 C4 14 18 2 38 2 C58 2 72 14 70 28 Z" fill="#F7C9A9"/>' +
            '<g stroke="#E39F78" stroke-width="2.2" fill="none" stroke-linecap="round">' +
            '<path d="M38 58 L14 13"/><path d="M38 58 L25 6"/><path d="M38 58 L38 4"/><path d="M38 58 L51 6"/>' +
            '<path d="M38 58 L62 13"/><path d="M38 58 L8 24"/><path d="M38 58 L68 24"/>' +
            '<path d="M6 28 C4 14 18 2 38 2 C58 2 72 14 70 28"/></g>' +
            '<path d="M27 53 L49 53 L47 63 L29 63 Z" fill="#E8A57F"/>' +
            '</svg>'
    },

    zvjezdaca: {
        naziv: "Zvjezdača",
        vrsta: "dekoracija",
        svg: '<svg xmlns="http://www.w3.org/2000/svg" width="72" height="70" viewBox="0 0 72 70">' +
            '<path d="M36 6 L43.6 27.5 L66.4 27.8 L48.4 42 L54.8 63.7 L36 51 L17.2 63.7 L23.6 42 L5.6 27.8 L28.4 27.5 Z" ' +
            'fill="#F08A3C" stroke="#F08A3C" stroke-width="7" stroke-linejoin="round"/>' +
            '<g fill="#FFD2A6"><circle cx="36" cy="16" r="2"/><circle cx="36" cy="26" r="2"/><circle cx="57" cy="30" r="2"/>' +
            '<circle cx="47" cy="33" r="2"/><circle cx="50" cy="56" r="2"/><circle cx="44" cy="46" r="2"/>' +
            '<circle cx="22" cy="56" r="2"/><circle cx="28" cy="46" r="2"/><circle cx="15" cy="30" r="2"/><circle cx="25" cy="33" r="2"/>' +
            '<circle cx="36" cy="38" r="3"/></g>' +
            '</svg>'
    },

    dvorac: {
        naziv: "Dvorac",
        vrsta: "dekoracija",
        svg: '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="135" viewBox="0 0 120 135">' +
            '<path d="M24 30 V8" stroke="#5a5a5a" stroke-width="2"/><path d="M24 8 L40 13 L24 18Z" fill="#E8566A"/>' +
            '<g fill="#8D939B"><rect x="10" y="40" width="28" height="95"/><rect x="82" y="40" width="28" height="95"/>' +
            '<rect x="8" y="30" width="7" height="12"/><rect x="19.5" y="30" width="7" height="12"/><rect x="31" y="30" width="7" height="12"/>' +
            '<rect x="82" y="30" width="7" height="12"/><rect x="93.5" y="30" width="7" height="12"/><rect x="105" y="30" width="7" height="12"/></g>' +
            '<g fill="#A4AAB2"><rect x="36" y="62" width="48" height="73"/>' +
            '<rect x="38" y="53" width="7" height="10"/><rect x="50" y="53" width="7" height="10"/><rect x="63" y="53" width="7" height="10"/><rect x="75" y="53" width="7" height="10"/></g>' +
            '<g stroke="#7A8088" stroke-width="1.2" opacity=".7"><path d="M10 60 H38 M10 85 H38 M10 110 H38 M82 60 H110 M82 85 H110 M82 110 H110 M36 80 H84 M36 100 H48 M72 100 H84 M36 120 H48 M72 120 H84"/></g>' +
            '<path d="M48 135 V110 a12 12 0 0 1 24 0 V135Z" fill="#3B3F46"/>' +
            '<rect x="20" y="58" width="8" height="15" rx="4" fill="#3B3F46"/><rect x="92" y="58" width="8" height="15" rx="4" fill="#3B3F46"/>' +
            '<rect x="56" y="70" width="8" height="13" rx="4" fill="#3B3F46"/>' +
            '<path d="M10 135 C14 124 20 128 24 119 C28 128 34 126 38 135Z" fill="#4E8B4A"/>' +
            '<path d="M82 135 C86 127 92 130 96 122 C100 129 106 127 110 135Z" fill="#5A9B55"/>' +
            '</svg>'
    },

    skrinja: {
        naziv: "Škrinja s blagom",
        vrsta: "dekoracija",
        svg: '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="76" viewBox="0 0 100 76">' +
            '<path d="M8 32 C8 8 92 8 92 32 Z" fill="#8B5A2B" stroke="#5E3A18" stroke-width="2"/>' +
            '<rect x="8" y="32" width="84" height="38" fill="#7A4B22" stroke="#5E3A18" stroke-width="2"/>' +
            '<rect x="8" y="29" width="84" height="6" fill="#D4A62A"/>' +
            '<path d="M20 13 Q23 11 27 11 V70 H20Z" fill="#D4A62A"/><path d="M73 11 Q77 11 80 13 V70 H73Z" fill="#D4A62A"/>' +
            '<rect x="44" y="35" width="12" height="15" rx="2" fill="#EBC64E"/><circle cx="50" cy="41" r="2" fill="#3a2a10"/><rect x="49" y="42" width="2" height="5" fill="#3a2a10"/>' +
            '<g fill="#F2C94C" stroke="#C99A1E" stroke-width="1"><ellipse cx="84" cy="71" rx="7" ry="3"/><ellipse cx="92" cy="73" rx="6" ry="2.6"/><ellipse cx="12" cy="72" rx="6" ry="2.6"/></g>' +
            '</svg>'
    }
};

// Sirina i visina dekoracije (procitano iz SVG koda)
function velicinaDekoracije(kljuc) {
    const svg = DEKORACIJE[kljuc].svg;
    return {
        w: Number(svg.match(/width="(\d+)"/)[1]),
        h: Number(svg.match(/height="(\d+)"/)[1])
    };
}

// Vraca sliku dekoracije kao data-URI
function slikaDekoracije(kljuc) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(DEKORACIJE[kljuc].svg);
}

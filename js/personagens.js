// Personagens das aulas (desenho próprio, SVG). A boca abre com a variável CSS --m (0 a 1).
const rosto = (pele, sombra, olhos, boca) => `
  <path d="M98 168h44v34c0 14-44 14-44 0z" fill="${sombra}"/>
  <ellipse cx="66" cy="118" rx="11" ry="15" fill="${sombra}"/><ellipse cx="174" cy="118" rx="11" ry="15" fill="${sombra}"/>
  <path d="M68 96c0-42 104-42 104 0v34c0 34-26 54-52 54s-52-20-52-54z" fill="${pele}"/>
  <g class="olhos"><ellipse cx="99" cy="118" rx="${olhos}" ry="${olhos + 1}" fill="#1b2233"/><ellipse cx="141" cy="118" rx="${olhos}" ry="${olhos + 1}" fill="#1b2233"/>
  <circle cx="101" cy="115" r="1.8" fill="#fff"/><circle cx="143" cy="115" r="1.8" fill="#fff"/></g>
  <path d="M120 120c-4 10-7 16-1 18h6" fill="none" stroke="${sombra}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M106 158q14 7 28 0" fill="none" stroke="#7b3b30" stroke-width="3.5" stroke-linecap="round"/>
  <ellipse class="boca" cx="120" cy="160" rx="13" ry="${boca}" fill="#6d2328"/>`;

export const PERSONAGENS = {
  ramos: { nome: "Delegado Ramos", svg: `<svg viewBox="0 0 240 270" aria-hidden="true">
    <path d="M18 270c0-54 34-76 80-80h44c46 4 80 26 80 80z" fill="#1d2f52"/>
    <path d="M94 191l26 40 26-40-8-8h-36z" fill="#fff"/><path d="M113 214h14l7 56h-28z" fill="#b8392f"/><path d="M111 206h18l-4 12h-10z" fill="#9c2d25"/>
    <path d="M94 191l-16 24 36 55M146 191l16 24-36 55" fill="none" stroke="#132140" stroke-width="5" stroke-linejoin="round"/>
    <path d="M182 226l12 5v11c0 9-6 14-12 17-6-3-12-8-12-17v-11z" fill="#ffb81c"/>
    ${rosto("#d9a27a", "#bf8560", 5, 9)}
    <path d="M64 104c-6-52 26-66 58-66s60 16 54 66c-6-8-9-18-12-30-28 8-62 8-86-2-4 12-8 22-14 32z" fill="#8b919c"/>
    <path d="M66 72c10-26 32-34 56-34-10 8-14 18-14 30-16 0-30 0-42 4z" fill="#a4aab4"/>
    <path d="M85 102q13-8 27-1M129 101q14-7 27 1" fill="none" stroke="#6d737e" stroke-width="7" stroke-linecap="round"/>
    <path d="M91 152c8-13 22-12 29-7 7-5 21-6 29 7-10 2-20 0-29-2-9 2-19 4-29 2z" fill="#8b919c"/></svg>` },
  teo: { nome: "Téo", svg: `<svg viewBox="0 0 240 270" aria-hidden="true">
    <path d="M30 270c0-50 28-70 68-76h44c40 6 68 26 68 76z" fill="#ffb81c"/>
    <path d="M82 198c4 24 72 24 76 0l14 8c-6 40-98 40-104 0z" fill="#e59b00"/>
    <path d="M104 226v26M136 226v26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
    ${rosto("#9a6240", "#7d4c2f", 6, 10)}
    <g fill="#231a1c"><circle cx="76" cy="78" r="19"/><circle cx="94" cy="56" r="22"/><circle cx="122" cy="48" r="23"/><circle cx="149" cy="57" r="21"/><circle cx="165" cy="79" r="18"/><path d="M70 92c10-22 90-22 100 0l-4-32H74z"/></g>
    <path d="M87 101q11-9 23-3M130 98q13-6 23 3" fill="none" stroke="#231a1c" stroke-width="5" stroke-linecap="round"/></svg>` },
  clarice: { nome: "Professora Clarice", svg: `<svg viewBox="0 0 240 270" aria-hidden="true">
    <path d="M32 270c0-50 28-70 68-76h40c40 6 68 26 68 76z" fill="#1f5c45"/>
    <g fill="#4a2a1e"><path d="M60 92c0-60 120-60 120 0v96H60z"/><circle cx="90" cy="66" r="30"/><circle cx="120" cy="56" r="32"/><circle cx="150" cy="66" r="30"/><circle cx="64" cy="90" r="26"/><circle cx="176" cy="90" r="26"/><circle cx="54" cy="120" r="24"/><circle cx="186" cy="120" r="24"/><circle cx="52" cy="150" r="25"/><circle cx="188" cy="150" r="25"/><circle cx="60" cy="178" r="25"/><circle cx="180" cy="178" r="25"/><circle cx="80" cy="190" r="18"/><circle cx="160" cy="190" r="18"/></g>
    <g transform="matrix(.95 0 0 1 6 0)">${rosto("#c8906a", "#ae7551", 5.5, 9)}
    <path d="M89 98q10-7 21-2M130 96q11-5 21 2" fill="none" stroke="#3d2318" stroke-width="4" stroke-linecap="round"/>
    <g fill="none" stroke="#2a2a33" stroke-width="2.5" stroke-linecap="round"><circle cx="99" cy="118" r="16"/><circle cx="141" cy="118" r="16"/><path d="M115 115q5-4 10 0M83 116l-13-4M157 116l13-4"/></g></g>
    <circle cx="65" cy="137" r="4.5" fill="#ffb81c"/><circle cx="175" cy="137" r="4.5" fill="#ffb81c"/>
    <g fill="#5c3626"><circle cx="79" cy="79" r="17"/><circle cx="96" cy="67" r="19"/><circle cx="119" cy="62" r="19"/><circle cx="141" cy="66" r="19"/><circle cx="160" cy="80" r="17"/><circle cx="68" cy="99" r="13"/><circle cx="172" cy="99" r="13"/></g>
    <g transform="rotate(-32 172 58)"><rect x="132" y="53" width="66" height="10" fill="#ffb81c"/><path d="M198 53l15 5-15 5z" fill="#e8c9a0"/><path d="M208 56.3l5 1.7-5 1.7z" fill="#2b2b2b"/></g>
    <circle cx="147" cy="74" r="12" fill="#5c3626"/>
    <path d="M94 200c3 25 49 25 52 0" fill="none" stroke="#174634" stroke-width="6" stroke-linecap="round"/></svg>` },
  dante: { nome: "Dante", svg: `<svg viewBox="0 0 240 270" aria-hidden="true">
    <path d="M20 270c0-52 32-74 78-80h44c46 6 78 28 78 80z" fill="#777e8a"/>
    <path d="M96 192l-14 10 24 68h28l24-68-14-10z" fill="#2b2e37"/>
    <path d="M96 192l-20 26 14 6-6 12 22 34M144 192l20 26-14 6 6 12-22 34" fill="none" stroke="#565c67" stroke-width="5" stroke-linejoin="round"/>
    <g transform="matrix(.95 0 0 1 6 0)">${rosto("#7c4b31", "#633a25", 4.8, 9)}
    <path d="M68 100v-4c0-42 104-42 104 0v4c-6-13-11-19-18-22-20-7-48-7-68 0-7 3-12 9-18 22z" fill="#6a3f2a"/>
    <path d="M86 104q12-7 26-2M128 102q14-5 26 2" fill="none" stroke="#21140f" stroke-width="6" stroke-linecap="round"/></g>
    <path d="M98 175c10 17 34 17 44 0l4 37c-12 14-40 14-52 0z" fill="#2b2e37"/>
    <path d="M95 194c14 13 36 13 50 0" fill="none" stroke="#4a4f5c" stroke-width="4" stroke-linecap="round"/>
    <path fill-rule="evenodd" fill="#77736f" d="M99 152c4-9 13-10 21-7 8-3 17-2 21 7l1 15c-2 15-12 21-22 21s-20-6-22-21zM104 158c4-9 11-9 16-7 5-2 12-2 16 7-2 9-7 13-16 13s-14-4-16-13z"/>
    <path d="M111 176l2 6M120 177v7M129 176l-2 6" stroke="#b9b5af" stroke-width="3" stroke-linecap="round"/></svg>` },
  kaique: { nome: "Kaique", svg: `<svg viewBox="0 0 240 270" aria-hidden="true">
    <path d="M56 222c-6-36 22-50 64-50s70 14 64 50z" fill="#0f464f"/>
    <path d="M28 270c0-50 30-70 70-76h44c40 6 70 26 70 76z" fill="#17626d"/>
    <path d="M76 204c2-36 22-42 44-42s42 6 44 42" fill="none" stroke="#2b2d33" stroke-width="10"/>
    ${rosto("#e6b68c", "#cc966c", 5, 9)}
    <path d="M90 113q9-5 19-1M131 112q10-4 19 1" fill="none" stroke="#1b2233" stroke-width="2" stroke-linecap="round"/>
    <path d="M87 104q12-4 24-1M129 103q12-3 24 1" fill="none" stroke="#1d1b22" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M66 122C52 66 80 36 124 38c42 0 66 30 50 84l-8-6-3-30-9 10-1-12c-12 10-24 14-40 15l3-7c-10 6-22 9-36 8l-3 18z" fill="#19181f"/>
    <path d="M84 66c16-16 42-20 66-10" fill="none" stroke="#3a3847" stroke-width="6" stroke-linecap="round"/>
    <path d="M108 222v34M132 222v34" stroke="#cfe3e4" stroke-width="4" stroke-linecap="round"/>
    <g transform="rotate(16 76 210)"><rect x="58" y="187" width="32" height="46" rx="15" fill="#e4e2dc"/><rect x="80" y="193" width="12" height="34" rx="6" fill="#2b2d33"/></g>
    <g transform="rotate(-16 164 210)"><rect x="150" y="187" width="32" height="46" rx="15" fill="#e4e2dc"/><rect x="148" y="193" width="12" height="34" rx="6" fill="#2b2d33"/></g></svg>` },
  nonato: { nome: "Seu Nonato", svg: `<svg viewBox="0 0 240 270" aria-hidden="true">
    <path d="M20 270c0-52 32-74 78-80h44c46 6 78 28 78 80z" fill="#c9d9ee"/>
    <path d="M36 236v34M54 212v58M72 200v70M90 193v77M150 193v77M168 200v70M186 212v58M204 236v34" stroke="#6286b5" stroke-width="7"/>
    <g transform="matrix(1.05 0 0 1 -6 0)">${rosto("#efc19f", "#d79f7c", 4.5, 9)}
    <circle cx="84" cy="138" r="8" fill="#e6a088"/><circle cx="156" cy="138" r="8" fill="#e6a088"/>
    <path d="M72 76c-18 4-20 32-11 54l8 4c-1-14 2-28 11-36zM168 76c18 4 20 32 11 54l-8 4c1-14-2-28-11-36z" fill="#d3cfc8"/>
    <path d="M87 104q11-9 25-3M128 101q14-6 25 3" fill="none" stroke="#c6c1ba" stroke-width="6.5" stroke-linecap="round"/></g>
    <path d="M120 145c-7-8-21-7-29 1-4 5-4 10-11 16 9 5 16 2 20-5 8-3 14-3 20-6 6 3 12 3 20 6 4 7 11 10 20 5-7-6-7-11-11-16-8-8-22-9-29-1z" fill="#faf8f4"/>
    <path d="M76 66c-22-4-18-34 6-30 6-20 34-22 42-10 14-13 40-6 38 9 24-4 26 29 2 31z" fill="#e9e0ca"/>
    <path d="M73 82c20-11 74-11 94 0l-2-19c-26-9-64-9-90 0z" fill="#cbbb97"/>
    <path d="M91 223l10-30M149 223l-10-30" stroke="#cdb98f" stroke-width="8" stroke-linecap="round"/>
    <path d="M84 220h72l12 50H72z" fill="#e9d9b4"/><path d="M99 243h42v13c0 10-42 10-42 0z" fill="#d8c498"/></svg>` },
  benicio: { nome: "Benício", svg: `<svg viewBox="0 0 240 270" aria-hidden="true">
    <path d="M12 270c0-54 36-76 86-80h44c50 4 86 26 86 80z" fill="#c5cbd4"/>
    <g transform="matrix(1.04 0 0 1 -4.8 0)">${rosto("#ae7750", "#92603d", 5.2, 9)}
    <path fill-rule="evenodd" fill="#1e1715" d="M68 86h10l-1 28c3 18 10 28 22 30 8 1 13-6 21-3 8-3 13 4 21 3 12-2 19-12 22-30l-1-28h10v48c0 34-26 56-52 56s-52-22-52-56zM102 159c5-11 12-10 18-8 6-2 13-3 18 8-3 9-8 13-18 13s-15-4-18-13z"/>
    <path d="M87 104q11-8 25-3M128 101q14-5 25 3" fill="none" stroke="#1e1715" stroke-width="6.5" stroke-linecap="round"/></g>
    <path d="M66 88c-6-57 114-57 108 0z" fill="#7d2039"/>
    <path d="M120 46v30M94 52c-10 8-14 18-14 28M146 52c10 8 14 18 14 28" fill="none" stroke="#64172c" stroke-width="3"/>
    <circle cx="120" cy="46" r="5" fill="#64172c"/>
    <path d="M70 84c20-18 80-18 100 0 6 12-6 14-14 10-22-10-50-10-72 0-8 4-20 2-14-10z" fill="#9c2b4a"/>
    <path d="M84 93c22-10 50-10 72 0" fill="none" stroke="#4e1022" stroke-width="3" stroke-linecap="round"/>
    <path d="M96 188l-13 16 24 17 13-11zM144 188l13 16-24 17-13-11z" fill="#eef0f3"/>
    <path d="M120 212v58" stroke="#a5acb8" stroke-width="3"/>
    <path d="M97 205l18 39M143 205l-18 39" stroke="#26262b" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M118 243h22v10h-12a10 10 0 1 1-10-10z" fill="#ffb81c"/><circle cx="118" cy="253" r="3.5" fill="#7a5200"/></svg>` },
  raimundo: { nome: "Seu Raimundo", svg: `<svg viewBox="0 0 240 270" aria-hidden="true">
    <path d="M24 270c0-52 30-72 74-78h44c44 6 74 26 74 78z" fill="#a8cbe9"/>
    <g transform="matrix(.97 0 0 1 3.6 0)">${rosto("#b4724a", "#985a37", 4.3, 9)}
    <path d="M68 90l11 2c-4 12-4 24-3 34l-8 6zM172 90l-11 2c4 12 4 24 3 34l8 6z" fill="#e8e4db"/>
    <path d="M70 126c5 18 13 26 24 30l7 11c4 7 11 9 19 9s15-2 19-9l7-11c11-4 19-12 24-30 3 38-23 62-50 62s-53-24-50-62z" fill="#e8e4db"/>
    <path d="M82 160l3 5M93 172l3 4M107 181l1 4M133 181l-1 4M147 172l-3 4M158 160l-3 5" stroke="#985a37" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M102 153c4-9 12-9 18-6 6-3 14-3 18 6-6-3-12-3-18-3s-12 0-18 3z" fill="#e8e4db"/>
    <path d="M86 116l-8-3M86 122l-8 3M154 116l8-3M154 122l8 3M92 129q7 4 14 1M134 130q7 3 14-1M101 141q-6 6-8 13M139 141q6 6 8 13M106 95q14-4 28 0" fill="none" stroke="#7e4729" stroke-width="2" stroke-linecap="round"/>
    <path d="M86 106q12-9 26-3M128 103q14-6 26 3" fill="none" stroke="#eeeae2" stroke-width="5.5" stroke-linecap="round"/></g>
    <path d="M14 82c0-15 48-25 106-25s106 10 106 25c0 9-14 15-24 11-22-9-50-12-82-12s-60 3-82 12c-10 4-24-2-24-11z" fill="#d6a94f"/>
    <path d="M32 82c20-9 50-13 88-13s68 4 88 13" fill="none" stroke="#bb8d36" stroke-width="3" stroke-dasharray="9 7"/>
    <path d="M72 72c0-30 8-54 24-54 8 0 14 6 24 6s16-6 24-6c16 0 24 24 24 54-26 9-70 9-96 0z" fill="#e7c270"/>
    <path d="M73 56c26 9 68 9 94 0l1 16c-26 9-70 9-96 0z" fill="#74402a"/>
    <path d="M104 204l16 30 16-30c-8 10-24 10-32 0z" fill="#985a37"/>
    <path d="M99 188l-18 21 22 6 17 19-16-34zM141 188l18 21-22 6-17 19 16-34z" fill="#cbe1f4"/>
    <path d="M120 234v36" stroke="#86abce" stroke-width="3"/><circle cx="127" cy="246" r="3.5" fill="#fff"/><circle cx="127" cy="263" r="3.5" fill="#fff"/></svg>` },
};

/* Paco, o pacote de dados que guia a criança pelo jogo. */
const INK = "#0a2050";

/** Devolve o HTML (SVG) do Paco. mood: happy | cheer | think | oops */
function pacoSVG(mood = "happy", size = 200, cls = "") {
  const mouth =
    mood === "cheer"
      ? "M54 112 Q80 146 106 112 Z"
      : mood === "think"
        ? "M68 122 Q80 118 92 122"
        : mood === "oops"
          ? "M62 128 Q80 110 98 128"
          : "M58 114 Q80 134 102 114";

  const arms =
    mood === "cheer"
      ? `<path d="M24 96 Q6 84 8 62" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>
         <path d="M136 96 Q154 84 152 62" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>
         <circle cx="8" cy="60" r="8" fill="#fff" stroke="${INK}" stroke-width="4"/>
         <circle cx="152" cy="60" r="8" fill="#fff" stroke="${INK}" stroke-width="4"/>`
      : `<path d="M24 104 Q8 112 10 128" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>
         <path d="M136 104 Q152 112 150 128" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>
         <circle cx="10" cy="130" r="8" fill="#fff" stroke="${INK}" stroke-width="4"/>
         <circle cx="150" cy="130" r="8" fill="#fff" stroke="${INK}" stroke-width="4"/>`;

  const think = mood === "think";
  const moodClass = mood === "cheer" || mood === "oops" ? mood : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 180" width="${size}" height="${size * 1.125}"
      class="paco ${moodClass} ${cls}" data-mood="${mood}" data-size="${size}" data-cls="${cls}"
      role="img" aria-label="Paco, o pacote de dados">
    <line x1="80" y1="24" x2="80" y2="44" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="80" cy="16" r="9" fill="#19c6d8" stroke="${INK}" stroke-width="4" class="bulb"/>
    ${arms}
    <rect x="44" y="144" width="26" height="22" rx="11" fill="#ff9a1f" stroke="${INK}" stroke-width="5"/>
    <rect x="90" y="144" width="26" height="22" rx="11" fill="#ff9a1f" stroke="${INK}" stroke-width="5"/>
    <rect x="22" y="42" width="116" height="106" rx="28" fill="#ffc83d" stroke="${INK}" stroke-width="5"/>
    <rect x="60" y="36" width="40" height="26" rx="10" fill="#ff9a1f" stroke="${INK}" stroke-width="4"/>
    <text x="80" y="55" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="16" fill="${INK}">01</text>
    <circle cx="56" cy="90" r="15" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <circle cx="104" cy="90" r="15" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <circle cx="${think ? 61 : 57}" cy="${think ? 86 : 91}" r="7" fill="${INK}"/>
    <circle cx="${think ? 109 : 103}" cy="${think ? 86 : 91}" r="7" fill="${INK}"/>
    <circle cx="59" cy="88" r="2.4" fill="#fff"/>
    <circle cx="105" cy="88" r="2.4" fill="#fff"/>
    <ellipse cx="38" cy="112" rx="8" ry="5" fill="#ff7a59" opacity="0.55"/>
    <ellipse cx="122" cy="112" rx="8" ry="5" fill="#ff7a59" opacity="0.55"/>
    <path d="${mouth}" fill="${mood === "cheer" ? INK : "none"}" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${mood === "cheer" ? '<path d="M66 126 Q80 138 94 126 Q80 120 66 126 Z" fill="#ff6b6b"/>' : ""}
    ${think ? `<path d="M44 70 Q56 62 68 68" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>` : ""}
  </svg>`;
}

/** Troca o humor do Paco no lugar (só mexe no DOM se o humor mudou). Devolve o elemento atual. */
function swapPaco(old, mood) {
  if (old.dataset.mood === mood) return old;
  const t = document.createElement("template");
  t.innerHTML = pacoSVG(mood, Number(old.dataset.size), old.dataset.cls).trim();
  const novo = t.content.firstElementChild;
  old.replaceWith(novo);
  return novo;
}

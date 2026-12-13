// Hand-drawn SVG art for the star-smith and every foe: big silhouettes,
// bright cores, readable at a glance even shrunk into a contact sheet.
export function heroArtSvg() {
  return `<svg width="250" height="252" viewBox="0 0 250 252">
  <defs><linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#2e1065"/></linearGradient>
  <radialGradient id="core"><stop offset="0" stop-color="#fff7cc"/><stop offset="1" stop-color="#f59e0b"/></radialGradient></defs>
  <ellipse cx="125" cy="238" rx="82" ry="12" fill="#000" opacity=".45"/>
  <path d="M62 238 L82 108 Q125 78 168 108 L188 238 Q125 220 62 238Z" fill="url(#cloak)" stroke="#c4b5fd" stroke-width="4"/>
  <path d="M88 238 L104 140 L146 140 L162 238Z" fill="#78350f" stroke="#fbbf24" stroke-width="3"/>
  <circle cx="125" cy="168" r="21" fill="url(#core)" stroke="#fff" stroke-width="3"/>
  <text x="125" y="178" font-size="24" text-anchor="middle">✦</text>
  <circle cx="125" cy="82" r="34" fill="#f2c49b" stroke="#7c2d12" stroke-width="4"/>
  <path d="M91 76 Q125 34 159 76 L159 62 Q125 26 91 62Z" fill="#374151" stroke="#fbbf24" stroke-width="4"/>
  <circle cx="113" cy="84" r="4.5" fill="#1f2937"/><circle cx="137" cy="84" r="4.5" fill="#1f2937"/>
  <path d="M112 100 Q125 108 138 100" stroke="#7c2d12" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M164 128 L216 66" stroke="#92400e" stroke-width="13" stroke-linecap="round"/>
  <rect x="188" y="26" width="58" height="42" rx="9" transform="rotate(38 217 47)" fill="#9ca3af" stroke="#fbbf24" stroke-width="5"/>
  <circle cx="170" cy="122" r="15" fill="#f2c49b" stroke="#7c2d12" stroke-width="3"/>
  <text x="44" y="60" font-size="30">✨</text><text x="196" y="140" font-size="26">✨</text>
  </svg>`;
}

export function enemyArtSvg(kind) {
  if (kind === "wolf") return wolfArtSvg();
  if (kind === "wraith") return wraithArtSvg();
  if (kind === "sentinel") return sentinelArtSvg();
  if (kind === "warden") return wardenArtSvg();
  return golemArtSvg();
}

function golemArtSvg() {
  return `<svg width="300" height="262" viewBox="0 0 300 262">
  <defs><linearGradient id="rock" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8b7bb8"/><stop offset="1" stop-color="#3b2d63"/></linearGradient>
  <radialGradient id="comet"><stop offset="0" stop-color="#fff7cc"/><stop offset=".6" stop-color="#fb923c"/><stop offset="1" stop-color="#dc2626"/></radialGradient></defs>
  <ellipse cx="150" cy="248" rx="105" ry="13" fill="#000" opacity=".5"/>
  <path d="M58 150 L18 226 L66 238 L92 180Z" fill="url(#rock)" stroke="#c4b5fd" stroke-width="4"/>
  <path d="M242 150 L284 222 L236 238 L210 178Z" fill="url(#rock)" stroke="#c4b5fd" stroke-width="4"/>
  <path d="M76 244 L92 96 Q150 62 208 96 L226 244 Q150 224 76 244Z" fill="url(#rock)" stroke="#ddd6fe" stroke-width="5"/>
  <path d="M96 92 L70 34 L122 62Z M204 92 L232 30 L180 62Z" fill="#5b4a8a" stroke="#c4b5fd" stroke-width="4"/>
  <circle cx="150" cy="150" r="42" fill="url(#comet)" stroke="#fff" stroke-width="4"/>
  <text x="150" y="166" font-size="44" text-anchor="middle">☄</text>
  <circle cx="122" cy="98" r="9" fill="#fde047"/><circle cx="178" cy="98" r="9" fill="#fde047"/>
  <path d="M118 120 L142 112 M182 120 L158 112" stroke="#1e1b3a" stroke-width="7" stroke-linecap="round"/>
  <text x="34" y="70" font-size="34">🔥</text><text x="238" y="84" font-size="30">🔥</text>
  </svg>`;
}

function wolfArtSvg() {
  return `<svg width="300" height="262" viewBox="0 0 300 262">
  <defs><linearGradient id="neb" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#155e75"/><stop offset="1" stop-color="#312e81"/></linearGradient></defs>
  <ellipse cx="150" cy="248" rx="105" ry="13" fill="#000" opacity=".5"/>
  <path d="M236 150 Q292 118 282 58 Q252 104 214 116Z" fill="url(#neb)" stroke="#67e8f9" stroke-width="4"/>
  <path d="M52 244 L78 128 Q150 92 224 128 L248 244 Q150 222 52 244Z" fill="url(#neb)" stroke="#a5f3fc" stroke-width="5"/>
  <path d="M92 104 L74 34 L128 74Z M208 104 L228 32 L174 74Z" fill="#164e63" stroke="#67e8f9" stroke-width="4"/>
  <ellipse cx="150" cy="128" rx="62" ry="52" fill="#1e3a5f" stroke="#a5f3fc" stroke-width="4"/>
  <path d="M116 152 L150 196 L184 152 Q150 168 116 152Z" fill="#0f2440" stroke="#67e8f9" stroke-width="3"/>
  <path d="M126 158 L136 178 L146 160 M156 160 L166 178 L176 158" fill="#fff"/>
  <circle cx="122" cy="120" r="9" fill="#f0abfc"/><circle cx="178" cy="120" r="9" fill="#f0abfc"/>
  <circle cx="150" cy="150" r="8" fill="#111827"/>
  <text x="86" y="216" font-size="30">✦</text><text x="196" y="222" font-size="26">✦</text><text x="140" y="70" font-size="28">🌌</text>
  </svg>`;
}

function wraithArtSvg() {
  return `<svg width="300" height="262" viewBox="0 0 300 262">
  <ellipse cx="150" cy="248" rx="92" ry="12" fill="#000" opacity=".5"/>
  <path d="M76 244 Q62 120 104 62 Q150 30 196 62 Q238 120 224 244 L192 214 L164 246 L136 214 L108 246Z"
    fill="#1f1145" stroke="#a78bfa" stroke-width="5"/>
  <ellipse cx="150" cy="108" rx="46" ry="54" fill="#0b0620" stroke="#c4b5fd" stroke-width="4"/>
  <circle cx="132" cy="104" r="9" fill="#e879f9"/><circle cx="168" cy="104" r="9" fill="#e879f9"/>
  <path d="M128 142 Q150 128 172 142" stroke="#e879f9" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M84 150 L30 196 M216 150 L272 192" stroke="#7c3aed" stroke-width="17" stroke-linecap="round"/>
  <text x="22" y="216" font-size="38">🗡️</text><text x="242" y="212" font-size="38">🗡️</text>
  <text x="132" y="52" font-size="34">🌑</text>
  </svg>`;
}

function sentinelArtSvg() {
  return `<svg width="300" height="262" viewBox="0 0 300 262">
  <defs><linearGradient id="armor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#475569"/><stop offset="1" stop-color="#111827"/></linearGradient></defs>
  <ellipse cx="150" cy="248" rx="100" ry="13" fill="#000" opacity=".55"/>
  <circle cx="150" cy="66" r="46" fill="#f59e0b"/><circle cx="168" cy="58" r="40" fill="#111827"/>
  <path d="M72 244 L92 118 Q150 92 208 118 L228 244 Q150 224 72 244Z" fill="url(#armor)" stroke="#fbbf24" stroke-width="5"/>
  <circle cx="150" cy="168" r="30" fill="#f59e0b" stroke="#fff" stroke-width="4"/>
  <circle cx="160" cy="162" r="24" fill="#111827"/>
  <path d="M214 128 L268 40" stroke="#e5e7eb" stroke-width="13" stroke-linecap="round"/>
  <path d="M268 40 L284 14 L252 30Z" fill="#fde047"/>
  <path d="M86 132 L38 196 L78 226 L104 168Z" fill="#334155" stroke="#fbbf24" stroke-width="4"/>
  <text x="48" y="190" font-size="34">🌙</text>
  </svg>`;
}

function wardenArtSvg() {
  return `<svg width="320" height="268" viewBox="0 0 320 268">
  <defs><radialGradient id="sun"><stop offset="0" stop-color="#fff7cc"/><stop offset=".55" stop-color="#fb923c"/><stop offset="1" stop-color="#b91c1c"/></radialGradient>
  <linearGradient id="robe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f1d1d"/><stop offset="1" stop-color="#1c0a2e"/></linearGradient></defs>
  <ellipse cx="160" cy="254" rx="112" ry="13" fill="#000" opacity=".55"/>
  <g stroke="#fbbf24" stroke-width="9" stroke-linecap="round">
    <path d="M160 6 L160 34"/><path d="M84 26 L102 50"/><path d="M236 26 L218 50"/>
    <path d="M52 84 L82 94"/><path d="M268 84 L238 94"/></g>
  <circle cx="160" cy="92" r="58" fill="url(#sun)" stroke="#fff" stroke-width="5"/>
  <circle cx="138" cy="86" r="8" fill="#431407"/><circle cx="182" cy="86" r="8" fill="#431407"/>
  <path d="M132 116 Q160 132 188 116" stroke="#431407" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M84 254 L108 150 Q160 128 212 150 L238 254 Q160 232 84 254Z" fill="url(#robe)" stroke="#fb923c" stroke-width="5"/>
  <circle cx="160" cy="192" r="27" fill="url(#sun)" stroke="#fff" stroke-width="4"/>
  <text x="160" y="205" font-size="32" text-anchor="middle">☀</text>
  <path d="M104 168 L40 214 M216 168 L282 208" stroke="#991b1b" stroke-width="19" stroke-linecap="round"/>
  <text x="18" y="238" font-size="40">🔥</text><text x="262" y="234" font-size="40">🔥</text>
  </svg>`;
}

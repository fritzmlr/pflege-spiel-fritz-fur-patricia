/* Fritz: gezeichnete Figur (SVG), Kleidung, Mimik, Bewegung */
let svgNr = 0;
const dunkel = (hex, f = .82) => '#' + [1, 3, 5].map(i => Math.round(klemm(parseInt(hex.substr(i, 2), 16) * f, 0, 255)).toString(16).padStart(2, '0')).join('');
const hell = (hex, f = .3) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.substr(i, 2), 16); return Math.round(v + (255 - v) * f).toString(16).padStart(2, '0'); }).join('');
const HERZ = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${f}" d="M0 7C-12-1-8-11 0-5 8-11 12-1 0 7Z"/>`;
const PFOTE = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><ellipse cy="3" rx="5" ry="4"/><circle cx="-6" cy="-2" r="2.2"/><circle cx="-2.3" cy="-5" r="2.3"/><circle cx="2.3" cy="-5" r="2.3"/><circle cx="6" cy="-2" r="2.2"/></g>`;

const KOPF = 'M57 132C55 66 96 38 150 38S245 66 243 132C242 190 203 224 150 224S58 190 57 132Z';
const RUMPF = 'M108 222C124 214 176 214 192 222C200 252 199 284 196 312C180 320 120 320 104 312C101 284 100 252 108 222Z';

const Kleid = {
  beine(k) {
    const f = k ? k.farbe : '#5577a8', d = dunkel(f), art = k ? k.art : 'baggy', H = INHALT.aussehen.haut;
    const schuhe = c => `<path d="M100 377Q100 364 116 364H136Q141 364 141 372V380Q141 385 135 385H106Q100 385 100 377ZM200 377Q200 364 184 364H164Q159 364 159 372V380Q159 385 165 385H194Q200 385 200 377Z" fill="${c}"/><path d="M100 379H141V382Q141 386 136 386H105Q100 386 100 381ZM159 379H200V381Q200 386 195 386H164Q159 386 159 382Z" fill="#fff"/>`;
    if (art === 'shorts') return `<path d="M112 325H140V370H114ZM160 325H188L186 370H160Z" fill="${H}"/><path d="M113 352H140V368H114ZM160 352H187V368H160Z" fill="#fff"/>${schuhe('#2f7df0')}<path d="M104 300H196L200 342Q176 348 156 342L150 322L144 342Q124 348 100 342Z" fill="${f}"/><path d="M150 322L144 342Q124 348 100 342L101 334Q124 340 143 333Z" fill="${d}"/>`;
    const w = art === 'baggy' ? 9 : art === 'leinen' ? 3 : 0;
    const bein = `M104 300H196Q${200 + w} 340 ${197 + w} 372Q178 379 ${157 - w / 3} 372L150 330L${143 + w / 3} 372Q122 379 ${103 - w} 372Q${100 - w} 340 104 300Z`;
    return `${schuhe(art === 'leinen' ? '#8a5a3a' : '#f2f2f2')}<path d="${bein}" fill="${f}"/><path d="M150 330L${143 + w / 3} 372Q122 379 ${103 - w} 372L${102 - w} 362Q124 370 140 362L146 318Z" fill="${d}" opacity=".55"/>` +
      (art === 'jogger' ? `<path d="M101 366Q122 374 144 366V375Q122 381 101 374ZM156 366Q178 374 199 366V374Q178 381 156 375Z" fill="${d}"/><path d="M145 304Q143 316 146 322M155 304Q157 316 154 320" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>` : '') +
      (art === 'baggy' ? `<path d="M112 318Q122 326 128 312M188 318Q178 326 172 312" stroke="${d}" stroke-width="3" fill="none"/><path d="M150 304V326" stroke="${d}" stroke-width="3"/>` : '');
  },
  arm(k, seite) { // um die Schulter gezeichnet, wird gedreht
    const f = k ? k.farbe : '#3768d8', art = k ? k.art : 'hoodie', H = INHALT.aussehen.haut, lang = !['shirt', 'trikot', 'tank'].includes(art);
    const akz = art === 'trikot' && k.farbe2 ? `<path d="M0 26V31" stroke="${k.farbe2}" stroke-width="26"/>` : '';
    return `<path d="M0 6V62" stroke="${H}" stroke-width="19" stroke-linecap="round"/><circle cx="0" cy="68" r="12.5" fill="${H}"/><path d="M${seite * 7} 60Q${seite * 13} 64 ${seite * 9} 71" stroke="${INHALT.aussehen.hautSchatten}" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      (art === 'tank' ? '' : `<path d="M0 6V${lang ? 50 : 22}" stroke="${f}" stroke-width="25" stroke-linecap="${lang ? 'round' : 'butt'}"/><circle cy="6" r="12.5" fill="${f}"/>`) + akz +
      (lang ? `<path d="M0 50V57" stroke="${art === 'anzug' ? '#fff' : dunkel(f)}" stroke-width="24"/>` : '') +
      (art === 'pulli' && k.farbe2 !== f ? `<path d="M0 18V26M0 36V44" stroke="${k.farbe2}" stroke-width="25"/>` : '');
  },
  rumpf(k, id) {
    const f = k ? k.farbe : '#3768d8', d = dunkel(f), art = k ? k.art : 'hoodie', H = INHALT.aussehen.haut, f2 = k && k.farbe2;
    let s = `<clipPath id="r${id}"><path d="${RUMPF}"/></clipPath>`;
    if (art === 'tank') s += `<path d="${RUMPF}" fill="${H}"/><path d="M118 212L122 236Q108 244 103 262V318H197V262Q192 244 178 236L182 212H170Q150 240 130 212Z" fill="${f}" clip-path="url(#r${id})"/>`;
    else s += `<path d="${RUMPF}" fill="${f}"/>`;
    s += `<g clip-path="url(#r${id})">`;
    if (art === 'pulli' && f2 !== f) for (const y of [238, 262, 286]) s += `<path d="M95 ${y}Q150 ${y + 8} 205 ${y}V${y + 11}Q150 ${y + 19} 95 ${y + 11}Z" fill="${f2}"/>`;
    if (art === 'trikot') s += `<path d="M95 268Q150 280 205 268V282Q150 294 95 282Z" fill="${f2}"/>` + (k.nummer ? `<text x="150" y="266" text-anchor="middle" font-family="Grandstander,sans-serif" font-weight="800" font-size="32" fill="${f2}">${k.nummer}</text>` : `<path d="M150 214V268" stroke="${f2}" stroke-width="3"/>`);
    if (art === 'hemd') s += `<path d="M150 224V320" stroke="${d}" stroke-width="2.5"/>${[244, 264, 284, 303].map(y => `<circle cx="155" cy="${y}" r="2.6" fill="${dunkel(f, .65)}"/>`).join('')}<path d="M118 262H136V280Q127 286 118 280Z" fill="none" stroke="${d}" stroke-width="2.5"/>`;
    if (art === 'anzug') s += `<path d="M128 212L150 268L172 212Z" fill="#fff"/><path d="M145 232H155L158 262L150 272L142 262Z" fill="#c8302f"/><path d="M122 212L150 272V320H146L112 240ZM178 212L150 272L188 240Z" fill="${dunkel(f, .8)}"/><path d="M168 256H184L180 264L176 258L172 264Z" fill="#fff"/>`;
    s += `<path d="M95 296Q150 312 205 296V325H95Z" fill="${dunkel(art === 'tank' ? f : f, .86)}" opacity=".6"/><path d="M95 212H128Q108 262 116 325H95Z" fill="${d}" opacity=".45"/></g>`;
    if (art === 'hoodie') s += `<path d="M116 312L122 280H178L184 312Q150 320 116 312Z" fill="${d}" opacity=".75"/><path d="M108 226Q150 254 192 226Q190 212 172 210H128Q110 212 108 226Z" fill="${dunkel(f, .9)}"/><path d="M138 238V262M162 238V258" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`;
    if (art === 'hemd') s += `<path d="M124 214L140 238L150 224L160 238L176 214Q150 222 124 214Z" fill="${hell(f, .5)}" stroke="${d}" stroke-width="2"/>`;
    if (art === 'shirt' || art === 'pulli' || art === 'trikot') s += `<path d="M126 215Q150 236 174 215" fill="none" stroke="${art === 'trikot' ? f2 : d}" stroke-width="5"/>`;
    if (k && k.motiv === 'herz') s += HERZ(150, 262, 2.1, '#fff') + `<text x="150" y="298" text-anchor="middle" font-family="Grandstander,sans-serif" font-weight="800" font-size="15" fill="#fff">Patricia</text>`;
    if (k && k.motiv === 'hund') s += `<g transform="translate(150 268)"><ellipse rx="19" ry="17" fill="#f3dcb8"/><path d="M-17-10Q-28-6-25 10Q-16 10-13-4ZM17-10Q28-6 25 10Q16 10 13-4Z" fill="#a86f3f"/><circle cx="-7" cy="-2" r="2.6" fill="#222"/><circle cx="7" cy="-2" r="2.6" fill="#222"/><ellipse cy="5" rx="4" ry="3" fill="#222"/></g>`;
    return s;
  },
  hut(k) {
    const f = k.farbe, d = dunkel(f), h = hell(f);
    return {
      breit: () => `<ellipse cx="150" cy="80" rx="126" ry="24" fill="${d}"/><ellipse cx="150" cy="75" rx="126" ry="22" fill="${f}"/><path d="M82 74C82 24 106 6 150 10S218 24 218 74Q150 94 82 74Z" fill="${f}"/><path d="M82 74C82 24 104 8 134 9C108 26 106 56 110 82Q94 80 82 74Z" fill="${d}" opacity=".5"/><path d="M82 62Q150 82 218 62V75Q150 95 82 75Z" fill="${dunkel(f, .55)}"/>`,
      cap: () => `<path d="M62 88C62 34 100 14 150 14S238 34 238 88Q150 70 62 88Z" fill="${f}"/><path d="M62 88C62 40 92 18 132 15C104 34 98 60 98 81Q78 83 62 88Z" fill="${d}" opacity=".5"/><path d="M70 86Q150 58 230 86Q252 100 236 106Q150 78 64 106Q48 100 70 86Z" fill="${d}"/><circle cx="150" cy="15" r="6" fill="${d}"/>${PFOTE(150, 50, 1.6, '#fff')}`,
      beanie: () => `<path d="M58 92C56 32 98 8 150 8S244 32 242 92Z" fill="${f}"/><path d="M92 20Q82 56 84 90M122 10Q116 50 118 90M150 8V90M178 10Q184 50 182 90M208 20Q218 56 216 90" stroke="${d}" stroke-width="4" fill="none" opacity=".6"/><path d="M52 78Q150 58 248 78Q254 104 244 108Q150 88 56 108Q46 104 52 78Z" fill="${h}"/><circle cx="150" cy="6" r="17" fill="${h}"/>`,
      helm: () => `<path d="M58 90C52 34 98 10 150 10S248 34 242 90Q220 74 150 74T58 90Z" fill="${f}"/><path d="M58 90C52 40 88 16 126 12Q88 40 88 80Q70 84 58 90Z" fill="${d}" opacity=".5"/><path d="M112 22Q104 46 108 68L122 66Q118 42 124 18ZM144 14V65H156V14ZM188 22Q196 46 192 68L178 66Q182 42 176 18Z" fill="#1b2350"/><path d="M64 92Q62 170 128 216M236 92Q238 170 172 216" stroke="#1b2350" stroke-width="5" fill="none"/>`,
      koch: () => `<path d="M78 82V48C48 44 52 4 88 8C98-16 134-18 150-4C166-18 202-16 212 8C248 4 252 44 222 48V82Q150 64 78 82Z" fill="${f}"/><path d="M78 82V48C50 44 54 8 86 8Q84 40 98 48V76Z" fill="#cfd8ea"/><path d="M74 66Q150 46 226 66V90Q150 70 74 90Z" fill="#e8edf7"/>`,
      party: () => `<path d="M150-26L198 64Q150 82 102 64Z" fill="${f}"/><path d="M150-26L126 72Q112 70 102 64Z" fill="${d}" opacity=".6"/><path d="M136 0L166 6L172 16L130 10ZM120 32L184 40L190 50L114 42Z" fill="#ffd25e"/><circle cx="150" cy="-26" r="12" fill="#ffd25e"/>`,
      hund: () => `<path d="M76 58C48 40 26 70 36 124C44 142 66 130 74 100ZM224 58C252 40 274 70 264 124C256 142 234 130 226 100Z" fill="${f}"/><path d="M70 66C52 58 42 82 48 116C56 122 64 108 70 92ZM230 66C248 58 258 82 252 116C244 122 236 108 230 92Z" fill="#e9b6a2"/>`,
      krone: () => `<path d="M88 70L76 12L112 38L150-6L188 38L224 12L212 70Q150 88 88 70Z" fill="${f}"/><path d="M88 70L76 12L112 38L118 78Q100 76 88 70Z" fill="${d}" opacity=".6"/><path d="M87 58Q150 76 213 58V72Q150 90 87 72Z" fill="${h}"/><circle cx="150" cy="44" r="8" fill="#e24a6e"/><circle cx="110" cy="50" r="5" fill="#3768d8"/><circle cx="190" cy="50" r="5" fill="#3768d8"/>`,
    }[k.art]();
  },
  brille(k) {
    const f = k.farbe;
    return {
      schnell: () => `<path d="M54 128Q150 100 246 128L240 152Q214 176 178 170Q160 164 150 154Q140 164 122 170Q86 176 60 152Z" fill="${f}" opacity=".86"/><path d="M54 128Q150 100 246 128L244 136Q150 110 56 136Z" fill="#10214f"/><path d="M82 134L104 128L92 164L74 158ZM118 126L126 125L114 168L106 168Z" fill="#fff" opacity=".45"/>`,
      sonne: () => `<path d="M80 120H142Q144 166 112 166Q82 166 80 120ZM158 120H220Q218 166 188 166Q156 166 158 120Z" fill="${f}"/><path d="M58 126H84M142 126Q150 120 158 126M216 126H242" stroke="${f}" stroke-width="7" fill="none"/><path d="M92 126L108 126L96 152ZM170 126L186 126L174 152Z" fill="#fff" opacity=".28"/>`,
      rund: () => `<g fill="#fff" fill-opacity=".16" stroke="${f}" stroke-width="6"><circle cx="112" cy="140" r="31"/><circle cx="188" cy="140" r="31"/></g><path d="M143 136Q150 130 157 136M58 132L81 136M242 132L219 136" stroke="${f}" stroke-width="6" fill="none"/>`,
      herz: () => HERZ(112, 142, 4.2, f) + HERZ(188, 142, 4.2, f) + `<path d="M142 132H158M58 130L78 132M242 130L222 132" stroke="${f}" stroke-width="6"/><path d="M90 126L100 124L92 142ZM166 126L176 124L168 142Z" fill="#fff" opacity=".5"/>`,
      pixel: () => `<path fill="${f}" d="M56 122H244V134H236V142H228V150H220V158H172V150H164V142H156V134H144V142H136V150H128V158H90V150H82V142H74V134H56Z"/><path fill="#fff" d="M90 134H98V142H106V150H98V142H90ZM106 134H114V142H122V150H114V142H106ZM172 134H180V142H188V150H180V142H172ZM188 134H196V142H204V150H196V142H188Z"/>`,
    }[k.art]();
  },
};
function haareHinten() { const a = INHALT.aussehen; return a.frisur === 'kurz' ? '' : `<path d="M44 150C36 70 84 14 150 14S264 70 256 150Q248 176 236 170H64Q52 176 44 150Z" fill="${dunkel(a.haare, .8)}"/>`; }
function haareVorn(hut) {
  const a = INHALT.aussehen, f = a.haare, h = a.haareLicht;
  if (hut) return `<path d="M54 128C52 104 58 88 70 78L96 74Q84 98 68 104Q58 112 54 128ZM246 128C248 104 242 88 230 78L204 74Q216 98 232 104Q242 112 246 128Z" fill="${f}"/>`;
  if (a.frisur === 'kurz') return `<path d="M54 122C48 58 92 22 150 22S252 58 246 122Q240 96 226 84Q150 62 74 84Q60 96 54 122Z" fill="${f}"/><path d="M92 48Q126 30 168 34" stroke="${h}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (a.frisur === 'locken') { let s = ''; for (const [x, y, r] of [[64, 94, 24], [80, 62, 27], [112, 42, 28], [150, 34, 30], [190, 42, 28], [220, 62, 27], [236, 94, 24], [110, 72, 22], [150, 68, 22], [190, 72, 22]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`; return s + `<path d="M100 40Q110 30 122 36M140 26Q152 18 164 26M76 58Q82 46 92 48" stroke="${h}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
  return `<path d="M50 136C34 70 78 18 128 22C136 8 162 8 168 20C222 18 266 74 250 136C246 116 238 104 226 96C206 104 190 96 180 80C166 100 136 106 110 90C98 104 78 106 70 104C60 112 54 122 50 136Z" fill="${f}"/><path d="M50 136C34 70 78 18 128 22C92 40 72 70 70 104C60 112 54 122 50 136Z" fill="${dunkel(f, .85)}"/><path d="M116 44Q136 32 162 36M178 44Q206 54 218 76" stroke="${h}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
}
/* Mund: Formen und Sprechbewegung */
function mundBild(art, offen = 0, id = 0) {
  const L = '#7c2f2c', M = '#8f2a34', st = `fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"`;
  if (offen > .06) {
    const h = 8 + offen * 34, b = 24 - offen * 5;
    return `<path d="M${150 - b} 181Q150 ${175 - offen * 4} ${150 + b} 181Q${152 + b} ${184 + h} 150 ${184 + h}Q${148 - b} ${184 + h} ${150 - b} 181Z" fill="${M}"/><path d="M${152 - b} 181Q150 ${175 - offen * 4} ${148 + b} 181L${145 + b} 187H${155 - b}Z" fill="#fff"/>` + (offen > .3 ? `<ellipse cx="150" cy="${180 + h * .86}" rx="${b * .6}" ry="${h * .22}" fill="#e8707a"/>` : '');
  }
  return {
    lach: `<path d="M120 177Q150 185 180 177Q176 209 150 210Q124 209 120 177Z" fill="${M}"/><path d="M122 178Q150 186 178 178L175 187Q150 193 125 187Z" fill="#fff"/><path d="M134 203Q150 192 166 203Q158 210 150 210Q142 210 134 203Z" fill="#e8707a"/>`,
    froh: `<path d="M126 180Q150 202 174 180" ${st}/>`,
    klein: `<path d="M138 186Q150 192 162 186" ${st}/>`,
    traurig: `<path d="M128 196Q150 178 172 196" ${st}/>`,
    schmoll: `<path d="M132 192Q141 182 150 188Q159 182 168 192" ${st}/><path d="M140 201Q150 205 160 201" stroke="${INHALT.aussehen.hautSchatten}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    krank: `<path d="M124 191Q131 183 138 191T152 191T166 191T178 188" ${st}/>`,
    o: `<ellipse cx="150" cy="189" rx="10" ry="12" fill="${M}"/>`,
    schlaf: `<ellipse cx="150" cy="188" rx="8" ry="6" fill="${M}"/>`,
    kau: `<path d="M134 186Q150 194 166 186" ${st}/><ellipse cx="112" cy="182" rx="17" ry="13" fill="${INHALT.aussehen.hautSchatten}" opacity=".45"/>`,
    baeh: `<path d="M124 182Q150 188 176 182Q172 200 150 201Q128 200 124 182Z" fill="${M}"/><path d="M138 194Q138 220 150 220T162 194Z" fill="#e8707a"/><path d="M150 196V212" stroke="#c84e5c" stroke-width="3"/>`,
  }[art] || '';
}
const MIMIK = { // Mund, Lid (0 offen .. 1 zu), Unterlid, Brauen [Höhe, Drehung], Wangen
  gluecklich: ['lach', 0, .1, [0, 0], .75], froh: ['froh', .04, 0, [0, 0], .6], hungrig: ['klein', .05, 0, [-7, -13], .35], muede: ['klein', .52, .05, [3, -7], .3],
  dreckig: ['klein', .12, 0, [0, 6], .4], krank: ['krank', .42, .12, [-2, -14], .9], beleidigt: ['schmoll', .3, 0, [8, 17], .8], traurig: ['traurig', .16, 0, [-6, -15], .35],
  schlaeft: ['schlaf', 1, 0, [4, -3], .6], kraulen: ['froh', 1, .3, [-6, 0], 1], staunen: ['o', 0, 0, [-14, 0], .5], essen: ['kau', .2, .2, [-2, 0], .8], eklig: ['baeh', .5, .3, [6, 14], .4],
  frech: ['froh', .3, .2, [-3, 9], .7],
};
function augenBild(m, id) {
  const a = INHALT.aussehen, H = a.haut, auge = (cx, s) => {
    const lid = m[1], unten = m[2], top = 114, hoch = 52, y = top + hoch * lid;
    return `<clipPath id="a${id}${s}"><ellipse cx="${cx}" cy="140" rx="22" ry="26"/></clipPath><ellipse cx="${cx}" cy="140" rx="22" ry="26" fill="#fff"/><g clip-path="url(#a${id}${s})"><g class="pupille"><circle cx="${cx}" cy="142" r="14.5" fill="${a.augen}"/><circle cx="${cx}" cy="142" r="8.5" fill="#17182a"/><circle cx="${cx + 5}" cy="136" r="4.6" fill="#fff"/><circle cx="${cx - 5}" cy="148" r="2.3" fill="#fff" opacity=".8"/></g>` +
      `<rect class="lid" x="${cx - 26}" y="${top - 60}" width="52" height="60" fill="${dunkel(H, .965)}" data-y="${hoch * lid}" transform="translate(0 ${hoch * lid})"/>${unten ? `<ellipse cx="${cx}" cy="${168 + 14 - unten * 34}" rx="30" ry="14" fill="${H}"/>` : ''}</g>` +
      (lid >= .95 ? `<path d="M${cx - 22} ${unten > .2 ? 150 : 143}Q${cx} ${unten > .2 ? 126 : 158} ${cx + 22} ${unten > .2 ? 150 : 143}" fill="none" stroke="#4a2c22" stroke-width="5.5" stroke-linecap="round"/>` : `<path class="wimper" d="M${cx - 22} 134Q${cx - 18} 114 ${cx} 113Q${cx + 18} 114 ${cx + 22} 134" fill="none" stroke="#4a2c22" stroke-width="${lid > .3 ? 0 : 5}" stroke-linecap="round"/>` + (lid > .3 ? `<path d="M${cx - 21} ${y}H${cx + 21}" stroke="#4a2c22" stroke-width="5" stroke-linecap="round"/>` : ''));
  };
  return auge(112, 'l') + auge(188, 'r');
}
function brauenBild(m) { const [y, r] = m[3], f = dunkel(INHALT.aussehen.haare, .8); return `<g fill="none" stroke="${f}" stroke-width="8.5" stroke-linecap="round"><path d="M92 105Q111 95 130 103" transform="translate(0 ${y}) rotate(${r} 111 102)"/><path d="M208 105Q189 95 170 103" transform="translate(0 ${y}) rotate(${-r} 189 102)"/></g>`; }

/* Komplette Figur als SVG-Text. o: outfit, mimik, offen, arme:[l,r], dreck 0..1, krank, nurKopf */
function fritzSVG(o = {}) {
  const id = ++svgNr, a = INHALT.aussehen, of = o.outfit || Z.outfit, k = t => of[t] && kleidVon(of[t]), hut = k('hut'), br = k('brille'), m = MIMIK[o.mimik || 'gluecklich'], [al, ar] = o.arme || [16, -16];
  const flecken = o.dreck ? `<g class="dreck" fill="#7a5a38" opacity="${klemm(o.dreck, 0, 1) * .75}"><path d="M78 166Q92 154 104 166T96 186Q78 188 78 166ZM196 82Q214 74 220 90T204 104Q190 98 196 82Z"/><ellipse cx="206" cy="184" rx="15" ry="9" transform="rotate(-20 206 184)"/><path d="M122 262Q138 252 146 266T134 284Q118 282 122 262ZM170 292Q182 286 186 296T174 306Z"/><circle cx="122" cy="68" r="6"/><circle cx="176" cy="206" r="5"/></g>` : '';
  const kopf = `<g class="kopf"><g class="haarh">${haareHinten()}</g><ellipse cx="56" cy="142" rx="15" ry="20" fill="${a.haut}"/><ellipse cx="244" cy="142" rx="15" ry="20" fill="${a.haut}"/><path d="M50 134Q60 138 56 152M250 134Q240 138 244 152" stroke="${a.hautSchatten}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <clipPath id="k${id}"><path d="${KOPF}"/></clipPath><path d="${KOPF}" fill="${o.krank ? '#e4d29a' : a.haut}"/><g clip-path="url(#k${id})"><path d="M52 60H76Q64 160 122 230H52Z" fill="${a.hautSchatten}" opacity=".38"/>${a.bart ? `<path d="M56 164Q84 176 116 168Q150 160 184 168Q216 176 244 164V230H56Z" fill="${a.haare}" opacity=".22"/>` : ''}</g>
    <g class="wangen" fill="${o.krank ? '#e98a4e' : '#ef7f6c'}" opacity="${m[4] * .55}"><ellipse cx="84" cy="176" rx="16" ry="10"/><ellipse cx="216" cy="176" rx="16" ry="10"/></g>
    <g class="augen">${augenBild(m, id)}</g><path d="M144 160Q150 168 157 160" fill="none" stroke="${a.hautSchatten}" stroke-width="5.5" stroke-linecap="round"/><g class="mund">${mundBild(m[0], o.offen || 0)}</g>${flecken && o.nurKopf ? flecken : ''}
    ${br ? Kleid.brille(br) : ''}<g class="brauen">${brauenBild(m)}</g>${haareVorn(hut && !['krone', 'party', 'hund'].includes(hut.art))}${hut ? `<g class="hut">${Kleid.hut(hut)}</g>` : ''}</g>`;
  const arm = (x, w, s, c) => `<g class="arm ${c}" transform="translate(${x} 228) rotate(${w})">${Kleid.arm(k('oben'), s)}</g>`;
  const innen = o.nurKopf ? kopf : `<ellipse class="schatten" cx="150" cy="386" rx="78" ry="11" fill="#1b2350" opacity=".18"/><g class="koerper">${Kleid.beine(k('unten'))}${arm(110, al, 1, 'l')}${arm(190, ar, -1, 'r')}<path d="M134 204H166V228Q150 238 134 228Z" fill="${a.hautSchatten}"/>${Kleid.rumpf(k('oben'), id)}${kopf}${flecken}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="fritz" viewBox="${o.box || (o.nurKopf ? '20 -44 260 276' : '-10 -44 320 444')}" ${o.w ? `width="${o.w}" height="${o.h}"` : ''}>${innen}</svg>`;
}
/* SVG als Bild für die Minispiele: einmal gerastert, damit es flüssig bleibt */
const bildSpeicher = {};
function svgBild(svg, w, h, name) {
  const key = name || w + 'x' + h + svg; if (bildSpeicher[key]) return bildSpeicher[key];
  const f = Math.min(3, (devicePixelRatio || 1) * 1.2), c = document.createElement('canvas'), i = new Image(); c.width = Math.ceil(w * f); c.height = Math.ceil(h * f);
  i.onload = () => { c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); c.fertig = true; };
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/<svg([^>]*?)>/, (x, t) => `<svg${t.replace(/ (width|height|class|xmlns)="[^"]*"/g, '')} xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}">`));
  return bildSpeicher[key] = c;
}
const male = (c, img, x, y, w, h) => { if (img && img.fertig) c.drawImage(img, x, y, w, h); };

/* ---------- Die lebendige Figur auf der Bühne ---------- */
const Fritz = {
  mimik: 'gluecklich', kurz: null, blick: [0, 0], blickZiel: [0, 0], offen: 0, huepf: 0, dreh: 0, quetsch: 0, arme: [16, -16], armZiel: null, t: 0, blinz: 2,
  bauen() {
    const m = stimmung();
    this.wurzel = $('#fritz'); this.wurzel.innerHTML = fritzSVG({ mimik: this.jetzt(), dreck: klemm((62 - Z.w.sauber) / 50, 0, 1), krank: Z.krank });
    const s = this.wurzel.firstElementChild;
    this.t_ = { svg: s, koerper: $('.koerper', s), kopf: $('.kopf', s), augen: $('.augen', s), mund: $('.mund', s), brauen: $('.brauen', s), wangen: $('.wangen', s), l: $('.arm.l', s), r: $('.arm.r', s) };
    this.gemalt = this.jetzt(); this.stand = this.standKey(); this.pup();
  },
  standKey: () => JSON.stringify(Z.outfit) + Z.krank + Math.round(klemm((62 - Z.w.sauber) / 50, 0, 1) * 8),
  pup() { this.p = [...this.t_.augen.querySelectorAll('.pupille')]; this.lider = [...this.t_.augen.querySelectorAll('.lid')]; this.mundWar = null; },
  jetzt() { if (this.kurz && this.kurz.bis > performance.now()) return this.kurz.m; const s = stimmung(); return s === 'schlaeft' && this.wachBis > performance.now() ? 'muede' : s; },
  zeig(m, ms = 1500) { this.kurz = { m, bis: performance.now() + ms }; },
  gesicht(m) {
    const x = MIMIK[m]; this.t_.augen.innerHTML = augenBild(x, 'L' + (++svgNr)); this.t_.brauen.innerHTML = brauenBild(x); this.t_.wangen.setAttribute('opacity', x[4] * .55); this.gemalt = m; this.pup();
  },
  hops(v = 7) { if (this.huepf === 0) this.v = v; }, v: 0,
  bild(dt) {
    if (!this.t_) return; this.t += dt; const t = this.t, m = this.jetzt(), M = MIMIK[m];
    if (this.stand !== this.standKey()) this.bauen();
    if (m !== this.gemalt) this.gesicht(m);
    // Blick folgt dem Finger, sonst schaut er gelegentlich herum
    if (!this.finger && t > (this.schau || 0)) { this.schau = t + zufall(1.4, 4); this.blickZiel = Math.random() < .45 ? [0, 0] : [zufall(-5, 5), zufall(-3, 3)]; }
    for (const i of [0, 1]) this.blick[i] = lerp(this.blick[i], this.blickZiel[i], 1 - Math.pow(.0005, dt));
    for (const p of this.p) p.setAttribute('transform', `translate(${this.blick[0].toFixed(2)} ${this.blick[1].toFixed(2)})`);
    // Blinzeln
    this.blinz -= dt; if (this.blinz < 0) this.blinz = zufall(1.8, 5);
    const zu = this.blinz < .13 ? Math.sin(this.blinz / .13 * Math.PI) : 0;
    if (M[1] < .95) for (const l of this.lider) l.setAttribute('transform', `translate(0 ${Math.max(+l.dataset.y, zu * 52)})`);
    // Mund: Sprache > Füttern > Mimik
    const laut = Ton.mund(), ziel = this.schnappt ? 1 : laut > .05 ? .2 + laut * .75 : 0; this.offen = lerp(this.offen, ziel, .4); if (this.offen < .05) this.offen = 0;
    const kau = m === 'essen' ? Math.sin(t * 17) > 0 : 0, mk = M[0] + this.offen.toFixed(2) + kau;
    if (mk !== this.mundWar) { this.t_.mund.innerHTML = mundBild(M[0], this.offen); this.t_.mund.setAttribute('transform', kau ? 'translate(0 3)' : ''); this.mundWar = mk; }
    // Körper
    if (this.v || this.huepf) { this.huepf += this.v * 60 * dt; this.v -= 30 * dt; if (this.huepf <= 0) { this.huepf = 0; if (Math.abs(this.v) > 2) this.quetsch = .1; this.v = 0; } }
    this.quetsch = lerp(this.quetsch, 0, 1 - Math.pow(.002, dt));
    const ruhig = m === 'schlaeft' ? 1.3 : m === 'muede' || m === 'krank' ? 1.9 : 2.8, atem = Math.sin(t * ruhig) * .011, zitter = m === 'krank' ? Math.sin(t * 34) * .7 : 0;
    const q = this.quetsch + atem; this.dreh = lerp(this.dreh, this.drehZiel || 0, .12);
    this.t_.koerper.setAttribute('transform', `translate(${(150 + zitter).toFixed(2)} ${(384 - this.huepf).toFixed(2)}) scale(${(1 + q).toFixed(4)} ${(1 - q).toFixed(4)}) translate(-150 -384)`);
    const kopfW = this.dreh + Math.sin(t * ruhig * .5) * (m === 'gluecklich' ? 2 : 1) + (m === 'muede' ? 5 + Math.sin(t * .9) * 4 : m === 'schlaeft' ? 9 : m === 'beleidigt' ? -6 : 0) + this.blick[0] * .35;
    this.t_.kopf.setAttribute('transform', `rotate(${kopfW.toFixed(2)} 150 214) translate(0 ${(Math.sin(t * ruhig - .6) * 1.6 + this.blick[1] * .3).toFixed(2)})`);
    const z = this.armZiel && this.armBis > performance.now() ? this.armZiel : { beleidigt: [-34, 34], hungrig: [-26, 26], krank: [6, -6], gluecklich: [17 + Math.sin(t * 2.8) * 4, -17 - Math.sin(t * 2.8) * 4], traurig: [4, -4] }[m] || [13, -13];
    this.arme = this.arme.map((x, i) => lerp(x, z[i], .16));
    this.t_.l.setAttribute('transform', `translate(110 228) rotate(${this.arme[0].toFixed(1)})`); this.t_.r.setAttribute('transform', `translate(190 228) rotate(${this.arme[1].toFixed(1)})`);
  },
  jubel(ms = 1300) { this.armZiel = [150, -150]; this.armBis = performance.now() + ms; this.zeig('gluecklich', ms); this.hops(8); },
  schauZu(x, y) { const r = this.wurzel.getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * .4), d = Math.hypot(dx, dy) || 1, s = Math.min(1, d / 90); this.blickZiel = [dx / d * 8 * s, dy / d * 9 * s]; },
  mundPunkt() { const r = this.wurzel.getBoundingClientRect(); return [r.left + r.width * .5, r.top + r.height * (185 + 44) / 444]; },
};

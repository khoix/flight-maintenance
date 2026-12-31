// Draws the jets as SVG. web/images.js turns them into the sprite sheet web/jets.webp.
// The shape is an F-16's from above, in metres from the nose, mapped so a jet is 2 units long, nose up, with 0,0 in the middle.
const M = 7.53, P = (x, y) => [x / M, (y - M) / M];
const f = n => +n.toFixed(4);
const path = (pts, close = true) => 'M' + pts.map(([x, y]) => P(x, y).map(f).join(' ')).join('L') + (close ? 'Z' : '');
const mirror = pts => pts.map(([x, y]) => [-x, y]);
const both = (pts, attrs, close = true) => `<path d="${path(pts, close)}" ${attrs}/><path d="${path(mirror(pts), close)}" ${attrs}/>`;
const sym = half => [...half, ...mirror(half).reverse()];
// Smooth closed curve through symmetric points.
const curve = pts => { const p = pts.map(([x, y]) => P(x, y)), n = p.length; let d = `M${p[0].map(f).join(' ')}`; for (let i = 0; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n]; d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d + 'Z'; };
const L = m => f(m / M);

const FUS = [[0, 0.55], [.17, 1.0], [.33, 1.7], [.46, 2.5], [.55, 3.4], [.62, 4.4], [.7, 5.6], [.78, 7], [.82, 9], [.8, 11], [.74, 12.6], [.66, 13.5]];
const STRAKE = [[.5, 3.75], [.62, 4.35], [.85, 5.15], [1.12, 5.9], [1.28, 6.55], [1.28, 11.0], [.6, 11.0]];
const WING = [[1.0, 6.25], [4.62, 9.62], [4.62, 10.78], [1.0, 11.02]];
const SHELF = [[.7, 10.8], [1.24, 11.0], [1.2, 12.6], [1.12, 14.15], [.72, 14.15]];
const STAB = [[1.12, 12.25], [2.86, 13.78], [2.86, 14.55], [2.5, 14.9], [1.16, 14.72]];
const NOZ = [[.62, 13.35], [.6, 14.0], [.5, 14.85], [0, 14.9]];
const CAN = [[0, 2.55], [.24, 2.8], [.37, 3.3], [.43, 4.0], [.42, 4.7], [.32, 5.5], [.14, 6.2], [0, 6.4]];
const silhouette = a => `<path d="${path(sym(FUS))}" ${a}/>` + both(STRAKE, a) + both(WING, a) + both(SHELF, a) + both(STAB, a) + `<path d="${path(sym(NOZ))}" ${a}/>` + both([[4.6, 9.1], [4.72, 9.1], [4.72, 11.3], [4.6, 11.3]], a);

let uid = 0;
function missile(x, y0, y1, r) {
  const s = Math.sign(x) || 1, id = 'm' + (++uid);
  const body = `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#fdfdf8"/><stop offset=".45" stop-color="#e4e5e0"/><stop offset="1" stop-color="#8e9596"/></linearGradient>`;
  const fill = `url(#${id})`, fin = '#b9bfc0';
  return `${body}<path d="${path([[x - r, y0 + .35], [x, y0], [x + r, y0 + .35], [x + r, y1], [x - r, y1]])}" fill="${fill}" stroke="#4b555c" stroke-width="${L(.03)}"/>`
    + `<path d="${path([[x - r, y1 - .55], [x - r * 3, y1 - .15], [x - r * 3, y1], [x + r * 3, y1], [x + r * 3, y1 - .15], [x + r, y1 - .55]])}" fill="${fin}"/><path d="${path([[x - r, y0 + .7], [x - r * 2.6, y0 + 1.0], [x + r * 2.6, y0 + 1.0], [x + r, y0 + .7]])}" fill="${fin}"/>`
    + `<path d="${path([[x - r, y0 + 1.25], [x + r, y0 + 1.25]], false)}" stroke="#d9a520" stroke-width="${L(.09)}"/>`;
}
function bomb(x, y0, y1, r) {
  const id = 'b' + (++uid);
  const g = `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#8fa07a"/><stop offset=".4" stop-color="#5f7350"/><stop offset="1" stop-color="#2f3b28"/></linearGradient>`;
  return `${g}<path d="${curve([[x, y0], [x + r, y0 + .7], [x + r, y1 - .8], [x + r * .5, y1], [x - r * .5, y1], [x - r, y1 - .8], [x - r, y0 + .7]])}" fill="url(#${id})" stroke="#2c3626" stroke-width="${L(.04)}"/>`
    + `<path d="${path([[x - r * .5, y1 - .55], [x - r * 1.5, y1 - .1], [x - r * 1.5, y1 + .12], [x + r * 1.5, y1 + .12], [x + r * 1.5, y1 - .1], [x + r * .5, y1 - .55]])}" fill="#475a3c"/>` + `<path d="${path([[x - r * .85, y0 + .55], [x + r * .85, y0 + .55]], false)}" stroke="#e0b92e" stroke-width="${L(.1)}"/>`;
}
function tank(x) {
  const id = 't' + (++uid);
  const g = `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#d3dbe0"/><stop offset=".4" stop-color="#a5b0b7"/><stop offset="1" stop-color="#5d6971"/></linearGradient>`;
  return `${g}<path d="${curve([[x, 5.2], [x + .3, 6.4], [x + .34, 8], [x + .3, 9.8], [x + .06, 11.9], [x - .06, 11.9], [x - .3, 9.8], [x - .34, 8], [x - .3, 6.4]])}" fill="url(#${id})" stroke="#4b555c" stroke-width="${L(.04)}"/>` + `<path d="${path([[x - .33, 7.2], [x + .33, 7.2]], false)}" stroke="#77838b" stroke-width="${L(.04)}"/><path d="${path([[x - .31, 9.4], [x + .31, 9.4]], false)}" stroke="#77838b" stroke-width="${L(.04)}"/>`;
}
// Weapons are drawn bigger than life and further forward. At real size nobody could tell the missions apart on a phone.
function stores(fit) {
  const rail = s => `<path d="${path([[s * 4.6, 9.2], [s * 4.76, 9.2], [s * 4.76, 11.2], [s * 4.6, 11.2]])}" fill="#59656d"/>`;
  let under = '', tip = rail(1) + rail(-1);
  for (const s of [1, -1]) {
    if (fit === 'air') { tip += missile(s * 4.95, 6.7, 11.7, .22); under += missile(s * 3.35, 5.7, 10.4, .22); }
    if (fit === 'tanks' || fit === 'armed') under += `<g transform="translate(${f(s * .06)} -.02) scale(1.12 1)">${tank(s * 1.95)}</g>`;
    if (fit === 'armed') under += bomb(s * 3.5, 6.2, 10.9, .5);
  }
  return { under, tip };
}
function canopy() {
  const c = curve([...CAN, ...mirror(CAN).slice(1, -1).reverse()]), id = 'c' + (++uid);
  const seat = `<path d="${path([[-.17, 4.35], [.17, 4.35], [.15, 5.15], [-.15, 5.15]])}" fill="#3a3f3a"/><circle cx="0" cy="${P(0, 4.45)[1]}" r="${L(.15)}" fill="#c9ccc8"/><path d="${path([[-.2, 3.45], [.2, 3.45], [.16, 3.75], [-.16, 3.75]])}" fill="#11181d"/>`;
  const glass = `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#e9d9a4" stop-opacity=".75"/><stop offset=".35" stop-color="#8a7a45" stop-opacity=".35"/><stop offset="1" stop-color="#0c1216" stop-opacity=".65"/></linearGradient>`;
  return `<path d="${c}" fill="#1a242c"/>${seat}${glass}<path d="${c}" fill="url(#${id})" stroke="#49545c" stroke-width="${L(.07)}"/>`
    + `<path d="${path([[-.4, 5.1], [.4, 5.1]], false)}" stroke="#5c6870" stroke-width="${L(.08)}"/><path d="${curve([[-.27, 3.2], [-.17, 2.95], [-.19, 4.3], [-.31, 4.4]])}" fill="#fffbe6" opacity=".75"/>`;
}
// The shadow is its own sprite, because it falls the same way however the jet turns.
function shadow() {
  return `<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".035"/></filter><g filter="url(#soft)">${silhouette('fill="#0b1117"')}</g>`;
}
function jet(fit) {
  const id = 'j' + (++uid), E = `stroke="#38434b" stroke-width="${L(.035)}" stroke-linejoin="round"`, dark = '#6d7a85';
  const { under, tip } = stores(fit);
  const pl = (pts, o = .55, w = .035, c = '#3f4b54') => both(pts, `fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${L(w)}"`, false);
  const cl = (pts, o = .55, w = .035, c = '#3f4b54') => `<path d="${path(pts, false)}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${L(w)}"/>`;
  let o = `<g><defs><clipPath id="${id}w"><path d="${path(WING)}"/><path d="${path(mirror(WING))}"/></clipPath>
    <linearGradient id="${id}f" x1="0" x2="1"><stop offset="0" stop-color="#6f7c86"/><stop offset=".28" stop-color="#c3cdd4"/><stop offset=".5" stop-color="#a3afb8"/><stop offset=".78" stop-color="#7a8791"/><stop offset="1" stop-color="#48545d"/></linearGradient>
    <linearGradient id="${id}wl" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f9ba5"/><stop offset=".6" stop-color="#b2bdc5"/><stop offset="1" stop-color="#9aa6af"/></linearGradient>
    <linearGradient id="${id}wr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d7a84"/><stop offset=".5" stop-color="#93a0a9"/><stop offset="1" stop-color="#7d8a94"/></linearGradient>
    <radialGradient id="${id}n"><stop offset="0" stop-color="#0c0f11"/><stop offset=".55" stop-color="#2d3236"/><stop offset="1" stop-color="#747b80"/></radialGradient>
    <filter id="${id}t" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".022"/></filter></defs>`;
  o += under;
  // Tail first, then wings, then the body over the top.
  const wl = `url(#${id}wl)`, wr = `url(#${id}wr)`;
  const side = (pts, a = '') => `<path d="${path(mirror(pts))}" fill="${wl}" ${E} ${a}/><path d="${path(pts)}" fill="${wr}" ${E} ${a}/>`;
  o += side(STAB) + side(WING);
  // A darker centre with a soft edge, like the real two-tone grey.
  o += `<g clip-path="url(#${id}w)"><path d="${path(sym([[0, 5], [1.9, 7.0], [2.35, 8.3], [2.1, 9.6], [2.6, 11.2]]))}" fill="${dark}" opacity=".55" filter="url(#${id}t)"/></g>`;
  o += pl([[1.28, 6.95], [4.5, 9.9]], .6) + pl([[1.3, 9.75], [3.45, 9.95], [3.5, 10.86]], .8, .05) + pl([[2.2, 7.7], [2.2, 9.83]], .3) + pl([[3.2, 8.6], [3.2, 9.93]], .3) + pl([[1.4, 8.4], [4.0, 9.35]], .25) + pl([[3.9, 9.2], [3.9, 10.8]], .3);
  o += pl([[1.5, 13.1], [2.6, 14.0]], .35) + pl([[1.9, 12.95], [1.9, 14.8]], .25);
  o += `<rect x="${L(4.2)}" y="${P(0, 9.75)[1]}" width="${L(.1)}" height="${L(.7)}" fill="#dfe8b0"/><rect x="${L(-4.3)}" y="${P(0, 9.75)[1]}" width="${L(.1)}" height="${L(.7)}" fill="#dfe8b0"/>`;
  o += `<circle cx="${L(4.56)}" cy="${P(0, 9.72)[1]}" r="${L(.08)}" fill="#3fd07a"/><circle cx="${L(-4.56)}" cy="${P(0, 9.72)[1]}" r="${L(.08)}" fill="#f0503c"/>`;
  o += side(STRAKE) + side(SHELF);
  o += both([[1.3, 6.5], [1.3, 11], [1.62, 11], [1.62, 6.85]], `fill="#1c262d" opacity=".35" filter="url(#${id}t)"`);
  o += `<path d="${path(sym(NOZ))}" fill="url(#${id}n)" ${E}/>`;
  for (const x of [-.4, -.24, -.08, .08, .24, .4]) o += cl([[x * 1.25, 13.5], [x, 14.85]], .8, .04, '#8b9296');
  o += `<ellipse cx="0" cy="${P(0, 14.8)[1]}" rx="${L(.42)}" ry="${L(.12)}" fill="#14181b"/>`;
  o += `<path d="${curve([...FUS, ...mirror(FUS).slice(1).reverse()])}" fill="url(#${id}f)" ${E}/>`;
  o += `<path d="${path(sym([[0, .55], [.17, 1.0], [.33, 1.7], [.42, 2.2]]))}" fill="#56626b" opacity=".55"/><path d="${path([[0, 0], [0, .6]], false)}" stroke="#3b454c" stroke-width="${L(.07)}"/>`;
  o += cl([[-.44, 2.35], [.44, 2.35]], .7) + cl([[-.78, 7.1], [.78, 7.1]], .5) + cl([[-.82, 9.2], [.82, 9.2]], .5) + cl([[-.8, 11.1], [.8, 11.1]], .6) + cl([[-.72, 12.8], [.72, 12.8]], .6) + pl([[.5, 6.6], [.55, 12.8]], .35) + pl([[.95, 5.8], [1.05, 10.9]], .35) + pl([[.62, 7.1], [1.25, 7.1]], .35) + pl([[.72, 12.7], [1.18, 12.7]], .7, .05) + pl([[.92, 12.7], [.92, 14.1]], .5);
  // Refuelling door, vents, gun port and warning marks.
  o += `<rect x="${L(-.2)}" y="${P(0, 7.35)[1]}" width="${L(.4)}" height="${L(.75)}" rx=".01" fill="none" stroke="#e8ecee" stroke-opacity=".8" stroke-width="${L(.05)}"/><rect x="${L(.28)}" y="${P(0, 8.3)[1]}" width="${L(.25)}" height="${L(.5)}" fill="#3f4a52" opacity=".7"/><rect x="${L(-.53)}" y="${P(0, 8.3)[1]}" width="${L(.25)}" height="${L(.5)}" fill="#3f4a52" opacity=".7"/>`;
  o += `<ellipse cx="${L(-.86)}" cy="${P(0, 5.55)[1]}" rx="${L(.07)}" ry="${L(.32)}" fill="#22292e"/><path d="${path([[-.92, 4.2], [-.82, 5.2]], false)}" stroke="#4a545b" stroke-width="${L(.1)}" opacity=".4"/>`;
  o += both([[.2, 11.75], [.6, 11.75]], `stroke="#c8402f" stroke-width="${L(.06)}" opacity=".8"`, false);
  o += canopy();
  // The fin, edge on, with a squadron stripe on the cap.
  o += `<path d="${path([[.02, 9.8], [.16, 10.4], [.5, 14.2], [.12, 14.4]])}" fill="#10181d" opacity=".4" filter="url(#${id}t)"/>`;
  o += `<path d="${path(sym([[0, 9.6], [.06, 10.3], [.1, 12], [.11, 14.3], [.05, 14.75]]))}" fill="#c5ced4" stroke="#38434b" stroke-width="${L(.04)}"/>`;
  o += `<path d="${path(sym([[.1, 12.9], [.11, 13.7]]))}" fill="#d3f03f"/>`;
  o += `<path d="${path([[-.42, 6.6], [-.3, 6.6], [-.38, 12.6], [-.5, 12.6]])}" fill="#fff" opacity=".28" filter="url(#${id}t)"/>` + `<path d="${path([[-1.02, 6.3], [-4.6, 9.66], [-4.6, 9.76], [-1.02, 6.45]])}" fill="#fff" opacity=".45"/>`;
  return o + tip + '</g>';
}
// The sheet, left to right: the shadow, then clean, air-to-air, tanks only, and tanks with bombs.
const HALF_W = .9, HALF_H = 1.15, KINDS = ['shadow', 'clean', 'air', 'tanks', 'armed'];
function sheet(scale) {
  const w = Math.round(HALF_W * 2 * scale), h = Math.round(HALF_H * 2 * scale);
  const cells = KINDS.map((k, i) => `<g transform="translate(${(i + .5) * w} ${h / 2}) scale(${scale})">${k === 'shadow' ? shadow() : jet(k)}</g>`).join('');
  return { width: w * KINDS.length, height: h, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w * KINDS.length}" height="${h}">${cells}</svg>` };
}
module.exports = { sheet };

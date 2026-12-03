// Pip: original chibi fox. viewBox -150..150 x -190..150; feet at y=150.
var FOX_INK = "#1b1a18", FOX_OR = "#e8772e", FOX_CR = "#fff4e0", FOX_DK = "#3a2418";
function foxSVG(o) {
  o = o || {};
  var I = FOX_INK, O = FOX_OR, C = FOX_CR, D = FOX_DK;
  var ry = o.squint ? 10 : 24;
  var s = '<svg viewBox="-150 -190 300 340">';
  s += '<g class="tail"><path d="M70 90 C150 110 170 40 130 20 C120 40 110 60 90 70 Z" fill="' + O + '" stroke="' + I + '" stroke-width="6" stroke-linejoin="round"/><circle cx="136" cy="36" r="16" fill="' + C + '" stroke="' + I + '" stroke-width="4"/></g>';
  s += '<ellipse cx="-40" cy="142" rx="30" ry="20" fill="' + D + '" stroke="' + I + '" stroke-width="6"/><ellipse cx="40" cy="142" rx="30" ry="20" fill="' + D + '" stroke="' + I + '" stroke-width="6"/>';
  s += '<ellipse cx="0" cy="70" rx="88" ry="74" fill="' + O + '" stroke="' + I + '" stroke-width="7"/>';
  s += '<ellipse cx="0" cy="92" rx="52" ry="50" fill="' + C + '"/>';
  s += '<g class="armL"><path d="M-82 40 L-124 92" stroke="' + O + '" stroke-width="24" stroke-linecap="round"/><circle cx="-124" cy="96" r="20" fill="' + C + '" stroke="' + I + '" stroke-width="6"/></g>';
  s += '<g class="armR"><path d="M82 40 L124 92" stroke="' + O + '" stroke-width="24" stroke-linecap="round"/><circle cx="124" cy="96" r="20" fill="' + C + '" stroke="' + I + '" stroke-width="6"/>';
  if (o.flash) s += '<g transform="translate(124 96) rotate(-30)"><rect x="-4" y="-12" width="76" height="24" rx="8" fill="#2a2a30" stroke="' + I + '" stroke-width="4"/><rect x="66" y="-18" width="22" height="36" rx="6" fill="#c8c8d0" stroke="' + I + '" stroke-width="4"/></g>';
  if (o.sandwich) s += '<g transform="translate(128 84)"><polygon points="-34,22 34,22 0,-24" fill="#f2c46a" stroke="' + I + '" stroke-width="5" stroke-linejoin="round"/><path d="M-20 4 L20 4" stroke="#7fb24a" stroke-width="6" stroke-linecap="round"/></g>';
  s += '</g>';
  s += '<g class="head">';
  s += '<path d="M-84 -84 L-96 -190 L-16 -120 Z" fill="' + O + '" stroke="' + I + '" stroke-width="6" stroke-linejoin="round"/><path d="M-76 -100 L-84 -166 L-30 -116 Z" fill="' + D + '"/>';
  s += '<path d="M84 -84 L96 -190 L16 -120 Z" fill="' + O + '" stroke="' + I + '" stroke-width="6" stroke-linejoin="round"/><path d="M76 -100 L84 -166 L30 -116 Z" fill="' + D + '"/>';
  s += '<circle cx="0" cy="-30" r="104" fill="' + O + '" stroke="' + I + '" stroke-width="7"/>';
  s += '<ellipse cx="0" cy="30" rx="78" ry="58" fill="' + C + '"/>';
  s += '<ellipse cx="-72" cy="8" rx="16" ry="10" fill="#ff8a8a" opacity="0.6"/><ellipse cx="72" cy="8" rx="16" ry="10" fill="#ff8a8a" opacity="0.6"/>';
  s += '<g class="eyes"><ellipse cx="-40" cy="-30" rx="18" ry="' + ry + '" fill="' + I + '"/><ellipse cx="40" cy="-30" rx="18" ry="' + ry + '" fill="' + I + '"/>';
  s += '<circle cx="-34" cy="-38" r="7" fill="#fff"/><circle cx="46" cy="-38" r="7" fill="#fff"/></g>';
  s += '<ellipse cx="0" cy="8" rx="12" ry="9" fill="' + I + '"/>';
  if (o.mouth === "open") s += '<ellipse cx="0" cy="34" rx="14" ry="16" fill="' + I + '"/><ellipse cx="0" cy="44" rx="8" ry="6" fill="#ff8a8a"/>';
  else s += '<path d="M-14 28 Q0 40 14 28" stroke="' + I + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
  s += '</g></svg>';
  return s;
}
function foxInit(id, o) {
  var el = document.getElementById(id);
  el.innerHTML = foxSVG(o);
  gsap.set(el.querySelector(".armL"), { svgOrigin: "-82 40" });
  gsap.set(el.querySelector(".armR"), { svgOrigin: "82 40" });
  gsap.set(el.querySelector(".head"), { svgOrigin: "0 -30" });
  gsap.set(el.querySelector(".eyes"), { svgOrigin: "0 -30" });
}
function foxBlink(tl, id, t) {
  tl.fromTo("#" + id + " .eyes", { scaleY: 1 }, { scaleY: 0.1, duration: 0.07, yoyo: true, repeat: 1 }, t);
}

// SVG Cat Renderer — anime/chibi style cat with organic curves
import { SIZE_PARAMS, COAT_TYPES, COAT_COLORS, EYE_COLORS, BEAN_COLORS, WHISKER_LENGTHS } from './cat-traits.js';

// Unique ID counter for SVG defs (gradients, clip paths) to avoid collisions
let uid = 0;
function nextId(prefix) { return `${prefix}_${++uid}`; }

const VW = 400, VH = 500;
const CX = 200;

// Size presets define the chibi proportions
const BODY_PRESETS = {
  small:  { headR: 62, bodyW: 80,  bodyH: 70,  neckY: 8,  chonk: 1.0, pawSize: 0.85, tailThick: 10 },
  medium: { headR: 68, bodyW: 95,  bodyH: 82,  neckY: 6,  chonk: 1.0, pawSize: 1.0,  tailThick: 12 },
  large:  { headR: 74, bodyW: 110, bodyH: 95,  neckY: 4,  chonk: 1.0, pawSize: 1.1,  tailThick: 14 },
  chonk:  { headR: 70, bodyW: 130, bodyH: 110, neckY: 0,  chonk: 1.35, pawSize: 1.15, tailThick: 18 }
};

export function renderCat(traits) {
  const sizeKey = traits.size || 'medium';
  const coat = COAT_TYPES[traits.coatType] || COAT_TYPES.short;
  const color = COAT_COLORS[traits.coatColor] || COAT_COLORS.orange;
  const eye = EYE_COLORS[traits.eyeColor] || EYE_COLORS.blue;
  const bean = BEAN_COLORS[traits.beanColor] || BEAN_COLORS.pink;
  const whisker = WHISKER_LENGTHS[traits.whiskerLength] || WHISKER_LENGTHS.medium;
  const bp = BODY_PRESETS[sizeKey] || BODY_PRESETS.medium;

  // Key geometry
  const headR = bp.headR;
  const headCY = 175;
  const bodyTop = headCY + headR - bp.neckY;
  const bodyBot = bodyTop + bp.bodyH;
  const bodyW = bp.bodyW;

  // IDs for this render
  const idBody = nextId('body');
  const idHead = nextId('head');
  const idGradEyeL = nextId('eyeL');
  const idGradEyeR = nextId('eyeR');
  const idFur = nextId('fur');

  let svg = `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg" class="cat-svg">`;

  // --- Defs: gradients, clip paths ---
  svg += `<defs>`;
  // Body clip — organic rounded shape (sitting cat from front)
  const bodyPath = sittingBodyPath(CX, bodyTop, bodyBot, bodyW, bp.chonk);
  svg += `<clipPath id="${idBody}"><path d="${bodyPath}"/></clipPath>`;
  // Head clip — slightly squashed circle with cheek bulge
  const headPath = headShapePath(CX, headCY, headR, coat);
  svg += `<clipPath id="${idHead}"><path d="${headPath}"/></clipPath>`;
  // Eye gradient (gives depth)
  svg += eyeGradient(idGradEyeL, eye.color);
  svg += eyeGradient(idGradEyeR, eye.color2 || eye.color);
  // Fur shading gradient
  const shadeLower = isLightColor(color.primary) ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)';
  svg += `<linearGradient id="${idFur}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="rgba(255,255,255,0)" />
    <stop offset="100%" stop-color="${shadeLower}" />
  </linearGradient>`;
  svg += `</defs>`;

  // === TAIL (behind body) ===
  svg += renderTail(CX, bodyTop, bodyBot, bodyW, bp.tailThick, color, coat);

  // === BODY ===
  svg += `<path d="${bodyPath}" fill="${color.primary}"/>`;
  svg += `<path d="${bodyPath}" fill="url(#${idFur})"/>`;
  // Coat patterns on body
  svg += renderBodyPattern(CX, bodyTop, bodyBot, bodyW, bp.chonk, color, idBody);
  // Fur texture wisps
  svg += renderFurWisps(CX, bodyTop, bodyBot, bodyW, coat, color, idBody);
  // Chest ruff for long hair
  if (coat.hasRuff) svg += renderChestRuff(CX, bodyTop, bodyW, color);
  // Subtle body outline
  svg += `<path d="${bodyPath}" fill="none" stroke="${isLightColor(color.primary) ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)'}" stroke-width="1.5"/>`;

  // === FRONT PAWS ===
  svg += renderFrontPaws(CX, bodyBot, bodyW, bp.pawSize, color, bean, coat);

  // === HEAD ===
  svg += `<path d="${headPath}" fill="${color.primary}"/>`;
  svg += `<path d="${headPath}" fill="url(#${idFur})"/>`;
  svg += renderHeadPattern(CX, headCY, headR, color, idHead);
  svg += `<path d="${headPath}" fill="none" stroke="${isLightColor(color.primary) ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)'}" stroke-width="1.5"/>`;

  // === EARS ===
  svg += renderEars(CX, headCY, headR, color, coat);

  // === FACE ===
  svg += renderFace(CX, headCY, headR, eye, whisker, idGradEyeL, idGradEyeR, coat);

  svg += `</svg>`;
  return svg;
}

// ====== BODY SHAPE — organic sitting cat ======
function sittingBodyPath(cx, top, bot, w, chonkFactor) {
  const hw = w * chonkFactor / 2;
  // Rounded trapezoid: narrower at top (neck), wider at bottom (belly), with curved sides
  const neckW = hw * 0.55;
  const bellyBulge = hw * 0.12 * chonkFactor;
  const midY = top + (bot - top) * 0.55;
  return `M${cx - neckW},${top}
    C${cx - neckW - 10},${top + 15} ${cx - hw - bellyBulge},${midY - 20} ${cx - hw - bellyBulge},${midY}
    C${cx - hw - bellyBulge},${midY + 20} ${cx - hw + 5},${bot - 10} ${cx - hw * 0.7},${bot}
    Q${cx},${bot + 12} ${cx + hw * 0.7},${bot}
    C${cx + hw - 5},${bot - 10} ${cx + hw + bellyBulge},${midY + 20} ${cx + hw + bellyBulge},${midY}
    C${cx + hw + bellyBulge},${midY - 20} ${cx + neckW + 10},${top + 15} ${cx + neckW},${top}
    Q${cx},${top - 4} ${cx - neckW},${top} Z`;
}

// ====== HEAD SHAPE — soft circle with cheek puffs ======
function headShapePath(cx, cy, r, coat) {
  // Slightly wider than tall, with soft cheek bulges
  const rx = r * 1.05;
  const ry = r * 0.98;
  const cheekBulge = coat.furLines > 3 ? 8 : (coat.furLines > 0 ? 4 : 0); // Fluffier = bigger cheeks
  // Use cubic beziers to approximate ellipse with cheek bumps
  const k = 0.552; // kappa for circle approximation
  return `M${cx},${cy - ry}
    C${cx + rx * k},${cy - ry} ${cx + rx + cheekBulge},${cy - ry * k} ${cx + rx + cheekBulge},${cy + ry * 0.05}
    C${cx + rx + cheekBulge},${cy + ry * k + 4} ${cx + rx * k},${cy + ry} ${cx},${cy + ry}
    C${cx - rx * k},${cy + ry} ${cx - rx - cheekBulge},${cy + ry * k + 4} ${cx - rx - cheekBulge},${cy + ry * 0.05}
    C${cx - rx - cheekBulge},${cy - ry * k} ${cx - rx * k},${cy - ry} ${cx},${cy - ry} Z`;
}

// ====== TAIL ======
function renderTail(cx, bodyTop, bodyBot, bodyW, thick, color, coat) {
  const startX = cx + bodyW * 0.45;
  const startY = bodyBot - 20;
  // Graceful S-curve going up and to the right
  const tipX = startX + 70;
  const tipY = bodyTop - 10;
  let s = `<path d="M${startX},${startY} C${startX + 55},${startY + 15} ${tipX + 25},${tipY + 60} ${tipX},${tipY}"
    stroke="${color.primary}" stroke-width="${thick}" fill="none" stroke-linecap="round"/>`;
  // Fluffy tail tip for long hair
  if (coat.hasRuff) {
    s += `<circle cx="${tipX}" cy="${tipY}" r="${thick * 0.7}" fill="${color.primary}"/>`;
  }
  // Tuxedo tail tip
  if (color.pattern === 'tuxedo') {
    s += `<path d="M${tipX + 3},${tipY + 12} Q${tipX},${tipY - 5} ${tipX - 2},${tipY}"
      stroke="${color.secondary}" stroke-width="${thick - 2}" fill="none" stroke-linecap="round"/>`;
  }
  // Subtle shadow under tail
  s += `<path d="M${startX},${startY} C${startX + 55},${startY + 15} ${tipX + 25},${tipY + 60} ${tipX},${tipY}"
    stroke="rgba(0,0,0,0.04)" stroke-width="${thick + 4}" fill="none" stroke-linecap="round"/>`;
  // Redraw main tail on top
  s += `<path d="M${startX},${startY} C${startX + 55},${startY + 15} ${tipX + 25},${tipY + 60} ${tipX},${tipY}"
    stroke="${color.primary}" stroke-width="${thick}" fill="none" stroke-linecap="round"/>`;
  return s;
}

// ====== BODY PATTERNS ======
function renderBodyPattern(cx, bodyTop, bodyBot, bodyW, chonk, color, clipId) {
  const hw = bodyW * chonk / 2;
  const midY = bodyTop + (bodyBot - bodyTop) * 0.5;
  if (color.pattern === 'tuxedo') {
    return `<g clip-path="url(#${clipId})">
      <ellipse cx="${cx}" cy="${midY + 15}" rx="${hw * 0.65}" ry="${(bodyBot - bodyTop) * 0.55}" fill="${color.secondary}"/>
    </g>`;
  }
  if (color.pattern === 'calico') {
    const [c1, c2] = color.patches;
    return `<g clip-path="url(#${clipId})">
      <ellipse cx="${cx - hw * 0.3}" cy="${midY - 10}" rx="${hw * 0.4}" ry="30" fill="${c1}" transform="rotate(-20 ${cx - hw * 0.3} ${midY - 10})" opacity="0.85"/>
      <ellipse cx="${cx + hw * 0.25}" cy="${midY + 15}" rx="${hw * 0.35}" ry="25" fill="${c2}" transform="rotate(15 ${cx + hw * 0.25} ${midY + 15})" opacity="0.85"/>
      <ellipse cx="${cx - hw * 0.05}" cy="${bodyBot - 15}" rx="${hw * 0.3}" ry="18" fill="${c1}" opacity="0.75"/>
    </g>`;
  }
  if (color.pattern === 'tabby') {
    let stripes = '';
    for (let i = 0; i < 5; i++) {
      const y = bodyTop + 20 + i * ((bodyBot - bodyTop - 30) / 4);
      const wave = i % 2 === 0 ? 8 : -8;
      stripes += `<path d="M${cx - hw * 0.6},${y} Q${cx},${y + wave} ${cx + hw * 0.6},${y}"
        stroke="${color.stripes}" stroke-width="4.5" fill="none" opacity="0.4" stroke-linecap="round"/>`;
    }
    return `<g clip-path="url(#${clipId})">${stripes}</g>`;
  }
  if (color.pattern === 'siamese') {
    return `<g clip-path="url(#${clipId})">
      <ellipse cx="${cx}" cy="${bodyBot}" rx="${hw * 0.9}" ry="30" fill="${color.points}" opacity="0.3"/>
    </g>`;
  }
  return '';
}

// ====== HEAD PATTERNS ======
function renderHeadPattern(cx, cy, r, color, clipId) {
  if (color.pattern === 'tuxedo') {
    return `<g clip-path="url(#${clipId})">
      <ellipse cx="${cx}" cy="${cy + r * 0.35}" rx="${r * 0.55}" ry="${r * 0.5}" fill="${color.secondary}"/>
    </g>`;
  }
  if (color.pattern === 'calico') {
    const [c1] = color.patches;
    return `<g clip-path="url(#${clipId})">
      <ellipse cx="${cx + r * 0.35}" cy="${cy - r * 0.15}" rx="${r * 0.38}" ry="${r * 0.32}" fill="${c1}" transform="rotate(18 ${cx + r * 0.35} ${cy - r * 0.15})" opacity="0.85"/>
    </g>`;
  }
  if (color.pattern === 'tabby') {
    return `<g clip-path="url(#${clipId})">
      <path d="M${cx - r * 0.3},${cy - r * 0.1}
        L${cx - r * 0.12},${cy - r * 0.5}
        L${cx},${cy - r * 0.12}
        L${cx + r * 0.12},${cy - r * 0.5}
        L${cx + r * 0.3},${cy - r * 0.1}"
        stroke="${color.stripes}" stroke-width="3.5" fill="none" opacity="0.45" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`;
  }
  if (color.pattern === 'siamese') {
    return `<g clip-path="url(#${clipId})">
      <ellipse cx="${cx}" cy="${cy + r * 0.2}" rx="${r * 0.6}" ry="${r * 0.5}" fill="${color.points}" opacity="0.3"/>
      <ellipse cx="${cx - r * 0.35}" cy="${cy - r * 0.1}" rx="${r * 0.22}" ry="${r * 0.28}" fill="${color.points}" opacity="0.25"/>
      <ellipse cx="${cx + r * 0.35}" cy="${cy - r * 0.1}" rx="${r * 0.22}" ry="${r * 0.28}" fill="${color.points}" opacity="0.25"/>
    </g>`;
  }
  return '';
}

// ====== FUR WISPS (medium/long coat) ======
function renderFurWisps(cx, bodyTop, bodyBot, bodyW, coat, color, clipId) {
  if (coat.furLines === 0) return '';
  const shade = isLightColor(color.primary) ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.09)';
  let wisps = '';
  const count = coat.furLines;
  const hw = bodyW / 2;
  // Edge wisps on both sides
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1 || 1);
    const y = bodyTop + 15 + t * (bodyBot - bodyTop - 40);
    const outward = 6 + Math.sin(t * Math.PI) * 8;
    // Left wisps
    wisps += `<path d="M${cx - hw + 8},${y} Q${cx - hw - outward},${y + 6} ${cx - hw + 3},${y + 14}"
      stroke="${shade}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    // Right wisps
    wisps += `<path d="M${cx + hw - 8},${y} Q${cx + hw + outward},${y + 6} ${cx + hw - 3},${y + 14}"
      stroke="${shade}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  }
  return `<g clip-path="url(#${clipId})">${wisps}</g>`;
}

// ====== CHEST RUFF (long hair) ======
function renderChestRuff(cx, bodyTop, bodyW, color) {
  const shade = isLightColor(color.primary) ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.08)';
  const neckW = bodyW * 0.28;
  let ruff = '';
  // Zigzag fluffy edge across chest
  for (let i = -4; i <= 4; i++) {
    const x = cx + i * (neckW / 3.5);
    const dir = i % 2 === 0 ? -1 : 1;
    ruff += `<path d="M${x},${bodyTop - 2} Q${x + dir * 8},${bodyTop + 14} ${x + dir * 2},${bodyTop + 22}"
      stroke="${shade}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  // Extra fluffy collar shape
  ruff += `<path d="M${cx - neckW * 1.3},${bodyTop + 5}
    Q${cx - neckW * 0.7},${bodyTop + 20} ${cx},${bodyTop + 14}
    Q${cx + neckW * 0.7},${bodyTop + 20} ${cx + neckW * 1.3},${bodyTop + 5}"
    stroke="${shade}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  return ruff;
}

// ====== EARS — soft rounded triangles ======
function renderEars(cx, headCY, headR, color, coat) {
  const earW = headR * 0.38;
  const earH = headR * 0.65;
  const leftX = cx - headR * 0.58;
  const rightX = cx + headR * 0.58;
  const topOffset = headR * 0.85;

  let s = '';
  // Outer ear shapes — bezier curves for softness
  for (const ex of [leftX, rightX]) {
    const flip = ex < cx ? -1 : 1;
    const tipX = ex + flip * earW * 0.15;
    const tipY = headCY - topOffset - earH;
    // Outer ear
    s += `<path d="M${ex - earW},${headCY - topOffset + 8}
      Q${ex - earW + flip * 3},${tipY + earH * 0.25} ${tipX},${tipY}
      Q${ex + earW + flip * 3},${tipY + earH * 0.25} ${ex + earW},${headCY - topOffset + 8}
      Z" fill="${color.primary}"/>`;
    // Inner ear (pink)
    const innerScale = 0.6;
    s += `<path d="M${ex - earW * innerScale},${headCY - topOffset + 10}
      Q${ex - earW * innerScale + flip * 2},${tipY + earH * 0.35} ${tipX},${tipY + earH * 0.15}
      Q${ex + earW * innerScale + flip * 2},${tipY + earH * 0.35} ${ex + earW * innerScale},${headCY - topOffset + 10}
      Z" fill="#ffb6c1" opacity="0.55"/>`;
    // Subtle ear edge
    s += `<path d="M${ex - earW},${headCY - topOffset + 8}
      Q${ex - earW + flip * 3},${tipY + earH * 0.25} ${tipX},${tipY}
      Q${ex + earW + flip * 3},${tipY + earH * 0.25} ${ex + earW},${headCY - topOffset + 8}"
      fill="none" stroke="${isLightColor(color.primary) ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)'}" stroke-width="1.5"/>`;

    // Ear tufts for long hair
    if (coat.earTufts) {
      const tuftShade = isLightColor(color.primary) ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.15)';
      s += `<path d="M${tipX - 3},${tipY + 5} Q${tipX - 7},${tipY - 10} ${tipX - 4},${tipY - 16}" stroke="${tuftShade}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M${tipX + 3},${tipY + 5} Q${tipX + 7},${tipY - 10} ${tipX + 4},${tipY - 16}" stroke="${tuftShade}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M${tipX},${tipY + 3} Q${tipX},${tipY - 12} ${tipX + flip * 2},${tipY - 18}" stroke="${tuftShade}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }
  }
  return s;
}

// ====== FACE ======
function renderFace(cx, headCY, headR, eye, whisker, gradL, gradR, coat) {
  let f = '';
  // Eye positioning — big anime eyes in upper-middle of face
  const eyeY = headCY + headR * 0.02;
  const eyeSpacing = headR * 0.40;
  const eyeW = headR * 0.26;  // wider eyes
  const eyeH = headR * 0.34;  // tall eyes

  // Left eye
  f += renderAnimeEye(cx - eyeSpacing, eyeY, eyeW, eyeH, eye.color, gradL, false);
  // Right eye
  f += renderAnimeEye(cx + eyeSpacing, eyeY, eyeW, eyeH, eye.color2 || eye.color, gradR, true);

  // Nose — cute little rounded triangle
  const noseY = eyeY + headR * 0.30;
  f += `<ellipse cx="${cx}" cy="${noseY}" rx="4" ry="3" fill="#ffb0c4"/>`;
  f += `<ellipse cx="${cx}" cy="${noseY - 0.5}" rx="2.5" ry="1.5" fill="#ffc8d9" opacity="0.6"/>`;

  // Mouth — classic anime cat "omega" / ":3" shape
  const mY = noseY + 6;
  // Line from nose
  f += `<line x1="${cx}" y1="${noseY + 3}" x2="${cx}" y2="${mY - 1}" stroke="#6b4560" stroke-width="1.3" stroke-linecap="round" opacity="0.5"/>`;
  // The "w" / omega curves
  f += `<path d="M${cx - 14},${mY - 1}
    Q${cx - 8},${mY + 8} ${cx},${mY}
    Q${cx + 8},${mY + 8} ${cx + 14},${mY - 1}"
    stroke="#6b4560" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.55"/>`;

  // Blush marks — soft pink ovals under eyes
  const blushY = eyeY + headR * 0.22;
  const blushX = headR * 0.52;
  f += `<ellipse cx="${cx - blushX}" cy="${blushY}" rx="10" ry="5" fill="#ff6b9d" opacity="0.13"/>`;
  f += `<ellipse cx="${cx + blushX}" cy="${blushY}" rx="10" ry="5" fill="#ff6b9d" opacity="0.13"/>`;
  // Blush lines (anime style)
  for (let i = -1; i <= 1; i++) {
    f += `<line x1="${cx - blushX + i * 5 - 2}" y1="${blushY - 1}" x2="${cx - blushX + i * 5 + 2}" y2="${blushY + 1}" stroke="#ff6b9d" stroke-width="1" stroke-linecap="round" opacity="0.18"/>`;
    f += `<line x1="${cx + blushX + i * 5 - 2}" y1="${blushY - 1}" x2="${cx + blushX + i * 5 + 2}" y2="${blushY + 1}" stroke="#ff6b9d" stroke-width="1" stroke-linecap="round" opacity="0.18"/>`;
  }

  // Cheek fluff puffs (fur lines at side of face)
  if (coat.furLines > 0) {
    const fluffShade = 'rgba(0,0,0,0.04)';
    for (let i = 0; i < 3; i++) {
      const y = headCY + headR * 0.15 + i * 8;
      f += `<path d="M${cx - headR * 1.0 - 2},${y} Q${cx - headR * 1.08},${y + 5} ${cx - headR * 1.0 + 1},${y + 9}" stroke="${fluffShade}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      f += `<path d="M${cx + headR * 1.0 + 2},${y} Q${cx + headR * 1.08},${y + 5} ${cx + headR * 1.0 - 1},${y + 9}" stroke="${fluffShade}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }
  }

  // Whiskers — graceful curves, not straight lines
  const wLen = whisker.length;
  const wY = noseY + 3;
  for (let i = -1; i <= 1; i++) {
    const yOff = i * 8;
    const droop = i * 5;
    const curve = i === 0 ? 3 : (i < 0 ? -4 : 6);
    // Left
    f += `<path d="M${cx - 18},${wY + yOff} Q${cx - 18 - wLen * 0.5},${wY + yOff + curve} ${cx - 18 - wLen},${wY + yOff + droop}"
      stroke="#4a194260" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    // Right
    f += `<path d="M${cx + 18},${wY + yOff} Q${cx + 18 + wLen * 0.5},${wY + yOff + curve} ${cx + 18 + wLen},${wY + yOff + droop}"
      stroke="#4a194260" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  }

  return f;
}

// ====== ANIME EYE — the star of the show ======
function renderAnimeEye(cx, cy, rx, ry, eyeColor, gradId, isRight) {
  let e = '';
  // Eye shape — slightly tapered at bottom, rounder on top (anime style)
  const topRy = ry * 1.05;
  const botRy = ry * 0.85;

  // White sclera with very subtle blue tint
  e += `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 3}" ry="${ry + 3}" fill="#f8f8ff"/>`;
  // Thin upper eyelid line
  e += `<path d="M${cx - rx - 2},${cy - 1} Q${cx},${cy - ry - 4} ${cx + rx + 2},${cy - 1}"
    stroke="#3a2040" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7"/>`;

  // Iris — large, fills most of the eye
  e += `<ellipse cx="${cx}" cy="${cy + 1}" rx="${rx}" ry="${ry}" fill="${eyeColor}"/>`;

  // Iris gradient overlay (darker at top, lighter at bottom — gives depth)
  e += `<ellipse cx="${cx}" cy="${cy + 1}" rx="${rx}" ry="${ry}" fill="url(#${gradId})"/>`;

  // Iris detail ring
  e += `<ellipse cx="${cx}" cy="${cy + 1}" rx="${rx * 0.75}" ry="${ry * 0.75}" fill="none"
    stroke="${lightenColor(eyeColor, 30)}" stroke-width="1" opacity="0.3"/>`;

  // Pupil — vertical oval
  e += `<ellipse cx="${cx}" cy="${cy + 2}" rx="${rx * 0.35}" ry="${ry * 0.6}" fill="#0a0a18"/>`;

  // Primary highlight — large, upper area
  const hlX = isRight ? cx - rx * 0.28 : cx - rx * 0.28;
  const hlY = cy - ry * 0.28;
  e += `<ellipse cx="${hlX}" cy="${hlY}" rx="${rx * 0.3}" ry="${ry * 0.25}" fill="white" opacity="0.95"/>`;

  // Secondary highlight — smaller, opposite side lower
  const hl2X = isRight ? cx + rx * 0.22 : cx + rx * 0.22;
  const hl2Y = cy + ry * 0.32;
  e += `<circle cx="${hl2X}" cy="${hl2Y}" r="${rx * 0.14}" fill="white" opacity="0.7"/>`;

  // Tiny sparkle highlight
  const hl3X = isRight ? cx - rx * 0.05 : cx + rx * 0.05;
  e += `<circle cx="${hl3X}" cy="${cy - ry * 0.45}" r="${rx * 0.07}" fill="white" opacity="0.5"/>`;

  // Lower eyelid hint
  e += `<path d="M${cx - rx * 0.6},${cy + ry * 0.7} Q${cx},${cy + ry + 1} ${cx + rx * 0.6},${cy + ry * 0.7}"
    stroke="#3a204020" stroke-width="1" fill="none" stroke-linecap="round"/>`;

  // Eyelashes (subtle)
  const lashSide = isRight ? 1 : -1;
  e += `<path d="M${cx + (rx + 1) * lashSide},${cy - 2} Q${cx + (rx + 6) * lashSide},${cy - 8} ${cx + (rx + 4) * lashSide},${cy - 12}"
    stroke="#3a2040" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.35"/>`;

  return e;
}

function eyeGradient(id, color) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="rgba(0,0,0,0.25)"/>
    <stop offset="40%" stop-color="rgba(0,0,0,0.05)"/>
    <stop offset="70%" stop-color="${lightenColor(color, 20)}40"/>
    <stop offset="100%" stop-color="${lightenColor(color, 40)}60"/>
  </linearGradient>`;
}

// ====== FRONT PAWS — rounded cute beans ======
function renderFrontPaws(cx, bodyBot, bodyW, pawScale, color, bean, coat) {
  let p = '';
  const pw = 20 * pawScale;
  const ph = 16 * pawScale;
  const spacing = bodyW * 0.22;
  const pawY = bodyBot - 4;

  let pawFill = color.primary;
  if (color.pattern === 'tuxedo') pawFill = color.secondary;
  if (color.pattern === 'siamese') pawFill = color.points;

  for (const side of [-1, 1]) {
    const px = cx + side * spacing;

    // Paw shape — rounded rectangle via path
    p += `<path d="M${px - pw},${pawY}
      Q${px - pw},${pawY + ph} ${px},${pawY + ph + 2}
      Q${px + pw},${pawY + ph} ${px + pw},${pawY}
      Z" fill="${pawFill}"/>`;
    // Subtle outline
    p += `<path d="M${px - pw},${pawY}
      Q${px - pw},${pawY + ph} ${px},${pawY + ph + 2}
      Q${px + pw},${pawY + ph} ${px + pw},${pawY}"
      fill="none" stroke="rgba(0,0,0,0.06)" stroke-width="1"/>`;

    // Toe beans!
    const beanC = (side === 1 && bean.color2) ? bean.color2 : bean.color;
    // Big center pad
    p += `<ellipse cx="${px}" cy="${pawY + ph * 0.55}" rx="${pw * 0.32}" ry="${ph * 0.22}" fill="${beanC}" opacity="0.75"/>`;
    // Three little toe beans
    for (let t = -1; t <= 1; t++) {
      p += `<ellipse cx="${px + t * pw * 0.38}" cy="${pawY + ph * 0.2}" rx="${pw * 0.16}" ry="${ph * 0.14}" fill="${beanC}" opacity="0.65"/>`;
    }
  }
  return p;
}

// ====== UTILITIES ======
function isLightColor(hex) {
  if (!hex || hex.length < 7) return true;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 140;
}

function lightenColor(hex, amount) {
  if (!hex || hex.length < 7) return '#ffffff';
  let r = parseInt(hex.slice(1, 3), 16);
  let g = parseInt(hex.slice(3, 5), 16);
  let b = parseInt(hex.slice(5, 7), 16);
  r = Math.min(255, r + amount);
  g = Math.min(255, g + amount);
  b = Math.min(255, b + amount);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

// Render a placeholder cat for welcome screen
export function renderPlaceholderCat() {
  return renderCat({
    size: 'medium',
    coatType: 'short',
    coatColor: 'orange',
    eyeColor: 'blue',
    beanColor: 'pink',
    whiskerLength: 'medium'
  });
}

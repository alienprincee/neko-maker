// Cat Renderer — PNG layer compositing with CSS filters
// Art is drawn in neutral gray (#808080) on transparent 400x500 canvases.
// CSS filters recolor layers; CSS transforms handle sizing.

import { COAT_TYPES, COAT_COLORS, EYE_COLORS, BEAN_COLORS } from './cat-traits.js';

const ART_PATH = 'assets/art/';
const ART_EXT = '.svg'; // Change to '.png' when custom art is ready

// Pattern coats: which overlay files to include (drawn pre-colored, no filter)
const PATTERN_LAYERS = {
  tuxedo:  ['pattern-tuxedo-body', 'pattern-tuxedo-head', 'pattern-tuxedo-paws'],
  calico:  ['pattern-calico-body', 'pattern-calico-head'],
  tabby:   ['pattern-tabby-body', 'pattern-tabby-head'],
  siamese: ['pattern-siamese-body', 'pattern-siamese-head', 'pattern-siamese-paws']
};

// All asset filenames for preloading
const ALL_ASSETS = [
  'body-short', 'body-medium', 'body-long',
  'head-short', 'head-medium', 'head-long',
  'tail-short', 'tail-long',
  'ears-outer', 'ears-inner',
  'eye-left', 'eye-right', 'eye-whites', 'pupils',
  'nose-mouth', 'paws', 'beans-pad', 'beans-toes',
  'whiskers-short', 'whiskers-medium', 'whiskers-long', 'whiskers-extralong',
  'pattern-tuxedo-body', 'pattern-tuxedo-head', 'pattern-tuxedo-paws',
  'pattern-calico-body', 'pattern-calico-head',
  'pattern-tabby-body', 'pattern-tabby-head',
  'pattern-siamese-body', 'pattern-siamese-head', 'pattern-siamese-paws'
];

/**
 * Preload all art assets. Call once at startup.
 * Resolves even if some assets fail (placeholders may be missing for unused patterns).
 */
export function preloadAssets() {
  return Promise.allSettled(ALL_ASSETS.map(name => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = resolve;
      img.onerror = resolve; // Don't block on missing assets
      img.src = `${ART_PATH}${name}${ART_EXT}`;
    });
  }));
}

/**
 * Build the cat as a stack of positioned image layers.
 * Returns a DOM element (<div class="cat-layers">).
 */
export function renderCat(traits) {
  const container = document.createElement('div');
  container.className = 'cat-layers';
  container.dataset.size = traits.size || 'medium';

  const coatColor = COAT_COLORS[traits.coatColor] || COAT_COLORS.orange;
  const coatFilter = coatColor.filter;
  const eyeData = EYE_COLORS[traits.eyeColor] || EYE_COLORS.blue;
  const beanData = BEAN_COLORS[traits.beanColor] || BEAN_COLORS.pink;
  const coatSuffix = traits.coatType || 'short';
  const tailSuffix = coatSuffix === 'long' ? 'long' : 'short';
  const whiskerKey = traits.whiskerLength || 'medium';

  function addLayer(src, zIndex, filter) {
    const img = document.createElement('img');
    img.src = `${ART_PATH}${src}${ART_EXT}`;
    img.className = 'cat-layer';
    img.style.zIndex = zIndex;
    if (filter) img.style.filter = filter;
    img.alt = '';
    img.draggable = false;
    container.appendChild(img);
  }

  // --- Layer stack (bottom to top) ---

  // 1. Tail
  addLayer(`tail-${tailSuffix}`, 1, coatFilter);

  // 2. Body
  addLayer(`body-${coatSuffix}`, 2, coatFilter);

  // 3. Body pattern overlay (no filter — pre-colored)
  if (coatColor.pattern !== 'solid' && PATTERN_LAYERS[coatColor.pattern]) {
    PATTERN_LAYERS[coatColor.pattern]
      .filter(n => n.includes('body'))
      .forEach(n => addLayer(n, 3));
  }

  // 4. Paws
  addLayer('paws', 4, coatFilter);

  // 5. Paw pattern overlay
  if (coatColor.pattern !== 'solid' && PATTERN_LAYERS[coatColor.pattern]) {
    PATTERN_LAYERS[coatColor.pattern]
      .filter(n => n.includes('paws'))
      .forEach(n => addLayer(n, 5));
  }

  // 6. Beans (split into pad + toes for mixed color support)
  if (traits.beanColor === 'mixed') {
    addLayer('beans-pad', 6, beanData.filter);
    addLayer('beans-toes', 6, beanData.filter2);
  } else {
    addLayer('beans-pad', 6, beanData.filter);
    addLayer('beans-toes', 6, beanData.filter);
  }

  // 7. Outer ears (recolored with coat)
  addLayer('ears-outer', 7, coatFilter);

  // 8. Head
  addLayer(`head-${coatSuffix}`, 8, coatFilter);

  // 9. Head pattern overlay
  if (coatColor.pattern !== 'solid' && PATTERN_LAYERS[coatColor.pattern]) {
    PATTERN_LAYERS[coatColor.pattern]
      .filter(n => n.includes('head'))
      .forEach(n => addLayer(n, 9));
  }

  // 10. Inner ears (always pink, no filter)
  addLayer('ears-inner', 10);

  // 11. Eye whites (sclera, lashes, highlights — no filter)
  addLayer('eye-whites', 11);

  // 12-13. Irises (filtered independently for heterochromia)
  addLayer('eye-left', 12, eyeData.filter);
  addLayer('eye-right', 13, eyeData.filter2 || eyeData.filter);

  // 14. Pupils (no filter)
  addLayer('pupils', 14);

  // 15. Nose + mouth (no filter)
  addLayer('nose-mouth', 15);

  // 16. Whiskers
  addLayer(`whiskers-${whiskerKey}`, 16);

  return container;
}

/**
 * Render a default cat for the welcome screen.
 */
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

/**
 * Composite all visible layers onto a canvas and download as PNG.
 */
export async function saveAsImage(catContainer, name) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#f5eeff';
  ctx.fillRect(0, 0, 800, 1000);

  // Apply size transform
  const size = catContainer.dataset.size;
  ctx.save();
  ctx.translate(400, 1000);
  if (size === 'small') ctx.scale(0.83, 0.83);
  else if (size === 'large') ctx.scale(1.12, 1.12);
  else if (size === 'chonk') ctx.scale(1.35, 1.0);
  ctx.translate(-400, -1000);

  // Draw each layer in z-order
  const layers = Array.from(catContainer.querySelectorAll('.cat-layer'))
    .sort((a, b) => parseInt(a.style.zIndex) - parseInt(b.style.zIndex));

  for (const img of layers) {
    if (!img.complete || img.naturalWidth === 0) continue;
    const offscreen = document.createElement('canvas');
    offscreen.width = 800;
    offscreen.height = 1000;
    const offCtx = offscreen.getContext('2d');
    if (img.style.filter) offCtx.filter = img.style.filter;
    offCtx.drawImage(img, 0, 0, 800, 1000);
    ctx.drawImage(offscreen, 0, 0);
  }

  ctx.restore();

  // Name text
  ctx.font = '600 32px Quicksand, sans-serif';
  ctx.fillStyle = '#4a1942';
  ctx.textAlign = 'center';
  ctx.fillText(name, 400, 970);

  canvas.toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${name.toLowerCase().replace(/\s+/g, '-') || 'my-cat'}.png`;
    a.click();
    URL.revokeObjectURL(a.href);
  }, 'image/png');
}

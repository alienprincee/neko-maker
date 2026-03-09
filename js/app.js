// Main app controller — wizard state, navigation, event wiring

import { TRAITS, COAT_COLORS, EYE_COLORS, BEAN_COLORS } from './cat-traits.js';
import { renderCat, renderPlaceholderCat } from './cat-renderer.js';
import { renderProfileForm, setupProfileListeners } from './cat-profile.js';
import { createSparkles } from './animations.js';

const state = {
  step: 0,
  traits: {
    size: null,
    coatType: null,
    coatColor: null,
    eyeColor: null,
    beanColor: null,
    whiskerLength: null
  },
  profile: {
    name: '',
    birthday: '',
    personalities: []
  }
};

// DOM refs
let screens, wizardMain, wizardPreview, progressBar;

export function init() {
  screens = {
    welcome: document.getElementById('welcome-screen'),
    wizard: document.getElementById('wizard-screen'),
    profile: document.getElementById('profile-screen'),
    result: document.getElementById('result-screen')
  };
  wizardMain = document.getElementById('wizard-main');
  wizardPreview = document.getElementById('wizard-preview');
  progressBar = document.getElementById('progress-bar');

  // Welcome screen cat
  document.getElementById('welcome-cat').innerHTML = renderPlaceholderCat();

  // Start button
  document.getElementById('start-btn').addEventListener('click', () => {
    showScreen('wizard');
    renderStep();
  });

  // Wizard event delegation
  wizardMain.addEventListener('click', handleWizardClick);
}

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
  // Re-trigger animation
  screens[name].style.animation = 'none';
  screens[name].offsetHeight; // reflow
  screens[name].style.animation = '';
}

function renderStep() {
  const trait = TRAITS[state.step];
  updateProgress();
  updatePreview();

  let html = `<h2 class="step-title">${trait.title}</h2>`;
  html += `<div class="options-grid">`;

  for (const [key, val] of Object.entries(trait.options)) {
    const selected = state.traits[trait.key] === key ? 'selected' : '';
    html += `<div class="option-tile ${selected}" data-trait="${trait.key}" data-value="${key}">`;
    html += renderOptionVisual(trait, key, val);
    html += `<span class="option-label">${val.label || val.name}</span>`;
    html += `</div>`;
  }

  html += `</div>`;
  html += `<div class="wizard-nav">`;
  if (state.step > 0) {
    html += `<button class="btn btn-secondary" data-action="prev">Back</button>`;
  } else {
    html += `<span></span>`;
  }
  html += `<button class="btn btn-primary" data-action="next" ${!state.traits[trait.key] ? 'style="opacity:0.5"' : ''}>
    ${state.step < TRAITS.length - 1 ? 'Next' : 'Continue'}
  </button>`;
  html += `</div>`;

  wizardMain.innerHTML = html;
}

function renderOptionVisual(trait, key, val) {
  if (trait.type === 'color') {
    const c = val;
    if (c.pattern === 'tuxedo') {
      return `<div class="color-swatch dual" style="--c1: ${c.primary}; --c2: ${c.secondary}"></div>`;
    }
    if (c.pattern === 'calico') {
      return `<div class="color-swatch" style="background: conic-gradient(${c.primary} 0% 33%, ${c.patches[0]} 33% 66%, ${c.patches[1]} 66% 100%)"></div>`;
    }
    if (c.pattern === 'tabby') {
      return `<div class="color-swatch" style="background: repeating-linear-gradient(45deg, ${c.primary}, ${c.primary} 4px, ${c.stripes} 4px, ${c.stripes} 6px)"></div>`;
    }
    if (c.pattern === 'siamese') {
      return `<div class="color-swatch dual" style="--c1: ${c.primary}; --c2: ${c.points}"></div>`;
    }
    return `<div class="color-swatch" style="background: ${c.primary}"></div>`;
  }
  if (trait.type === 'eye') {
    const eyeC = val;
    if (eyeC.color2) {
      return `<svg class="eye-preview" viewBox="0 0 36 44">
        ${miniEye(10, 22, eyeC.color)}${miniEye(26, 22, eyeC.color2)}
      </svg>`;
    }
    return `<svg class="eye-preview" viewBox="0 0 36 44">
      ${miniEye(18, 22, eyeC.color)}
    </svg>`;
  }
  if (trait.type === 'bean') {
    const b = val;
    if (b.color2) {
      return `<svg width="40" height="30" viewBox="0 0 40 30">
        <ellipse cx="20" cy="18" rx="8" ry="5" fill="${b.color}"/>
        <circle cx="12" cy="11" r="4" fill="${b.color2}"/>
        <circle cx="20" cy="9" r="4" fill="${b.color}"/>
        <circle cx="28" cy="11" r="4" fill="${b.color2}"/>
      </svg>`;
    }
    return `<svg width="40" height="30" viewBox="0 0 40 30">
      <ellipse cx="20" cy="18" rx="8" ry="5" fill="${b.color}"/>
      <circle cx="12" cy="11" r="4" fill="${b.color}"/>
      <circle cx="20" cy="9" r="4" fill="${b.color}"/>
      <circle cx="28" cy="11" r="4" fill="${b.color}"/>
    </svg>`;
  }
  // Generic visual — just show label (handled by caller)
  return '';
}

function miniEye(cx, cy, color) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="7" ry="9" fill="white"/>
    <ellipse cx="${cx}" cy="${cy + 1}" rx="6" ry="8" fill="${color}"/>
    <ellipse cx="${cx}" cy="${cy + 1}" rx="3" ry="5.5" fill="#1a1a2e"/>
    <circle cx="${cx - 2}" cy="${cy - 2}" r="2" fill="white" opacity="0.9"/>
    <circle cx="${cx + 1.5}" cy="${cy + 2.5}" r="1.2" fill="white" opacity="0.6"/>`;
}

function updateProgress() {
  let html = '';
  for (let i = 0; i < TRAITS.length; i++) {
    let cls = '';
    if (i < state.step) cls = 'completed';
    else if (i === state.step) cls = 'current';
    html += `<span class="progress-paw ${cls}">\ud83d\udc3e</span>`;
  }
  progressBar.innerHTML = html;
}

function updatePreview() {
  const previewTraits = { ...state.traits };
  // Fill in defaults for unselected traits
  if (!previewTraits.size) previewTraits.size = 'medium';
  if (!previewTraits.coatType) previewTraits.coatType = 'short';
  if (!previewTraits.coatColor) previewTraits.coatColor = 'gray';
  if (!previewTraits.eyeColor) previewTraits.eyeColor = 'blue';
  if (!previewTraits.beanColor) previewTraits.beanColor = 'pink';
  if (!previewTraits.whiskerLength) previewTraits.whiskerLength = 'medium';

  wizardPreview.querySelector('.cat-preview-svg').innerHTML = renderCat(previewTraits);
}

function handleWizardClick(e) {
  // Option selection
  const tile = e.target.closest('.option-tile');
  if (tile) {
    const trait = tile.dataset.trait;
    const value = tile.dataset.value;
    state.traits[trait] = value;
    renderStep();
    return;
  }

  // Navigation
  const action = e.target.closest('[data-action]');
  if (!action) return;

  if (action.dataset.action === 'prev') {
    if (state.step > 0) {
      state.step--;
      renderStep();
    }
  }
  if (action.dataset.action === 'next') {
    const trait = TRAITS[state.step];
    if (!state.traits[trait.key]) return; // Must select before proceeding

    if (state.step < TRAITS.length - 1) {
      state.step++;
      renderStep();
    } else {
      showProfileScreen();
    }
  }
}

function showProfileScreen() {
  const catSvg = renderCat(state.traits);
  const profileContainer = screens.profile.querySelector('.profile-screen');
  profileContainer.innerHTML = renderProfileForm(catSvg);

  // Back button from profile
  profileContainer.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="back-to-wizard"]')) {
      showScreen('wizard');
      renderStep();
    }
  }, { once: false });

  setupProfileListeners(profileContainer, (profile) => {
    state.profile = profile;
    showResultScreen();
  });

  showScreen('profile');
}

function showResultScreen() {
  const catSvg = renderCat(state.traits);
  const container = screens.result.querySelector('.result-screen');

  const coatColorData = COAT_COLORS[state.traits.coatColor];
  const eyeColorData = EYE_COLORS[state.traits.eyeColor];
  const beanColorData = BEAN_COLORS[state.traits.beanColor];

  const birthdayDisplay = state.profile.birthday
    ? new Date(state.profile.birthday + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'Unknown';

  container.innerHTML = `
    <div class="result-card">
      <div class="sparkles"></div>
      <div class="result-cat-display cat-glow">${catSvg}</div>
      <h2 class="result-name">${escapeHtml(state.profile.name)}</h2>
      <div class="nya-separator">~ nya ~</div>
      <div class="result-stats">
        <div class="stat-row"><span class="stat-label">Size</span><span class="stat-value">${capitalize(state.traits.size)}</span></div>
        <div class="stat-row"><span class="stat-label">Coat</span><span class="stat-value">${capitalize(state.traits.coatType)} Hair, ${coatColorData.name}</span></div>
        <div class="stat-row"><span class="stat-label">Eyes</span><span class="stat-value">${eyeColorData.name}</span></div>
        <div class="stat-row"><span class="stat-label">Beans</span><span class="stat-value">${beanColorData.name}</span></div>
        <div class="stat-row"><span class="stat-label">Whiskers</span><span class="stat-value">${capitalize(state.traits.whiskerLength)}</span></div>
        <div class="stat-row"><span class="stat-label">Birthday</span><span class="stat-value">${birthdayDisplay}</span></div>
        ${state.profile.personalities.length > 0 ? `<div class="stat-row"><span class="stat-label">Personality</span><span class="stat-value">${state.profile.personalities.join(', ')}</span></div>` : ''}
      </div>
      <div class="result-actions">
        <button class="btn btn-primary" data-action="save-image">Save as Image</button>
        <button class="btn btn-secondary" data-action="start-over">Start Over</button>
      </div>
    </div>
  `;

  // Sparkles
  createSparkles(container.querySelector('.result-card'));

  // Button listeners
  container.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="start-over"]')) {
      resetState();
      showScreen('welcome');
    }
    if (e.target.closest('[data-action="save-image"]')) {
      saveAsImage(catSvg, state.profile.name);
    }
  });

  showScreen('result');
}

function saveAsImage(svgString, name) {
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d');
    // Pastel background
    ctx.fillStyle = '#f5eeff';
    ctx.fillRect(0, 0, 800, 1000);
    ctx.drawImage(img, 0, 0, 800, 1000);

    // Add name text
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
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

function resetState() {
  state.step = 0;
  state.traits = { size: null, coatType: null, coatColor: null, eyeColor: null, beanColor: null, whiskerLength: null };
  state.profile = { name: '', birthday: '', personalities: [] };
}

function capitalize(s) {
  if (!s) return '';
  if (s === 'extralong') return 'Extra Long';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

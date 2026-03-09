// Cat profile logic — name, birthday, personality

import { PERSONALITIES } from './cat-traits.js';

export function renderProfileForm(catSvg) {
  const personalityTags = PERSONALITIES.map(p =>
    `<button type="button" class="personality-tag" data-personality="${p}">${p}</button>`
  ).join('');

  return `
    <div class="profile-card">
      <div class="profile-cat-display cat-float cat-glow">${catSvg}</div>
      <div class="nya-separator">~ nya ~</div>
      <div class="form-group">
        <label for="cat-name">Name your kitty!</label>
        <input type="text" id="cat-name" placeholder="Mochi, Luna, Biscuit..." maxlength="24" autocomplete="off">
      </div>
      <div class="form-group">
        <label for="cat-birthday">Date of birth</label>
        <input type="date" id="cat-birthday">
      </div>
      <div class="form-group">
        <label>Personality (pick up to 3)</label>
        <div class="personality-grid">${personalityTags}</div>
      </div>
      <div style="text-align: center; margin-top: 24px;">
        <button class="btn btn-secondary" data-action="back-to-wizard">Back</button>
        <button class="btn btn-primary" data-action="finish" style="margin-left: 12px;">
          Create My Cat!
        </button>
      </div>
    </div>
  `;
}

export function setupProfileListeners(container, onFinish) {
  const maxPersonalities = 3;

  container.addEventListener('click', (e) => {
    const tag = e.target.closest('.personality-tag');
    if (tag) {
      const selected = container.querySelectorAll('.personality-tag.selected');
      if (tag.classList.contains('selected')) {
        tag.classList.remove('selected');
      } else if (selected.length < maxPersonalities) {
        tag.classList.add('selected');
      }
    }

    if (e.target.closest('[data-action="finish"]')) {
      const name = container.querySelector('#cat-name').value.trim() || 'Unnamed Kitty';
      const birthday = container.querySelector('#cat-birthday').value || '';
      const personalities = Array.from(container.querySelectorAll('.personality-tag.selected'))
        .map(el => el.dataset.personality);
      onFinish({ name, birthday, personalities });
    }
  });
}

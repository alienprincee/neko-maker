// Sparkle and confetti animations

const SPARKLE_CHARS = ['\u2728', '\u2b50', '\ud83c\udf1f', '\u2734\ufe0f', '\ud83d\udcab'];

export function createSparkles(container, count = 12) {
  const existing = container.querySelector('.sparkles');
  if (existing) existing.remove();

  const sparkleContainer = document.createElement('div');
  sparkleContainer.className = 'sparkles';

  for (let i = 0; i < count; i++) {
    const sparkle = document.createElement('span');
    sparkle.className = 'sparkle';
    sparkle.textContent = SPARKLE_CHARS[Math.floor(Math.random() * SPARKLE_CHARS.length)];
    sparkle.style.left = `${Math.random() * 100}%`;
    sparkle.style.top = `${Math.random() * 100}%`;
    sparkle.style.animationDelay = `${Math.random() * 2}s`;
    sparkle.style.animationDuration = `${1.5 + Math.random() * 1.5}s`;
    sparkleContainer.appendChild(sparkle);
  }

  container.appendChild(sparkleContainer);
}

export function removeSparkles(container) {
  const existing = container.querySelector('.sparkles');
  if (existing) existing.remove();
}

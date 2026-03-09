// Cat trait definitions and SVG parameter mappings

export const SIZE_PARAMS = {
  small:  { bodyRx: 55, bodyRy: 45, headR: 38, scale: 0.75, label: 'Small', emoji: '' },
  medium: { bodyRx: 68, bodyRy: 55, headR: 44, scale: 0.9, label: 'Medium', emoji: '' },
  large:  { bodyRx: 80, bodyRy: 65, headR: 50, scale: 1.0, label: 'Large', emoji: '' },
  chonk:  { bodyRx: 100, bodyRy: 82, headR: 50, scale: 1.0, label: 'Chonk', emoji: '' }
};

export const COAT_TYPES = {
  short:  { furLines: 0, hasRuff: false, earTufts: false, label: 'Short Hair' },
  medium: { furLines: 3, hasRuff: false, earTufts: false, label: 'Medium Hair' },
  long:   { furLines: 6, hasRuff: true,  earTufts: true,  label: 'Long Hair' }
};

export const COAT_COLORS = {
  black:    { primary: '#2c2c2c', name: 'Midnight', pattern: 'solid' },
  white:    { primary: '#faf5ef', name: 'Snow', pattern: 'solid' },
  orange:   { primary: '#f4a460', name: 'Marmalade', pattern: 'solid' },
  gray:     { primary: '#9e9e9e', name: 'Silver', pattern: 'solid' },
  cream:    { primary: '#f5deb3', name: 'Cream', pattern: 'solid' },
  brown:    { primary: '#8B6914', name: 'Chocolate', pattern: 'solid' },
  tuxedo:   { primary: '#2c2c2c', secondary: '#faf5ef', name: 'Tuxedo', pattern: 'tuxedo' },
  calico:   { primary: '#faf5ef', patches: ['#f4a460', '#2c2c2c'], name: 'Calico', pattern: 'calico' },
  tabby:    { primary: '#c4883f', stripes: '#8B6914', name: 'Tabby', pattern: 'tabby' },
  siamese:  { primary: '#f5deb3', points: '#6b4226', name: 'Siamese', pattern: 'siamese' }
};

export const EYE_COLORS = {
  blue:      { color: '#4a90d9', name: 'Sapphire' },
  green:     { color: '#2ecc71', name: 'Emerald' },
  amber:     { color: '#f39c12', name: 'Amber' },
  brown:     { color: '#8B6914', name: 'Hazel' },
  violet:    { color: '#9b59b6', name: 'Violet' },
  gold:      { color: '#ffd700', name: 'Gold' },
  heterochromia: { color: '#4a90d9', color2: '#2ecc71', name: 'Heterochromia' }
};

export const BEAN_COLORS = {
  pink:     { color: '#ffb6c1', name: 'Pink' },
  peach:    { color: '#ffdab9', name: 'Peach' },
  brown:    { color: '#a0522d', name: 'Brown' },
  black:    { color: '#3a3a3a', name: 'Dark' },
  lavender: { color: '#d8b4fe', name: 'Lavender' },
  mixed:    { color: '#ffb6c1', color2: '#3a3a3a', name: 'Mixed' }
};

export const WHISKER_LENGTHS = {
  short:      { length: 25, label: 'Short' },
  medium:     { length: 40, label: 'Medium' },
  long:       { length: 55, label: 'Long' },
  extralong:  { length: 72, label: 'Extra Long' }
};

export const PERSONALITIES = [
  'Timid', 'Feisty', 'Calm', 'Lazy',
  'Playful', 'Mischievous', 'Regal', 'Chaotic',
  'Cuddly', 'Sassy', 'Derpy', 'Mysterious'
];

export const TRAITS = [
  {
    key: 'size',
    title: 'How big is your kitty?',
    options: SIZE_PARAMS,
    type: 'visual'
  },
  {
    key: 'coatType',
    title: 'What kind of fur?',
    options: COAT_TYPES,
    type: 'visual'
  },
  {
    key: 'coatColor',
    title: 'Pick a coat color!',
    options: COAT_COLORS,
    type: 'color'
  },
  {
    key: 'eyeColor',
    title: 'Choose those sparkly eyes~',
    options: EYE_COLORS,
    type: 'eye'
  },
  {
    key: 'beanColor',
    title: 'Toe bean color!',
    options: BEAN_COLORS,
    type: 'bean'
  },
  {
    key: 'whiskerLength',
    title: 'How long are those whiskers?',
    options: WHISKER_LENGTHS,
    type: 'visual'
  }
];

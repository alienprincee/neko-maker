// Cat trait definitions with CSS filter presets for PNG recoloring
// Base art is painted in neutral gray (#808080). Filters transform to target colors.

export const SIZE_PARAMS = {
  small:  { label: 'Small' },
  medium: { label: 'Medium' },
  large:  { label: 'Large' },
  chonk:  { label: 'Chonk' }
};

export const COAT_TYPES = {
  short:  { furLines: 0, hasRuff: false, earTufts: false, label: 'Short Hair' },
  medium: { furLines: 3, hasRuff: false, earTufts: false, label: 'Medium Hair' },
  long:   { furLines: 6, hasRuff: true,  earTufts: true,  label: 'Long Hair' }
};

export const COAT_COLORS = {
  black:   { primary: '#2c2c2c', name: 'Midnight',   pattern: 'solid',   filter: 'brightness(0.35) saturate(0)' },
  white:   { primary: '#faf5ef', name: 'Snow',       pattern: 'solid',   filter: 'brightness(1.95) saturate(0.1) sepia(0.1)' },
  orange:  { primary: '#f4a460', name: 'Marmalade',  pattern: 'solid',   filter: 'brightness(1.2) saturate(2.5) sepia(0.6) hue-rotate(-10deg)' },
  gray:    { primary: '#9e9e9e', name: 'Silver',     pattern: 'solid',   filter: 'brightness(1.25) saturate(0)' },
  cream:   { primary: '#f5deb3', name: 'Cream',      pattern: 'solid',   filter: 'brightness(1.7) saturate(1.2) sepia(0.4) hue-rotate(-10deg)' },
  brown:   { primary: '#8B6914', name: 'Chocolate',  pattern: 'solid',   filter: 'brightness(0.8) saturate(2.0) sepia(0.7) hue-rotate(-15deg)' },
  tuxedo:  { primary: '#2c2c2c', secondary: '#faf5ef', name: 'Tuxedo',  pattern: 'tuxedo',  filter: 'brightness(0.35) saturate(0)' },
  calico:  { primary: '#faf5ef', patches: ['#f4a460', '#2c2c2c'], name: 'Calico', pattern: 'calico', filter: 'brightness(1.95) saturate(0.1) sepia(0.1)' },
  tabby:   { primary: '#c4883f', stripes: '#8B6914', name: 'Tabby',     pattern: 'tabby',   filter: 'brightness(1.0) saturate(2.2) sepia(0.5) hue-rotate(-10deg)' },
  siamese: { primary: '#f5deb3', points: '#6b4226',  name: 'Siamese',   pattern: 'siamese', filter: 'brightness(1.7) saturate(1.2) sepia(0.4) hue-rotate(-10deg)' }
};

export const EYE_COLORS = {
  blue:          { color: '#4a90d9', name: 'Sapphire',       filter: 'brightness(1.1) saturate(3.0) hue-rotate(200deg)' },
  green:         { color: '#2ecc71', name: 'Emerald',        filter: 'brightness(1.1) saturate(3.0) hue-rotate(100deg)' },
  amber:         { color: '#f39c12', name: 'Amber',          filter: 'brightness(1.2) saturate(3.0) sepia(0.5) hue-rotate(15deg)' },
  brown:         { color: '#8B6914', name: 'Hazel',          filter: 'brightness(0.8) saturate(2.0) sepia(0.7) hue-rotate(-15deg)' },
  violet:        { color: '#9b59b6', name: 'Violet',         filter: 'brightness(1.0) saturate(2.5) hue-rotate(260deg)' },
  gold:          { color: '#ffd700', name: 'Gold',           filter: 'brightness(1.4) saturate(3.0) sepia(0.6) hue-rotate(10deg)' },
  heterochromia: { color: '#4a90d9', color2: '#2ecc71', name: 'Heterochromia',
                   filter: 'brightness(1.1) saturate(3.0) hue-rotate(200deg)',
                   filter2: 'brightness(1.1) saturate(3.0) hue-rotate(100deg)' }
};

export const BEAN_COLORS = {
  pink:     { color: '#ffb6c1', name: 'Pink',     filter: 'brightness(1.5) saturate(2.0) hue-rotate(320deg)' },
  peach:    { color: '#ffdab9', name: 'Peach',     filter: 'brightness(1.6) saturate(1.5) sepia(0.4) hue-rotate(-5deg)' },
  brown:    { color: '#a0522d', name: 'Brown',     filter: 'brightness(0.85) saturate(2.0) sepia(0.7) hue-rotate(-15deg)' },
  black:    { color: '#3a3a3a', name: 'Dark',      filter: 'brightness(0.45) saturate(0)' },
  lavender: { color: '#d8b4fe', name: 'Lavender',  filter: 'brightness(1.4) saturate(2.0) hue-rotate(260deg)' },
  mixed:    { color: '#ffb6c1', color2: '#3a3a3a', name: 'Mixed',
              filter: 'brightness(1.5) saturate(2.0) hue-rotate(320deg)',
              filter2: 'brightness(0.45) saturate(0)' }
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

// Role names are shared by the public prop types, resolver and adapter tests.
const tones = ['accent', 'danger', 'success', 'warning', 'info'] as const;

export const surfaceRoles = [
  'canvas',
  'base',
  'card',
  'elevated',
  'secondary',
  'inverse',
  'scrim',
  'handle',
  'hover',
  'hover-strong',
  'selected',
  'selected-hover',
  ...tones,
  ...tones.map(tone => `${tone}-hover` as const),
  ...tones.map(tone => `${tone}-tint` as const),
] as const;

export const textRoles = [
  'default',
  'muted',
  'disabled',
  'rating',
  'on-secondary',
  'on-inverse',
  'on-hover',
  'on-selected',
  ...tones,
  ...tones.map(tone => `on-${tone}` as const),
  ...tones.map(tone => `on-${tone}-tint` as const),
] as const;

export const borderRoles = [
  'muted',
  'default',
  'strong',
  'handle',
  'contrast',
  'input',
  'focus',
  ...tones,
] as const;

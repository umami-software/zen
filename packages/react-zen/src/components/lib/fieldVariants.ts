import { cva } from 'class-variance-authority';

// UI SDK popups stay inside the field in the DOM. Let them size to their
// anchors instead of applying the field's width to the browser top layer.
const stacked = 'zen-field--stacked';

export const fieldVariants = cva('zen-field', {
  variants: {
    orientation: {
      vertical: stacked,
      horizontal: 'zen-field--orientation-horizontal',
      responsive: [stacked, 'zen-field--orientation-responsive'],
    },
  },
  defaultVariants: { orientation: 'vertical' },
});

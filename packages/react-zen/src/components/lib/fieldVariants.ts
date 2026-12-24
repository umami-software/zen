import { cva } from 'class-variance-authority';

// UI SDK popups stay inside the field in the DOM. Let them size to their
// anchors instead of applying the field's width to the browser top layer.
const stacked = 'flex-col [&>:not([popover],.sr-only)]:w-full [&>.sr-only]:w-auto';

export const fieldVariants = cva(
  'group/field flex w-full gap-3 data-[invalid=true]:text-destructive',
  {
    variants: {
      orientation: {
        vertical: stacked,
        horizontal:
          'flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
        responsive: [
          stacked,
          '@md/field-group:flex-row @md/field-group:items-center @md/field-group:[&>:not([popover],.sr-only)]:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px',
        ],
      },
    },
    defaultVariants: { orientation: 'vertical' },
  },
);

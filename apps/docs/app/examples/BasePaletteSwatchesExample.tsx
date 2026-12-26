'use client';

import { Box, Column, Row, Text } from '@umami/react-zen';

const TOKENS = [
  'surface-base',
  'surface-secondary',
  'border-default',
  'border-focus',
  'text-muted',
  'surface-accent',
  'text-default',
] as const;

/** Shows how the base palette and theme affect semantic colors. */
export function BasePaletteSwatchesExample() {
  return (
    <Row gap="3" wrap="wrap" justifyContent="center">
      {TOKENS.map(token => (
        <Column key={token} gap="1" alignItems="center">
          <Box
            width="12"
            height="12"
            borderRadius="md"
            border
            style={{ backgroundColor: `var(--${token})` }}
          />
          <Text size="xs" color="muted">
            {token}
          </Text>
        </Column>
      ))}
    </Row>
  );
}

'use client';

import { Box, Column, Grid, Text } from '@umami/react-zen';

const TOKENS = [
  ['canvas', 'default'],
  ['card', 'default'],
  ['elevated', 'default'],
  ['secondary', 'on-secondary'],
  ['hover', 'on-hover'],
  ['selected', 'on-selected'],
  ['inverse', 'on-inverse'],
  ['accent', 'on-accent'],
  ['danger', 'on-danger'],
  ['danger-tint', 'on-danger-tint'],
  ['success', 'on-success'],
  ['success-tint', 'on-success-tint'],
  ['warning', 'on-warning'],
  ['warning-tint', 'on-warning-tint'],
  ['info', 'on-info'],
  ['info-tint', 'on-info-tint'],
] as const;

export function ThemeTokensExample() {
  return (
    <Grid columns={{ base: '2', lg: '4' }} gap="4" width="100%">
      {TOKENS.map(([surface, text]) => (
        <Column key={surface} gap="2">
          <Box
            backgroundColor={surface}
            color={text}
            border
            borderRadius="md"
            height="16"
            display="block"
            padding="3"
          >
            <Text size="lg" weight="semibold">
              Aa
            </Text>
          </Box>
          <Column>
            <Text size="xs" weight="medium">
              surface-{surface}
            </Text>
            <Text size="xs" color="muted">
              text-{text}
            </Text>
          </Column>
        </Column>
      ))}
    </Grid>
  );
}

'use client';

import { Box, Column, Row, Text } from '@umami/react-zen';
import { ACCENT_COLORS, COLOR_SHADES } from '../../../../packages/react-zen/src/lib/constants';

export function ColorSwatchesExample() {
  return (
    <Column gap="3">
      {ACCENT_COLORS.map(color => (
        <Row key={color} gap="1" alignItems="center">
          <Text style={{ width: 85 }}>{color}</Text>
          <Row gap="1">
            {COLOR_SHADES.map(shade => (
              <Box
                key={shade}
                width="8"
                height="8"
                borderRadius="md"
                backgroundColor={`${color}-${shade}`}
              />
            ))}
          </Row>
        </Row>
      ))}
    </Column>
  );
}

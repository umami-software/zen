'use client';

import { Column, SegmentedControl, SegmentedControlItem, Text } from '@umami/react-zen';
import { useState } from 'react';

const roles = [
  ['Fixed shade', '--color-blue-500'],
  ['Action', '--surface-accent'],
  ['Selection', '--surface-selected'],
] as const;

export function TokenRolesExample() {
  const [accent, setAccent] = useState('blue');

  return (
    <Column
      gap="5"
      alignItems="center"
      width="100%"
      className="@container"
      data-accent-palette={accent}
    >
      <SegmentedControl aria-label="Preview accent" value={accent} onValueChange={setAccent}>
        <SegmentedControlItem value="blue">Blue</SegmentedControlItem>
        <SegmentedControlItem value="violet">Violet</SegmentedControlItem>
        <SegmentedControlItem value="base">Base</SegmentedControlItem>
      </SegmentedControl>
      <div className="grid gap-4 @[420px]:grid-cols-3">
        {roles.map(([label, token]) => (
          <div key={token} className="flex items-center gap-3 @[420px]:flex-col @[420px]:gap-1">
            <div
              className="size-12 rounded-md @[420px]:w-full"
              style={{ backgroundColor: `var(${token})` }}
            />
            <Column gap="1" className="@[420px]:text-center">
              <Text size="sm" weight="medium">
                {label}
              </Text>
              <Text size="xs" color="muted" className="font-mono">
                {token}
              </Text>
            </Column>
          </div>
        ))}
      </div>
    </Column>
  );
}

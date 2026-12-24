'use client';

import { Column, OTPInput, OTPInputGroup, OTPInputSlot, Text } from '@umami/react-zen';
import { useState } from 'react';

export function OTPInputExample() {
  const [value, setValue] = useState('');

  return (
    <Column alignItems="center" gap="2">
      <OTPInput maxLength={6} value={value} onChange={setValue}>
        <OTPInputGroup>
          <OTPInputSlot index={0} />
          <OTPInputSlot index={1} />
          <OTPInputSlot index={2} />
          <OTPInputSlot index={3} />
          <OTPInputSlot index={4} />
          <OTPInputSlot index={5} />
        </OTPInputGroup>
      </OTPInput>
      <Text size="sm" color="muted">
        {value === '' ? 'Enter your one-time password.' : `You entered: ${value}`}
      </Text>
    </Column>
  );
}

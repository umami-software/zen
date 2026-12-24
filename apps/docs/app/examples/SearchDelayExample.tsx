import { Column, SearchInput, TextInput } from '@umami/react-zen';
import { useState } from 'react';

export function SearchDelayExample() {
  const [value, setValue] = useState('abc');

  return (
    <Column gap="4">
      <SearchInput delay={1000} onSearch={setValue} />
      <TextInput name="search" label="Search value" value={value} readOnly />
    </Column>
  );
}

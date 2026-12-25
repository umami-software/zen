'use client';

import { Column, Pagination, Text } from '@umami/react-zen';
import { useState } from 'react';

const PAGE_COUNT = 10;

export function PaginationExample() {
  const [page, setPage] = useState(1);
  return (
    <Column gap="3" alignItems="center">
      <Pagination pageCount={PAGE_COUNT} page={page} onPageChange={setPage} />
      <Text size="sm" color="muted">
        Page {page} of {PAGE_COUNT}
      </Text>
    </Column>
  );
}

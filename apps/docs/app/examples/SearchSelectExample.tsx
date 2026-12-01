import { SearchSelect, type SearchSelectItem } from '@umami/react-zen';
import { useEffect, useState } from 'react';

const countries: SearchSelectItem[] = [
  'Argentina',
  'Australia',
  'Brazil',
  'Canada',
  'Denmark',
  'France',
  'Germany',
  'India',
  'Japan',
  'Mexico',
  'Netherlands',
  'Norway',
  'Spain',
  'Sweden',
  'United Kingdom',
  'United States',
].map(name => ({ id: name.toLowerCase().replaceAll(' ', '-'), name }));

const repositories: SearchSelectItem[] = [
  'umami',
  'react-zen',
  'shiso',
  'api-client',
  'docs',
  'website',
  'cli',
].map(name => ({ id: name, name }));

export function SearchSelectExample() {
  const [value, setValue] = useState('japan');

  return (
    <SearchSelect
      label="Country"
      items={countries}
      value={value}
      onValueChange={setValue}
      className="w-64"
      triggerProps={{ className: 'w-full' }}
    />
  );
}

export function SearchSelectMultipleExample() {
  const [value, setValue] = useState(['france', 'japan']);

  return (
    <SearchSelect
      multiple
      label="Countries"
      items={countries}
      value={value}
      onValueChange={setValue}
      placeholder="Select countries"
      className="w-80"
      triggerProps={{ className: 'w-full' }}
    />
  );
}

export function SearchSelectServerExample() {
  const [value, setValue] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<SearchSelectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Stands in for a request to a search endpoint.
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setItems(repositories.filter(({ name }) => name.includes(search.toLowerCase())));
      setIsLoading(false);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  return (
    <SearchSelect
      items={items}
      value={value}
      filter={null}
      isLoading={isLoading}
      placeholder="Select a repository"
      searchPlaceholder="Search repositories"
      onSearch={setSearch}
      onValueChange={setValue}
      triggerProps={{ className: 'w-64' }}
    />
  );
}

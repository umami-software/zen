import { Combobox, SearchSelect, Select, TabsTrigger } from '../index';

const cities = [{ id: 'fr', name: 'Paris' }];
export const selections = (
  <>
    <Select items={['a', 'b']} onValueChange={value => value?.toUpperCase()} />
    <Select
      multiple
      items={['a', 'b']}
      onValueChange={values => values.map(s => s.toUpperCase())}
    />
    <Select
      items={[{ label: 'Paris', value: cities[0] }]}
      itemToStringLabel={city => city.name}
      onValueChange={city => city?.id}
    />
    <Combobox
      items={cities}
      itemToStringLabel={item => item.name}
      onValueChange={item => item?.id}
    />
    <Combobox
      multiple
      items={cities}
      itemToStringValue={item => item.id}
      onValueChange={values => values.map(city => city.name)}
    />
    <SearchSelect
      multiple
      items={cities}
      onValueChange={values => values.map(s => s.toUpperCase())}
    />
    {/* @ts-expect-error single selection never passes an array */}
    <Select<string> onValueChange={(values: string[]) => values.length} />
    {/* @ts-expect-error multiple selection requires an array callback */}
    <Combobox multiple items={cities} onValueChange={(city: string) => city.toUpperCase()} />
    {/* @ts-expect-error multiple selection requires an array callback */}
    <SearchSelect multiple items={cities} onValueChange={(id: string) => id.toUpperCase()} />
    {/* @ts-expect-error tab IDs must be explicit */}
    <TabsTrigger>Missing</TabsTrigger>
  </>
);

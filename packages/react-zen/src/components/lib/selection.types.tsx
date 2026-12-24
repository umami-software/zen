import { Calendar, Combobox, SearchSelect, Select, TabsTab } from '../index';

const cities = [{ id: 'fr', name: 'Paris' }];
export const selections = (
  <>
    <Calendar mode="single" onSelect={date => date?.getDate()} />
    <Calendar mode="single" required onSelect={date => date.getDate()} />
    <Calendar mode="multiple" onSelect={dates => dates.map(date => date.getTime())} />
    <Calendar mode="range" onSelect={({ from, to }) => to.getTime() - from.getTime()} />
    {/* @ts-expect-error multiple selection requires a list of dates */}
    <Calendar mode="multiple" selected={new Date()} />
    {/* @ts-expect-error range selection never passes a single date */}
    <Calendar mode="range" onSelect={(date: Date) => date.getDate()} />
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
    <TabsTab>Missing</TabsTab>
  </>
);

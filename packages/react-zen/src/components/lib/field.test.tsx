import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FormProvider, useForm } from 'react-hook-form';
import { Autocomplete } from '@/components/Autocomplete';
import { CheckboxGroup } from '@/components/CheckboxGroup';
import { DatePicker } from '@/components/DatePicker';
import { FormField } from '@/components/forms/FormField';
import { NumberField } from '@/components/NumberField';
import { PasswordField } from '@/components/PasswordField';
import { SearchField } from '@/components/SearchField';
import { SearchSelect } from '@/components/SearchSelect';
import { TextField } from '@/components/TextField';
import { Checkbox } from '@/components/ui/checkbox';
import { ColorPicker } from '@/components/ui/color-picker';
import {
  DateInput,
  Listbox,
  ListboxItem,
  SegmentedControl,
  TimeInput,
  TokenInput,
  TokenInputEditor,
  Tree,
} from '@/components/ui/controls';
import { FileInput } from '@/components/ui/file-input';
import { Radio, RadioGroup } from '@/components/ui/radio-group';
import { Rating } from '@/components/ui/rating';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const items = [
  { id: 'one', name: 'One' },
  { id: 'two', name: 'Two' },
];

function FormWithError({
  children,
  label = 'Field',
  initial = '',
}: {
  children: ReactElement;
  label?: string;
  initial?: unknown;
}) {
  const methods = useForm({
    defaultValues: { field: initial },
    errors: { field: { type: 'manual', message: 'Required field' } },
  });

  return (
    <FormProvider {...methods}>
      <FormField name="field" label={label} description="Helper text">
        {children}
      </FormField>
    </FormProvider>
  );
}

function getElementTag(html: string, pattern: RegExp): string {
  const match = html.match(pattern);
  assert.ok(match, `Expected element matching ${pattern} in:\n${html}`);
  return match[0];
}

function getAttr(tag: string, name: string): string | undefined {
  const match = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return match?.[1];
}

describe('field wiring contract inside FormField', () => {
  const labelableCases: Array<{
    name: string;
    element: ReactElement;
    controlPattern: RegExp;
  }> = [
    {
      name: 'TextField',
      element: <TextField />,
      controlPattern: /<input[^>]*data-slot="input-group-control"[^>]*>/,
    },
    {
      name: 'TextField (textarea)',
      element: <TextField asTextArea />,
      controlPattern: /<textarea[^>]*data-slot="input-group-control"[^>]*>/,
    },
    {
      name: 'native input',
      element: <input type="text" />,
      controlPattern: /<input[^>]*type="text"[^>]*>/,
    },
    {
      name: 'SearchField',
      element: <SearchField />,
      controlPattern: /<input[^>]*type="search"[^>]*>/,
    },
    {
      name: 'PasswordField',
      element: <PasswordField />,
      controlPattern: /<input[^>]*type="password"[^>]*>/,
    },
    {
      name: 'NumberField',
      element: <NumberField />,
      controlPattern: /<input[^>]*data-slot="number-input-control"[^>]*>/,
    },
    {
      name: 'DatePicker',
      element: <DatePicker />,
      controlPattern: /<button[^>]*data-zen="date-picker-trigger"[^>]*>/,
    },
    {
      name: 'SearchSelect (single)',
      element: <SearchSelect items={items} />,
      controlPattern: /<button[^>]*data-zen="search-select"[^>]*>/,
    },
    {
      name: 'Autocomplete',
      element: <Autocomplete items={['Alpha', 'Beta']} />,
      controlPattern: /<input[^>]*data-slot="autocomplete-input"[^>]*>/,
    },
    {
      name: 'Select',
      element: (
        <Select>
          <SelectTrigger>
            <SelectValue placeholder="Choose" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="one">One</SelectItem>
          </SelectContent>
        </Select>
      ),
      controlPattern: /<button[^>]*data-slot="select-trigger"[^>]*>/,
    },
  ];

  for (const testCase of labelableCases) {
    it(`wires id, label, aria-invalid, and aria-describedby on ${testCase.name}`, () => {
      const html = renderToStaticMarkup(<FormWithError>{testCase.element}</FormWithError>);
      const control = getElementTag(html, testCase.controlPattern);
      const label = getElementTag(html, /<label[^>]*data-slot="field-label"[^>]*>/);
      const description = getElementTag(html, /<p[^>]*data-slot="field-description"[^>]*>/);
      const error = getElementTag(html, /<div[^>]*data-slot="field-error"[^>]*>/);

      const controlId = getAttr(control, 'id');
      const labelFor = getAttr(label, 'for');
      const descId = getAttr(description, 'id');
      const errorId = getAttr(error, 'id');
      const describedBy = getAttr(control, 'aria-describedby') ?? '';

      assert.ok(controlId, `${testCase.name} control must have an id`);
      assert.equal(labelFor, controlId, `${testCase.name} label htmlFor must match control id`);
      assert.equal(getAttr(control, 'aria-invalid'), 'true');
      assert.ok(descId && describedBy.split(/\s+/).includes(descId));
      assert.ok(errorId && describedBy.split(/\s+/).includes(errorId));
    });
  }

  it('does not put aria-invalid on NumberField outer wrapper div and links steppers to input id', () => {
    const html = renderToStaticMarkup(
      <FormWithError>
        <NumberField />
      </FormWithError>,
    );
    const root = getElementTag(html, /<div[^>]*data-zen="number-field"[^>]*>/);
    const input = getElementTag(html, /<input[^>]*data-slot="number-input-control"[^>]*>/);
    const dec = getElementTag(html, /<button[^>]*data-zen="number-field-decrement"[^>]*>/);
    assert.equal(getAttr(root, 'aria-invalid'), undefined);
    assert.equal(getAttr(input, 'name'), undefined);
    assert.equal(getAttr(dec, 'aria-controls'), getAttr(input, 'id'));
  });

  it('merges local description with enclosing FormField wiring', () => {
    const html = renderToStaticMarkup(
      <FormWithError>
        <TextField description="Work email" />
      </FormWithError>,
    );
    const input = getElementTag(html, /<input[^>]*data-slot="input-group-control"[^>]*>/);
    const label = getElementTag(html, /<label[^>]*data-slot="field-label"[^>]*>/);
    const error = getElementTag(html, /<div[^>]*data-slot="field-error"[^>]*>/);
    const describedBy = (getAttr(input, 'aria-describedby') ?? '').split(/\s+/);

    assert.equal(getAttr(input, 'aria-invalid'), 'true');
    assert.equal(getAttr(label, 'for'), getAttr(input, 'id'));
    assert.ok(describedBy.includes(getAttr(error, 'id') ?? ''));
    assert.match(html, /Work email/);
  });

  it('aligns explicit id between label and control and preserves default data-slot="field"', () => {
    const html = renderToStaticMarkup(<TextField id="email" label="Email" error="Invalid" />);
    const input = getElementTag(html, /<input[^>]*data-slot="input-group-control"[^>]*>/);
    const label = getElementTag(html, /<label[^>]*data-slot="field-label"[^>]*>/);
    const shell = getElementTag(html, /<div[^>]*data-slot="field"[^>]*>/);

    assert.equal(getAttr(input, 'id'), 'email');
    assert.equal(getAttr(label, 'for'), 'email');
    assert.equal(getAttr(shell, 'data-orientation'), 'vertical');
  });

  it('propagates disabled state to Listbox options', () => {
    const html = renderToStaticMarkup(
      <Listbox disabled multiple>
        <ListboxItem value="a">A</ListboxItem>
      </Listbox>,
    );
    const option = getElementTag(html, /<div[^>]*role="option"[^>]*>/);
    assert.equal(getAttr(option, 'aria-disabled'), 'true');
  });

  const groupCases: Array<{
    initial?: unknown;
    name: string;
    element: ReactElement;
    controlPattern: RegExp;
  }> = [
    {
      name: 'ColorPicker',
      initial: '#336699',
      element: <ColorPicker />,
      controlPattern: /<[^>]*data-slot="color-picker"[^>]*>/,
    },
    {
      name: 'DateInput',
      initial: null,
      element: <DateInput />,
      controlPattern: /<[^>]*data-slot="date-input"[^>]*>/,
    },
    {
      name: 'TimeInput',
      initial: null,
      element: <TimeInput />,
      controlPattern: /<[^>]*data-slot="time-input"[^>]*>/,
    },
    {
      name: 'Rating',
      initial: 3,
      element: <Rating />,
      controlPattern: /<[^>]*data-slot="rating"[^>]*>/,
    },
    {
      name: 'FileInput',
      initial: [],
      element: <FileInput />,
      controlPattern: /<[^>]*data-slot="file-input"[^>]*>/,
    },
    {
      name: 'Listbox',
      initial: null,
      element: <Listbox />,
      controlPattern: /<[^>]*data-slot="listbox"[^>]*>/,
    },
    {
      name: 'SegmentedControl',
      initial: null,
      element: <SegmentedControl />,
      controlPattern: /<[^>]*data-slot="segmented-control"[^>]*>/,
    },
    {
      name: 'TokenInput',
      initial: [],
      element: (
        <TokenInput>
          <TokenInputEditor />
        </TokenInput>
      ),
      controlPattern: /<[^>]*data-slot="token-input-editor"[^>]*>/,
    },
    {
      name: 'Tree',
      initial: null,
      element: <Tree mode="single" items={[]} />,
      controlPattern: /<[^>]*data-slot="tree"[^>]*>/,
    },
    {
      name: 'Listbox (multiple)',
      initial: ['a'],
      element: (
        <Listbox multiple>
          <ListboxItem value="a">A</ListboxItem>
        </Listbox>
      ),
      controlPattern: /<div[^>]*role="listbox"[^>]*>/,
    },
    {
      name: 'CheckboxGroup',
      element: (
        <CheckboxGroup>
          <Checkbox value="a" />
        </CheckboxGroup>
      ),
      controlPattern: /<div[^>]*data-slot="checkbox-group"[^>]*>/,
    },
    {
      name: 'RadioGroup',
      element: (
        <RadioGroup>
          <Radio value="a" />
        </RadioGroup>
      ),
      controlPattern: /<div[^>]*data-slot="radio-group"[^>]*>/,
    },
    {
      name: 'SearchSelect (multiple)',
      element: <SearchSelect multiple items={items} />,
      controlPattern: /<button[^>]*data-zen="search-select"[^>]*>/,
    },
  ];

  for (const testCase of groupCases) {
    it(`uses aria-labelledby (never label[for]) and marks ${testCase.name} invalid`, () => {
      const html = renderToStaticMarkup(
        <FormWithError initial={testCase.initial}>{testCase.element}</FormWithError>,
      );
      const control = getElementTag(html, testCase.controlPattern);
      const label = getElementTag(html, /<div[^>]*data-slot="field-label"[^>]*>/);
      const error = getElementTag(html, /<div[^>]*data-slot="field-error"[^>]*>/);

      assert.equal(html.includes('<label '), false, `${testCase.name} must not render <label for>`);
      const labelId = getAttr(label, 'id');
      const errorId = getAttr(error, 'id');
      const labelledBy = getAttr(control, 'aria-labelledby') ?? '';
      const describedBy = getAttr(control, 'aria-describedby') ?? '';

      assert.equal(getAttr(control, 'aria-invalid'), 'true');
      assert.ok(labelId && labelledBy.split(/\s+/).includes(labelId));
      assert.ok(errorId && describedBy.split(/\s+/).includes(errorId));
    });
  }
});

describe('field wiring contract with standalone props', () => {
  it('wires label, description, error, and aria-invalid identically on standalone controls', () => {
    const controls: Array<{ name: string; element: ReactElement; pattern: RegExp }> = [
      {
        name: 'TextField',
        element: <TextField label="Email" description="Work email" error="Invalid email" />,
        pattern: /<input[^>]*data-slot="input-group-control"[^>]*>/,
      },
      {
        name: 'NumberField',
        element: <NumberField label="Count" description="Max 10" error="Too high" />,
        pattern: /<input[^>]*data-slot="number-input-control"[^>]*>/,
      },
      {
        name: 'DatePicker',
        element: <DatePicker label="Date" description="Start" error="Required" />,
        pattern: /<button[^>]*data-zen="date-picker-trigger"[^>]*>/,
      },
      {
        name: 'SearchSelect',
        element: (
          <SearchSelect items={items} label="Item" description="Pick one" error="Required" />
        ),
        pattern: /<button[^>]*aria-invalid="true"[^>]*>/,
      },
      {
        name: 'Autocomplete',
        element: (
          <Autocomplete items={['A']} label="City" description="Any city" error="Required" />
        ),
        pattern: /<input[^>]*data-slot="autocomplete-input"[^>]*>/,
      },
    ];

    for (const c of controls) {
      const html = renderToStaticMarkup(c.element);
      const control = getElementTag(html, c.pattern);
      const error = getElementTag(html, /<div[^>]*data-slot="field-error"[^>]*>/);
      const desc = getElementTag(html, /<p[^>]*data-slot="field-description"[^>]*>/);

      assert.equal(getAttr(control, 'aria-invalid'), 'true', `${c.name} should be aria-invalid`);
      const describedBy = (getAttr(control, 'aria-describedby') ?? '').split(/\s+/);
      assert.ok(describedBy.includes(getAttr(error, 'id') ?? ''), `${c.name} missing error id`);
      assert.ok(describedBy.includes(getAttr(desc, 'id') ?? ''), `${c.name} missing desc id`);
    }
  });
});

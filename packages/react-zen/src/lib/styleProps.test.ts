import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { ACCENT_PALETTES, BASE_PALETTES } from '../components/hooks/useTheme';
import { responsiveCSS } from '../styles/responsive';
import { borderRoles, surfaceRoles, textRoles } from './colorTokens';
import { palette } from './palette';
import { getCssColorValue, resolveStyleProps } from './styleProps';
import type { TailwindColor } from './types';

describe('resolveStyleProps', () => {
  it('resolves secondary fills independently of muted text and borders', () => {
    const { style } = resolveStyleProps({
      backgroundColor: 'secondary',
      color: 'muted',
      borderColor: 'muted',
      hover: { backgroundColor: 'hover' },
    });
    assert.deepEqual(style, {
      '--zen-base-background-color': 'var(--surface-secondary)',
      '--zen-base-color': 'var(--text-muted)',
      '--zen-base-border-color': 'var(--border-muted)',
      '--zen-hover-background-color': 'var(--surface-hover)',
    });
    assert.deepEqual(resolveStyleProps({ backgroundColor: true, color: 'on-secondary' }).style, {
      '--zen-base-background-color': 'var(--surface-secondary)',
      '--zen-base-color': 'var(--text-on-secondary)',
    });
  });

  it('mixes presets, CSS values and CSS-wide keywords in mobile-first order', () => {
    const { style, className } = resolveStyleProps({
      width: { lg: 'inherit', base: '100%', md: 'auto' },
      columns: { lg: '200px 1fr', base: '1' },
      rows: '3',
      areas: '"main aside"',
      maxHeight: { md: 'none', base: '200px' },
      justifySelf: { base: 'start', md: 'self-end', lg: 'baseline' },
    });
    assert.deepEqual(style, {
      '--zen-base-width': '100%',
      '--zen-md-width': 'auto',
      '--zen-base-grid-template-columns': 'repeat(1, minmax(0, 1fr))',
      '--zen-lg-grid-template-columns': '200px 1fr',
      '--zen-base-grid-template-rows': 'repeat(3, minmax(0, 1fr))',
      '--zen-base-max-height': '200px',
      '--zen-md-max-height': 'none',
      '--zen-base-justify-self': 'start',
      '--zen-md-justify-self': 'self-end',
      '--zen-lg-justify-self': 'baseline',
      gridTemplateAreas: '"main aside"',
    });
    assert.ok(className);
    assert.match(className, /zen-base-width .*zen-md-width .*zen-lg-width-inherit/);
    const css = responsiveCSS();
    for (const name of className.split(' ')) assert.ok(css.includes(`.${name}{`), name);
  });
  it('handles negative and fractional spacing, boolean defaults and border sides', () => {
    assert.deepEqual(
      resolveStyleProps({
        padding: { md: true },
        gap: true,
        marginLeft: '-1.5',
        border: { base: 'top', lg: 'none' },
        borderWidth: 'md',
        borderColor: 'red',
        opacity: '0',
      }).style,
      {
        '--zen-md-padding-inline': 'var(--space-3)',
        '--zen-md-padding-block': 'var(--space-2)',
        '--zen-base-gap': 'var(--space-3)',
        '--zen-base-margin-left': 'calc(-1 * var(--space-1_5))',
        '--zen-base-border-width': '2px 0 0 0',
        '--zen-lg-border-width': '0',
        '--zen-base-border-color': 'var(--color-red-500)',
        '--zen-base-opacity': 0,
      },
    );
  });
  it('restores whitespace and combines decorations when responsive booleans change', () => {
    assert.deepEqual(
      resolveStyleProps({
        italic: { base: false, md: true, lg: false },
        truncate: { base: true, md: false },
        whitespace: 'pre-wrap',
        strikethrough: { base: true, lg: false },
        underline: { md: true, xl: false },
      }).style,
      {
        '--zen-base-overflow': 'hidden',
        '--zen-base-text-overflow': 'ellipsis',
        '--zen-base-white-space': 'nowrap',
        '--zen-md-overflow': 'visible',
        '--zen-md-text-overflow': 'clip',
        '--zen-md-white-space': 'pre-wrap',
        '--zen-md-font-style': 'italic',
        '--zen-lg-font-style': 'normal',
        '--zen-base-text-decoration-line': 'line-through',
        '--zen-md-text-decoration-line': 'underline line-through',
        '--zen-lg-text-decoration-line': 'underline',
        '--zen-xl-text-decoration-line': 'none',
      },
    );
    assert.equal(resolveStyleProps({ italic: false, truncate: false }).className, undefined);
  });
  it('separates brand, highlights, selection and focus in every role', () => {
    assert.deepEqual(
      resolveStyleProps({
        backgroundColor: 'accent',
        color: 'on-accent',
        borderColor: 'accent',
        decorationColor: 'accent',
        hover: { backgroundColor: 'hover', color: 'on-hover', opacity: '80' },
        focus: { borderColor: 'focus' },
        active: { backgroundColor: 'selected', color: 'on-selected' },
      }).style,
      {
        '--zen-base-color': 'var(--text-on-accent)',
        '--zen-base-background-color': 'var(--surface-accent)',
        '--zen-base-border-color': 'var(--border-accent)',
        '--zen-base-text-decoration-color': 'var(--text-accent)',
        '--zen-hover-background-color': 'var(--surface-hover)',
        '--zen-hover-color': 'var(--text-on-hover)',
        '--zen-hover-opacity': 0.8,
        '--zen-focus-border-color': 'var(--border-focus)',
        '--zen-active-background-color': 'var(--surface-selected)',
        '--zen-active-color': 'var(--text-on-selected)',
      },
    );
  });
  it('keeps caller styles and class names', () => {
    const { style, className } = resolveStyleProps(
      { padding: '4', fill: true, order: 0 },
      { className: 'custom', style: { padding: 2, flex: 2 } },
    );
    assert.equal(className, 'zen-base-padding custom');
    assert.deepEqual(style, {
      padding: 2,
      flex: 2,
      order: 0,
      '--zen-base-padding': 'var(--space-4)',
    });
  });
  it('resolves SVG colors using text roles and fixed OKLCH values', () => {
    assert.equal(getCssColorValue(true), 'var(--text-default)');
    assert.equal(getCssColorValue('accent'), 'var(--text-accent)');
    assert.equal(getCssColorValue('on-danger-tint'), 'var(--text-on-danger-tint)');
    assert.equal(getCssColorValue('transparent'), 'transparent');
    assert.equal(getCssColorValue('blue'), 'oklch(62.3% 0.214 259.815)');
    assert.equal(getCssColorValue('red-600'), 'oklch(57.7% 0.245 27.325)');
    assert.equal(getCssColorValue('blush'), 'oklch(55.6% 0.0272 355)');
    assert.equal(getCssColorValue('blush-75'), 'oklch(97.8% 0.0026 355)');
    assert.equal(getCssColorValue(undefined), undefined);
  });
  it('rejects obsolete color names in props, states and SVGs', () => {
    const { style } = resolveStyleProps({
      // @ts-expect-error Use default text.
      color: 'foreground',
      // @ts-expect-error Use the base surface.
      backgroundColor: 'background',
      // @ts-expect-error Use the focus border.
      borderColor: 'ring',
      // @ts-expect-error Use danger for status colors.
      hover: { color: 'destructive' },
    });
    assert.equal(style, undefined);
    // @ts-expect-error Use accent for the brand color.
    assert.equal(getCssColorValue('primary'), undefined);
    // @ts-expect-error Invalid palette shade.
    assert.equal(getCssColorValue('blush-75-100'), undefined);
  });
  it('provides CSS variables for the public palette and keeps the optional adapter in sync', () => {
    const read = (name: string) =>
      readFileSync(new URL(`../styles/${name}.css`, import.meta.url), 'utf8');
    const tokens = read('tokens');
    const css = tokens + read('palette');
    for (const name of ACCENT_PALETTES) {
      if (name === 'base') continue;
      const block = tokens.split(`[data-accent-palette="${name}"] {`)[1].split('}')[0];
      for (const mode of ['light', 'dark']) {
        const shade = block.match(
          new RegExp(`--accent-${mode}: var\\(--color-${name}-(\\d+)\\)`),
        )?.[1];
        assert.ok(shade && tokens.includes(`--color-${name}-${shade}:`), `${name} ${mode}`);
      }
    }
    for (const [color, shades] of Object.entries(palette)) {
      for (const shade of Object.keys(shades)) {
        const token = `--color-${color}-${shade}`;
        assert.ok(css.includes(`${token}: ${shades[shade]};`), token);
        assert.deepEqual(resolveStyleProps({ color: `${color}-${shade}` as TailwindColor }).style, {
          '--zen-base-color': `var(${token})`,
        });
      }
    }
    for (const name of BASE_PALETTES) {
      const block = css.split(`[data-base-palette="${name}"] {`)[1].split('}')[0];
      for (const shade of Object.keys(palette[name])) {
        assert.ok(block.includes(`--color-base-${shade}: var(--color-${name}-${shade});`));
      }
    }
    const adapter = read('tailwind');
    for (const [role, names] of Object.entries({
      surface: surfaceRoles,
      text: textRoles,
      border: borderRoles,
    })) {
      for (const name of names) {
        const token = `--${role}-${name}`;
        assert.ok(css.includes(`${token}:`), token);
        assert.ok(adapter.includes(`var(${token})`), token);
      }
    }
  });
});

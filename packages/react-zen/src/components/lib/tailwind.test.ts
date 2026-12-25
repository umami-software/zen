import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getCssColorValue, getStyleSafelist, resolveStyleProps } from './tailwind';

describe('resolveStyleProps', () => {
  it('preserves custom CSS values alongside presets in responsive sizing props', () => {
    const result = resolveStyleProps({
      width: { base: '100%', md: 'auto' },
    });

    assert.equal(result.className, 'w-(--zen-w) md:w-auto');
    assert.deepEqual(result.style, { '--zen-w': '100%' });
  });

  it('supports custom values at non-base breakpoints for sizing and grid templates', () => {
    const grid = resolveStyleProps({
      columns: { base: '1', lg: '200px 1fr' },
    });

    assert.equal(grid.className, 'grid-cols-1 lg:grid-cols-(--zen-cols-lg)');
    assert.deepEqual(grid.style, { '--zen-cols-lg': '200px 1fr' });

    const reversed = resolveStyleProps({
      columns: { base: '200px 1fr', lg: '3' },
    });

    assert.equal(reversed.className, 'grid-cols-(--zen-cols) lg:grid-cols-3');
    assert.deepEqual(reversed.style, { '--zen-cols': '200px 1fr' });
  });

  it('keeps scalar custom sizing and grid templates as direct inline styles', () => {
    const result = resolveStyleProps({
      width: '240px',
      columns: '200px 1fr',
      areas: '"nav main"',
    });

    assert.equal(result.className, undefined);
    assert.deepEqual(result.style, {
      width: '240px',
      gridTemplateColumns: '200px 1fr',
      gridTemplateAreas: '"nav main"',
    });
  });

  it('prefixes every class in multi-class responsive values', () => {
    const padding = resolveStyleProps({
      padding: { md: true },
    });
    assert.equal(padding.className, 'md:px-3 md:py-2');

    const border = resolveStyleProps({
      border: { base: true, lg: 'none' },
    });
    assert.equal(border.className, 'border border-default lg:border-0');

    const borderTop = resolveStyleProps({
      border: { sm: 'top' },
    });
    assert.equal(borderTop.className, 'sm:border-t sm:border-default');
  });

  it('handles responsive boolean typography props without leaking base classes', () => {
    assert.equal(
      resolveStyleProps({ truncate: { base: false, md: true } }).className,
      'md:truncate',
    );
    assert.equal(
      resolveStyleProps({ truncate: { base: true, md: false } }).className,
      'truncate md:overflow-visible md:text-clip md:whitespace-normal',
    );
    assert.equal(
      resolveStyleProps({ italic: { base: false, md: true, lg: false } }).className,
      'md:italic lg:not-italic',
    );
    assert.equal(
      resolveStyleProps({ underline: { base: true, md: false } }).className,
      'underline md:no-underline',
    );
    assert.equal(
      resolveStyleProps({ strikethrough: { base: true, md: false } }).className,
      'line-through md:no-underline',
    );
    assert.equal(
      resolveStyleProps({
        strikethrough: { base: true, md: false },
        underline: { md: true },
      }).className,
      'line-through md:underline',
    );
    assert.equal(
      resolveStyleProps({
        truncate: { base: true, md: false },
        whitespace: { md: 'pre-wrap' },
      }).className,
      'truncate md:overflow-visible md:text-clip md:whitespace-pre-wrap',
    );
    assert.equal(
      resolveStyleProps({
        truncate: { base: true, md: false },
        whitespace: 'pre-wrap',
      }).className,
      'whitespace-pre-wrap truncate md:overflow-visible md:text-clip md:whitespace-pre-wrap',
    );
    assert.equal(resolveStyleProps({ truncate: false, italic: false }).className, undefined);
  });

  it('preserves explicit borderColor when border is responsive', () => {
    const result = resolveStyleProps({
      border: { md: true },
      borderColor: 'red',
    });

    assert.equal(result.className, 'md:border border-red-500');
  });

  it('handles CSS-wide keywords directly instead of via custom properties', () => {
    const result = resolveStyleProps({
      columns: { base: '1', md: 'inherit' },
    });

    assert.equal(result.className, 'grid-cols-1 md:[grid-template-columns:inherit]');
    assert.equal(result.style, undefined);
  });

  it('maps responsive justifySelf to Tailwind classes and preserves self-relative values', () => {
    const result = resolveStyleProps({
      justifySelf: { base: 'start', md: 'self-end', lg: 'baseline' },
    });

    assert.equal(
      result.className,
      'justify-self-start md:[justify-self:self-end] lg:[justify-self:baseline]',
    );
    assert.equal(result.style, undefined);
  });

  it('treats maxHeight="auto" as a non-preset custom value rather than nonexistent max-h-auto', () => {
    const result = resolveStyleProps({
      maxHeight: { base: '200px', md: 'none' },
    });
    assert.equal(result.className, 'max-h-(--zen-max-h) md:max-h-none');
    assert.deepEqual(result.style, { '--zen-max-h': '200px' });
  });

  it('emits responsive breakpoints in canonical mobile-first order regardless of key order', () => {
    const result = resolveStyleProps({
      padding: { lg: '8', base: '2', sm: '4' },
    });

    assert.equal(result.className, 'p-2 sm:p-4 lg:p-8');
  });

  it('resolves theme tokens, aliases, palette colors, and hover/focus/active state styles', () => {
    const result = resolveStyleProps({
      color: 'muted',
      backgroundColor: 'blue',
      borderColor: 'red-500',
      hover: { backgroundColor: 'accent', color: true, opacity: '80' },
      focus: { borderColor: 'ring' },
      active: { opacity: '90' },
    });

    assert.equal(
      result.className,
      'text-muted bg-blue-500 border-red-500 hover:text-default hover:bg-accent hover:opacity-80 focus:border-ring active:opacity-90',
    );
  });

  it('distinguishes brand, highlighted items and selected items across color roles', () => {
    const result = resolveStyleProps({
      backgroundColor: 'accent',
      color: 'on-accent',
      borderColor: 'accent',
      hover: { backgroundColor: 'hover', color: 'on-hover' },
      focus: { borderColor: 'focus' },
      active: { backgroundColor: 'selected', color: 'on-selected' },
      decorationColor: 'accent',
    });

    assert.equal(
      result.className,
      'text-on-accent bg-accent border-accent hover:text-on-hover hover:bg-hover focus:border-focus active:text-on-selected active:bg-selected decoration-accent',
    );
    assert.equal(getCssColorValue('accent'), 'var(--text-accent)');
    assert.equal(getCssColorValue('on-danger-tint'), 'var(--text-on-danger-tint)');
  });

  it('merges base className and style without dropping caller overrides', () => {
    const result = resolveStyleProps(
      { padding: '4', width: { base: '100%', md: 'auto' }, fill: true },
      { className: 'p-8 custom', style: { color: 'red' } },
    );

    assert.equal(result.className, 'w-(--zen-w) md:w-auto p-8 custom');
    assert.deepEqual(result.style, { color: 'red', '--zen-w': '100%', flex: 1 });
  });
});

describe('getCssColorValue', () => {
  it('resolves semantic tokens, aliases, transparent, and Tailwind palette hex values', () => {
    assert.equal(getCssColorValue(true), 'var(--text-default)');
    assert.equal(getCssColorValue('muted'), 'var(--text-muted)');
    assert.equal(getCssColorValue('transparent'), 'transparent');
    assert.equal(getCssColorValue('blue'), '#3b82f6');
    assert.equal(getCssColorValue('red-600'), '#dc2626');
    assert.equal(getCssColorValue(undefined), undefined);
  });
});

describe('getStyleSafelist', () => {
  it('includes responsive maps, boolean resets, custom vars, and state colors as data', () => {
    const safelist = getStyleSafelist().join('\n');

    assert.match(safelist, /justify-self-start/);
    assert.match(safelist, /not-italic/);
    assert.match(safelist, /w-\(--zen-w\)/);
    assert.match(safelist, /lg:grid-cols-\(--zen-cols-lg\)/);
    assert.match(safelist, /text-\{transparent,default,muted/);
    assert.match(safelist, /hover:,focus:,active:/);
  });
});

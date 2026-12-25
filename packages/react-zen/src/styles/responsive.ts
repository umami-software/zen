import { BREAKPOINT_MIN_WIDTHS, Breakpoints } from '../lib/breakpoints';
import { colors, keywords, responsiveProperties, sizes, states } from '../lib/styleRules';

// One rule per property and breakpoint, independent of the number of allowed values.
export function responsiveCSS() {
  const blocks: string[] = [];
  for (const bp of Breakpoints) {
    const properties =
      bp === 'base'
        ? [...responsiveProperties, ...colors, 'text-decoration-color']
        : responsiveProperties;
    const rules = properties.map(property => {
      const name = `zen-${bp}-${property}`;
      if (property === 'space-x' || property === 'space-y') {
        const side = property === 'space-x' ? 'inline' : 'block';
        return `.${name}>:not(:last-child){margin-${side}-end:var(--${name})}`;
      }
      return `.${name}{${property}:var(--${name})}`;
    });
    for (const property of sizes)
      for (const keyword of keywords) {
        rules.push(`.zen-${bp}-${property}-${keyword}{${property}:${keyword}}`);
      }
    const css = rules.join('\n');
    blocks.push(
      bp === 'base' ? css : `@media (min-width:${BREAKPOINT_MIN_WIDTHS[bp] / 16}rem){${css}}`,
    );
  }
  for (const state of states) {
    const css = [...colors, 'opacity']
      .map(property => {
        const name = `zen-${state}-${property}`;
        return `.${name}:${state}{${property}:var(--${name})}`;
      })
      .join('\n');
    blocks.push(state === 'hover' ? `@media (hover:hover){${css}}` : css);
  }
  return blocks.join('\n');
}

import { execFileSync } from 'node:child_process';
import { watch } from 'node:fs';
import fs from 'node:fs/promises';
import { transform } from 'esbuild';
import { responsiveCSS } from './src/styles/responsive.ts';

const order = '@layer ui-sdk, theme, base, zen, components, utilities;';
const read = file => fs.readFile(file, 'utf8');
const layer = (name, css) => `@layer ${name} {\n${css}\n}`;

// Shared surfaces precede controls, then widgets that compose those controls.
function componentLayer(file) {
  // Field layout sizes child controls, including triggers with an intrinsic width.
  if (file === 'lib/fieldVariants.css') return 'widgets';
  if (file.startsWith('lib/')) return 'shared';
  if (
    /^ui\/(button|badge|input|textarea|table|skeleton|separator|popover|dialog|select|toggle)\.css$/.test(
      file,
    ) ||
    file.startsWith('Spinner')
  )
    return 'controls';
  if (file === 'ui/input-group.css') return 'groups';
  if (file.startsWith('ui/') || file.endsWith('Controls.css')) return 'parts';
  return 'widgets';
}

async function build(fresh = false) {
  const sdk = await read(new URL(import.meta.resolve('@ui-sdk/core/layer.css')));
  const files = (await fs.readdir('src/components', { recursive: true }))
    .filter(file => file.endsWith('.css'))
    .sort();
  const groups = { shared: [], controls: [], groups: [], parts: [], widgets: [] };
  for (const file of files) groups[componentLayer(file)].push(read(`src/components/${file}`));
  const components = await Promise.all(
    Object.entries(groups).map(async ([name, sheets]) =>
      layer(`zen.${name}`, (await Promise.all(sheets)).join('\n')),
    ),
  );
  const props = fresh
    ? execFileSync(
        'tsx',
        [
          '-e',
          "import {responsiveCSS} from './src/styles/responsive.ts'; console.log(responsiveCSS())",
        ],
        { encoding: 'utf8' },
      )
    : responsiveCSS();
  const css = [
    order,
    sdk,
    layer('base', await read('src/styles/base.css')),
    await read('src/styles/palette.css'),
    await read('src/styles/tokens.css'),
    await read('src/styles/aliases.css'),
    await read('src/styles/animations.css'),
    ...components,
    layer('zen.adjustments', await read('src/styles/zen.css')),
    layer('zen.props', props),
  ].join('\n');
  const result = await transform(css, { loader: 'css', minify: true });
  if (result.warnings.length) throw new Error(result.warnings.map(w => w.text).join('\n'));
  await Promise.all([
    fs.writeFile('layer.css', `${order}\n${sdk}`),
    fs.writeFile('styles.css', result.code),
    fs.writeFile('styles.full.css', result.code),
  ]);
}

await build();
if (process.argv.includes('--watch')) {
  let timer;
  watch('src', { recursive: true }, (_, file) => {
    if (!file || !/\.css$|(?:responsive|styleRules|breakpoints)\.ts$/.test(file)) return;
    clearTimeout(timer);
    timer = setTimeout(() => build(true).catch(console.error), 100);
  });
}

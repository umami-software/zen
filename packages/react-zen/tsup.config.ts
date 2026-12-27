// tsup.config.ts
import { defineConfig } from 'tsup';

export default defineConfig(({ watch }) => ({
  // Separate entry chunks let consumers discard unrelated widget dependencies.
  entry: {
    index: 'src/components/index.ts',
    ...Object.fromEntries(
      [
        'DataTable',
        'ZenProvider',
        'SearchSelect',
        'forms/FormField',
        'ui/otp-input',
        'ui/resizable',
        'ui/button',
        'ui/tabs',
        'ui/switch',
        'ui/combobox',
        'ui/select',
        'ui/dialog',
        'ui/popover',
        'ui/tooltip',
        'ui/menu',
      ].map(name => [`parts/${name}`, `src/components/${name}.tsx`]),
    ),
  },
  format: ['cjs', 'esm'],
  dts: { entry: ['src/components/index.ts'] },
  splitting: true,
  sourcemap: true,
  // Keep the built files available while the docs server starts and reloads.
  clean: !watch,
  treeshake: true,
  skipNodeModulesBundle: true,
  external: [
    'react',
    'react-dom',
    'react/jsx-runtime',
    '@ui-sdk/core',
    '@ui-sdk/react',
    '@tanstack/react-table',
    'react-hook-form',
    'zustand',
    'recharts',
    'cn',
    'lucide-react',
    'shiki',
  ],
  onSuccess: async () => {
    const fs = await import('node:fs/promises');
    const files = ['dist/index.js', 'dist/index.mjs'];
    for (const file of files) {
      let content = await fs.readFile(file, 'utf-8');
      // Mark the entry as a client module boundary. Done here rather than via
      // `banner` because tsup's treeshake pass strips (and warns about)
      // module-level directives.
      if (!content.startsWith("'use client';")) {
        const mapFile = `${file}.map`;
        const map = JSON.parse(await fs.readFile(mapFile, 'utf-8'));
        // The directive adds one generated line before the mapped bundle.
        map.mappings = `;${map.mappings}`;
        await fs.writeFile(mapFile, JSON.stringify(map));
        content = `'use client';
${content}`;
      }
      await fs.writeFile(file, content);
    }
  },
  // Keep source paths relative and embed source text for downstream debuggers.
  esbuildOptions(options) {
    options.sourcesContent = true;
  },
  outDir: 'dist',
}));

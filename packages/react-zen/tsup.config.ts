// tsup.config.ts
import { defineConfig } from 'tsup';

export default defineConfig({
  // Separate entry chunks let consumers discard unrelated widget dependencies.
  entry: {
    index: 'src/components/index.ts',
    ...Object.fromEntries(
      [
        'DataTable',
        'ZenProvider',
        'SearchSelect',
        'forms/FormField',
        'ui/input-otp',
        'ui/resizable',
        'ui/button',
        'ui/tabs',
        'ui/switch',
        'ui/combobox',
        'ui/select',
        'ui/dialog',
        'ui/popover',
        'ui/tooltip',
        'ui/dropdown-menu',
      ].map(name => [`parts/${name}`, `src/components/${name}.tsx`]),
    ),
  },
  format: ['cjs', 'esm'],
  dts: { entry: ['src/components/index.ts'] },
  splitting: true,
  sourcemap: true,
  clean: true,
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
    'react-day-picker',
    'recharts',
    'cn',
    'tailwind-merge',
    'tailwind-variants',
    'lucide-react',
    'shiki',
  ],
  esbuildPlugins: [
    {
      name: 'ignore-css',
      setup(build) {
        // Mark CSS imports as external with empty content to strip them from bundle
        build.onResolve({ filter: /\.css$/ }, args => ({
          path: args.path,
          external: true,
          sideEffects: false,
        }));
      },
    },
  ],
  // Ignore CSS import warnings since we handle CSS separately via styles.css
  onSuccess: async () => {
    const fs = await import('node:fs/promises');
    // Remove CSS imports from the built files
    const files = ['dist/index.js', 'dist/index.mjs'];
    for (const file of files) {
      let content = await fs.readFile(file, 'utf-8');
      content = content.replace(/^import\s+['"]\.\/[^'"]+\.css['"];?\s*$/gm, match =>
        match.replace(/[^\n]/g, ''),
      );
      content = content.replace(/^require\(['"]\.\/[^'"]+\.css['"]\);?\s*$/gm, match =>
        match.replace(/[^\n]/g, ''),
      );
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
});

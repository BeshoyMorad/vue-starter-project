import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';
import { generateLocaleTypes } from './scripts/generate-locale-types.ts';

// Matches files inside one of the named packages. Anchored to the package folder: a bare `/vue/`
// would also match `@unovis/vue/` and pull the whole chart library into the framework chunk.
const inPackages = (names: string): RegExp =>
  new RegExp(String.raw`[\\/]node_modules[\\/](?:${names})[\\/]`);

/**
 * Long-lived vendor chunks, so an app deploy keeps them cached. Rolldown puts the dependencies of
 * what a group captures into that group too, so the framework group has the highest priority:
 * it claims Vue before the form or UI groups can take it as one of their dependencies.
 */
const chunkGroups = [
  {
    name: (id: string) => {
      const locale = id.match(/[/\\]locales[/\\](en|ar)[/\\]/)?.[1];
      return locale ? `locale-${locale}` : null;
    },
    priority: 50,
  },
  {
    name: 'vendor-vue',
    test: inPackages(String.raw`vue|@vue[\\/][^\\/]+|pinia|pinia-plugin-persistedstate|vue-router`),
    priority: 40,
  },
  {
    name: 'vendor-reka',
    test: inPackages(String.raw`reka-ui|@internationalized[\\/]date`),
    priority: 30,
  },
  { name: 'vendor-tanstack', test: inPackages(String.raw`@tanstack[\\/][^\\/]+`), priority: 30 },
  {
    name: 'vendor-form',
    test: inPackages(String.raw`vee-validate|@vee-validate[\\/][^\\/]+|yup`),
    priority: 30,
  },
];

/**
 * Our own modules do nothing when imported except CSS, so a module none of whose exports is used
 * can be dropped. Without this, importing one thing from `@/components` (the `Toaster` in
 * `App.vue`) put every component, the chart library and libphonenumber in the entry chunk.
 */
const srcHasNoSideEffects = (id: string): boolean | undefined =>
  /[\\/]src[\\/]/.test(id) && !/\.css$|type=style/.test(id) ? false : undefined;

/** Keeps `MessageSchema` in sync as English locale files are added or removed. */
const localeTypesPlugin = (): Plugin => ({
  name: 'locale-types',
  buildStart() {
    generateLocaleTypes();
  },
  configureServer(server) {
    const sync = (file: string) => {
      if (/[/\\]locales[/\\]en[/\\][^/\\]+\.json$/.test(file)) generateLocaleTypes();
    };
    server.watcher.on('add', sync).on('unlink', sync);
  },
});

/** `pnpm analyze` sets ANALYZE: the build then writes and opens a treemap of the bundle (stats.html). */
const analyzePlugins = (): Plugin[] =>
  process.env.ANALYZE
    ? [
        visualizer({
          filename: 'stats.html',
          gzipSize: true,
          brotliSize: true,
          open: true,
        }) as Plugin,
      ]
    : [];

export default defineConfig(() => {
  // const env = loadEnv(mode, process.cwd(), '');

  return {
    // server: {
    //   watch: {
    //     usePolling: true,
    //   },
    //   host: !!env.APP_HOST || true,
    //   strictPort: true,
    //   port: Number(env.APP_PORT) || 3000,
    // },

    build: {
      outDir: 'dist',
      target: 'esnext',
      chunkSizeWarningLimit: 1000,
      rolldownOptions: {
        treeshake: { moduleSideEffects: srcHasNoSideEffects },
        checks: {
          invalidAnnotation: false,
          pluginTimings: false,
        },
        output: {
          assetFileNames: 'project_assets/[name]-[hash][extname]',
          chunkFileNames: 'project_assets/[name]-[hash].js',
          entryFileNames: 'project_assets/[name]-[hash].js',
          codeSplitting: { groups: chunkGroups },
        },
      },
    },

    plugins: [localeTypesPlugin(), vue(), tailwindcss(), ...analyzePlugins()],

    resolve: {
      alias: {
        '@/tests': fileURLToPath(new URL('./tests', import.meta.url)),
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  };
});

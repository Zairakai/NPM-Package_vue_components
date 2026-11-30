// What this package adds to the documentation site: the live examples. They are the real components, so the site needs the
// integration of Vue, the aliases that the sources of the library use, and the styles of mithril-scss for the demos.
import vue from '@astrojs/vue'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const src = resolve(here, '../src')
const categories = Object.keys(
  JSON.parse(readFileSync(resolve(here, 'data/categories.json'), 'utf8')),
)

export default {
  // The group of the components is written here, for the names of the categories (the folders of the pages are in lower case).
  sidebar: [
    {
      label: 'Components',
      items: categories.map((category) => ({
        label: category,
        collapsed: true,
        items: [
          {
            autogenerate: { directory: `components/${category.toLowerCase()}` },
          },
        ],
      })),
    },
  ],
  integrations: [vue({ appEntrypoint: '/src/vue-app.ts' })],
  customCss: ['./src/styles/demo.scss'],
  vite: {
    plugins: [
      {
        // The sources import './file.js' for a file.ts (the TypeScript way): Vite only follows that from a .ts file, so the
        // .vue files of the library need a hand.
        name: 'zairakai-js-to-ts',
        enforce: 'pre',
        async resolveId(id, importer, options) {
          if (!importer?.startsWith(src) || !id.endsWith('.js')) {
            return null
          }

          const resolved = await this.resolve(
            id.replace(/\.js$/, '.ts'),
            importer,
            { ...options, skipSelf: true },
          )

          return resolved ?? null
        },
      },
    ],
    resolve: {
      // One copy of Vue: the one of the library (in ../node_modules) and the one of the site (a peer of the integration) must
      // not both be loaded, or the components of the library render with another instance than the one of the page.
      dedupe: ['vue', 'vue-router'],
      alias: {
        '@examples': resolve(here, 'examples'),
        '@zairakai/vue-components': resolve(src, 'index.ts'),
        '@': src,
        '@form': resolve(src, 'Form'),
        '@layout': resolve(src, 'Layout'),
        '@content': resolve(src, 'Content'),
        '@medias': resolve(src, 'Medias'),
        '@data': resolve(src, 'Data'),
        '@display': resolve(src, 'Display'),
        '@feedback': resolve(src, 'Feedback'),
        '@navigation': resolve(src, 'Navigation'),
        '@overlay': resolve(src, 'Overlay'),
        '@utility': resolve(src, 'Utility'),
      },
    },
  },
}

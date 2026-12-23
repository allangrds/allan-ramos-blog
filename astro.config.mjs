// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import { temaCodigo, transformerTitulo } from './src/lib/codigo.ts';
import { mapaDoSite } from './src/lib/mapa-do-site.ts';

const site = 'https://www.allanramos.com.br';

// Fontes servidas do próprio domínio, só o subset latin, a partir dos pacotes @fontsource.
const local = fontProviders.local();
/** @param {string} pacote @param {string} arquivo */
const fontsource = (pacote, arquivo) => `./node_modules/${pacote}/files/${arquivo}.woff2`;

export default defineConfig({
  site,
  trailingSlash: 'never',
  compressHTML: true,
  build: { inlineStylesheets: 'always' },
  // Sitemap com a data real de cada post e o par pt-BR/en de cada página (ver src/lib/mapa-do-site.ts).
  integrations: [sitemap({ serialize: mapaDoSite(site) }), mdx()],
  vite: { plugins: [tailwindcss()] },
  // Dois idiomas: pt-BR na raiz (/, /blog) e inglês em /en (ver src/i18n/).
  i18n: {
    locales: ['pt-br', 'en'],
    defaultLocale: 'pt-br',
    routing: { prefixDefaultLocale: false },
  },
  // Endereços do blog antigo que viraram posts novos.
  redirects: {
    '/diario-full-stack-3': '/blog/banco-de-dados-e-acid',
  },
  // Blocos de código dos posts: tema com as cores do site e nome do arquivo na barra.
  markdown: {
    shikiConfig: { theme: temaCodigo, transformers: [transformerTitulo] },
  },
  fonts: [
    {
      provider: local,
      name: 'Bricolage Grotesque',
      cssVariable: '--fonte-letreiro',
      fallbacks: ['Arial Narrow', 'sans-serif'],
      // Instâncias estáticas da fonte variável, só com o que o site usa (ver src/assets/fontes/LEIAME.md).
      options: {
        variants: [
          {
            src: ['./src/assets/fontes/bricolage-800-condensada.woff2'],
            weight: 800,
            style: 'normal',
            stretch: 'condensed',
          },
          {
            src: ['./src/assets/fontes/bricolage-700.woff2'],
            weight: 700,
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: local,
      name: 'Newsreader',
      cssVariable: '--fonte-texto',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          {
            src: [fontsource('@fontsource/newsreader', 'newsreader-latin-400-normal')],
            weight: 400,
            style: 'normal',
          },
          {
            src: [fontsource('@fontsource/newsreader', 'newsreader-latin-400-italic')],
            weight: 400,
            style: 'italic',
          },
          // O negrito dos posts. Sem preload: só baixa na página que usa.
          {
            src: [fontsource('@fontsource/newsreader', 'newsreader-latin-600-normal')],
            weight: 600,
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: local,
      name: 'JetBrains Mono',
      cssVariable: '--fonte-mono',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          {
            src: [fontsource('@fontsource/jetbrains-mono', 'jetbrains-mono-latin-600-normal')],
            weight: 600,
            style: 'normal',
          },
        ],
      },
    },
  ],
});

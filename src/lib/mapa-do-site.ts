/**
 * O sitemap com datas reais e o par de idiomas de cada página. Roda no astro.config.mjs,
 * onde `getCollection` não existe, então lê o frontmatter dos posts direto do disco.
 *
 * - Post: `lastmod` é o `atualizado` (ou a `data`) do frontmatter.
 * - /blog e /en/blog: a data do post mais recente daquele idioma.
 * - Início: a data do build, porque muda com projetos e experiências.
 * - Toda página com tradução ganha `<xhtml:link hreflang>` para as duas versões.
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import type { SitemapItem } from '@astrojs/sitemap';

type Idioma = 'pt-br' | 'en';

const PASTA_POSTS = './src/content/posts';
const LANG: Record<Idioma, string> = { 'pt-br': 'pt-BR', en: 'en' };
const PREFIXO: Record<Idioma, string> = { 'pt-br': '', en: '/en' };

interface Versao {
  idioma: Idioma;
  /** A trilha, sem domínio: `/blog/banco-de-dados-e-acid`. */
  trilha: string;
  modificado: Date;
}

/** O valor de um campo simples do frontmatter (`data: 2022-09-06`), sem aspas. */
function campo(frontmatter: string, nome: string): string | undefined {
  const valor = new RegExp(`^${nome}:\\s*(.+?)\\s*$`, 'm').exec(frontmatter)?.[1];
  return valor?.replace(/^['"]|['"]$/g, '').replace(/\s+#.*$/, '');
}

/** As versões publicadas de um post (pt-BR e, se houver, inglês). */
function versoesDoPost(pasta: string): Versao[] {
  const versoes: Versao[] = [];
  for (const idioma of ['pt-br', 'en'] as const) {
    const arquivo = join(PASTA_POSTS, pasta, idioma === 'en' ? 'index.en.mdx' : 'index.mdx');
    if (!existsSync(arquivo)) continue;
    const frontmatter = /^---\n([\s\S]*?)\n---/.exec(readFileSync(arquivo, 'utf8'))?.[1] ?? '';
    if (campo(frontmatter, 'rascunho') === 'true') continue;
    const data = campo(frontmatter, 'atualizado') ?? campo(frontmatter, 'data');
    if (!data) continue;
    // A mesma regra de `slugDoPost` (src/lib/posts.ts): o `endereco` ou o nome da pasta.
    const slug = campo(frontmatter, 'endereco') ?? pasta;
    versoes.push({ idioma, trilha: `${PREFIXO[idioma]}/blog/${slug}`, modificado: new Date(data) });
  }
  return versoes;
}

/** Cada trilha do site com a data de modificação e as versões em cada idioma. */
function mapear(): Map<string, { modificado?: Date; versoes: Versao[] }> {
  const mapa = new Map<string, { modificado?: Date; versoes: Versao[] }>();
  const pastas = readdirSync(PASTA_POSTS, { withFileTypes: true }).filter((item) => item.isDirectory());
  const maisRecente: Partial<Record<Idioma, Date>> = {};

  for (const { name } of pastas) {
    const versoes = versoesDoPost(name);
    for (const versao of versoes) {
      mapa.set(versao.trilha, { modificado: versao.modificado, versoes });
      const atual = maisRecente[versao.idioma];
      if (!atual || versao.modificado > atual) maisRecente[versao.idioma] = versao.modificado;
    }
  }

  // Páginas fixas: o mesmo endereço com e sem /en.
  for (const base of ['/', '/blog']) {
    const versoes = (['pt-br', 'en'] as const).map((idioma) => ({
      idioma,
      trilha: idioma === 'pt-br' ? base : base === '/' ? '/en' : `/en${base}`,
      modificado: maisRecente[idioma] ?? new Date(),
    }));
    for (const versao of versoes) {
      mapa.set(versao.trilha, { modificado: base === '/' ? undefined : versao.modificado, versoes });
    }
  }
  return mapa;
}

/** O `serialize` do `@astrojs/sitemap`: completa cada URL com `lastmod` e `links`. */
export function mapaDoSite(site: string, build = new Date()) {
  const mapa = mapear();
  return (item: SitemapItem): SitemapItem => {
    const { pathname } = new URL(item.url);
    const trilha = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
    const pagina = mapa.get(trilha);
    if (!pagina) return { ...item, lastmod: build.toISOString() };

    const url = (caminho: string) => new URL(caminho, site).href;
    const portugues = pagina.versoes.find((versao) => versao.idioma === 'pt-br');
    const links =
      pagina.versoes.length > 1
        ? [
            ...pagina.versoes.map((versao) => ({ url: url(versao.trilha), lang: LANG[versao.idioma] })),
            ...(portugues ? [{ url: url(portugues.trilha), lang: 'x-default' }] : []),
          ]
        : undefined;

    return { ...item, lastmod: (pagina.modificado ?? build).toISOString(), links };
  };
}

import { getCollection, type CollectionEntry } from 'astro:content';
import { caminho, idiomas, infoIdioma, type Alternativas, type Idioma } from '../i18n/idiomas';
import { t } from '../i18n/textos';

export type Post = CollectionEntry<'posts'>;
export type Categoria = Post['data']['categorias'][number];

/** Datas e tags de um post, para o Open Graph e o JSON-LD (Seo.astro). */
export interface Artigo {
  publicado: Date;
  atualizado?: Date;
  /** Os rótulos das categorias, para o `articleSection` e o `article:section`. */
  secoes?: string[];
  tags?: string[];
}

/** O idioma do post, que vem do começo do id (`pt-br/slug` ou `en/slug`). */
export const idiomaDoPost = (post: Post): Idioma => (post.id.startsWith('en/') ? 'en' : 'pt-br');

/** O nome da pasta (ou do arquivo), igual nas duas versões: liga o post à tradução. */
export const chaveDoPost = (post: Post) => post.id.slice(post.id.indexOf('/') + 1);

/** O último pedaço do endereço: o `endereco` do frontmatter ou o nome da pasta. */
export const slugDoPost = (post: Post) => post.data.endereco ?? chaveDoPost(post);

/** Posts de um idioma, do mais novo ao mais antigo. Rascunhos só aparecem no `npm run dev`. */
export async function getPosts(idioma: Idioma): Promise<Post[]> {
  const posts = await getCollection(
    'posts',
    (post) => idiomaDoPost(post) === idioma && (import.meta.env.DEV || !post.data.rascunho),
  );
  return posts.sort((a, b) => b.data.data.getTime() - a.data.data.getTime());
}

export const urlDoPost = (post: Post) => caminho(idiomaDoPost(post), `/blog/${slugDoPost(post)}`);

/** O endereço do post em cada idioma em que ele existe, para o seletor e o `hreflang`. */
export async function alternativasDoPost(post: Post): Promise<Alternativas> {
  const chave = chaveDoPost(post);
  const alternativas: Alternativas = {};
  for (const idioma of idiomas) {
    const versao = (await getPosts(idioma)).find((outro) => chaveDoPost(outro) === chave);
    if (versao) alternativas[idioma] = urlDoPost(versao);
  }
  return alternativas;
}

// As datas do frontmatter chegam à meia-noite UTC; formatar em UTC evita voltar um dia.
const formatos = Object.fromEntries(
  idiomas.map((idioma) => {
    const { intl } = infoIdioma[idioma];
    return [
      idioma,
      {
        curta: new Intl.DateTimeFormat(intl, {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          timeZone: 'UTC',
        }),
        longa: new Intl.DateTimeFormat(intl, {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          timeZone: 'UTC',
        }),
      },
    ];
  }),
) as Record<Idioma, { curta: Intl.DateTimeFormat; longa: Intl.DateTimeFormat }>;

/** "06 set 2022" ou "06 Sep 2022": dia, mês curto e ano, sem pontos, nos dois idiomas. */
export function dataCurta(data: Date, idioma: Idioma): string {
  const partes = formatos[idioma].curta.formatToParts(data);
  const parte = (tipo: Intl.DateTimeFormatPartTypes) => partes.find((p) => p.type === tipo)?.value ?? '';
  return `${parte('day')} ${parte('month').replace(/\./g, '')} ${parte('year')}`;
}

/** "6 de setembro de 2022" ou "September 6, 2022". */
export const dataLonga = (data: Date, idioma: Idioma) => formatos[idioma].longa.format(data);

/** "2022-09-06", para o atributo `datetime`. */
export const dataIso = (data: Date) => data.toISOString().slice(0, 10);

/** Minutos de leitura a 200 palavras por minuto, sem contar imports e tags do MDX. */
export function tempoDeLeitura(corpo = ''): number {
  const texto = corpo
    .replace(/^import .*$/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`|[\]()-]/g, ' ');
  const palavras = texto.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(palavras / 200));
}

export interface GrupoDoAno {
  ano: number;
  posts: Post[];
}

/** Agrupa posts já ordenados pelo ano de publicação, mantendo a ordem. */
export function agruparPorAno(posts: Post[]): GrupoDoAno[] {
  const grupos: GrupoDoAno[] = [];
  for (const post of posts) {
    const ano = post.data.data.getUTCFullYear();
    const grupo = grupos.at(-1);
    if (grupo?.ano === ano) grupo.posts.push(post);
    else grupos.push({ ano, posts: [post] });
  }
  return grupos;
}

/** O período coberto pelos posts: "2022" ou "2018 → 2024". */
export function periodo(posts: Post[]): string {
  const anos = posts.map((post) => post.data.data.getUTCFullYear());
  if (anos.length === 0) return '';
  const [inicio, fim] = [Math.min(...anos), Math.max(...anos)];
  return inicio === fim ? String(inicio) : `${inicio} → ${fim}`;
}

/** O post publicado antes deste (mais antigo) e o publicado depois (mais novo). */
export function vizinhos(posts: Post[], id: string): { anterior?: Post; proximo?: Post } {
  const indice = posts.findIndex((post) => post.id === id);
  return { anterior: posts[indice + 1], proximo: indice > 0 ? posts[indice - 1] : undefined };
}

/* ==========================================================================
   Categorias e tags: o filtro de /blog
   ========================================================================== */

/** "Banco de dados" → "banco-de-dados": o valor de um termo na URL do filtro. */
export function slugDoTermo(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Os nomes dos parâmetros do filtro na URL, no idioma da página. */
export const parametrosDoFiltro = (idioma: Idioma) =>
  ({ categoria: idioma === 'en' ? 'category' : 'categoria', tag: 'tag' }) as const;

/** O `/blog` já filtrado por uma categoria ou uma tag: `/blog?categoria=arquitetura`. */
export function urlDoFiltro(idioma: Idioma, filtro: { categoria?: Categoria; tag?: string }): string {
  const nomes = parametrosDoFiltro(idioma);
  const busca = new URLSearchParams();
  if (filtro.categoria) busca.append(nomes.categoria, valorDaCategoria(filtro.categoria, idioma));
  if (filtro.tag) busca.append(nomes.tag, slugDoTermo(filtro.tag));
  const query = busca.toString();
  return `${caminho(idioma, '/blog')}${query ? `?${query}` : ''}`;
}

/** O rótulo de uma categoria no idioma pedido. */
export const rotuloDaCategoria = (categoria: Categoria, idioma: Idioma) => t(idioma).categorias[categoria];

/** O valor da categoria na URL, no idioma da página: `arquitetura` ou `architecture`. */
export const valorDaCategoria = (categoria: Categoria, idioma: Idioma) =>
  slugDoTermo(rotuloDaCategoria(categoria, idioma));

export interface Termo {
  /** O valor na URL: o slug do rótulo, no idioma da página. */
  valor: string;
  rotulo: string;
  /** Quantos posts têm o termo. */
  total: number;
}

const porTotal = (idioma: Idioma) => (a: Termo, b: Termo) =>
  b.total - a.total || a.rotulo.localeCompare(b.rotulo, infoIdioma[idioma].intl);

/** As categorias e as tags dos posts, com a contagem, da mais usada para a menos usada. */
export function termosDosPosts(posts: Post[], idioma: Idioma): { categorias: Termo[]; tags: Termo[] } {
  const categorias = new Map<string, Termo>();
  const tags = new Map<string, Termo>();
  const contar = (mapa: Map<string, Termo>, valor: string, rotulo: string) => {
    const termo = mapa.get(valor) ?? { valor, rotulo, total: 0 };
    termo.total += 1;
    mapa.set(valor, termo);
  };
  for (const post of posts) {
    for (const categoria of post.data.categorias) {
      contar(categorias, valorDaCategoria(categoria, idioma), rotuloDaCategoria(categoria, idioma));
    }
    for (const tag of post.data.tags) contar(tags, slugDoTermo(tag), tag);
  }
  return {
    categorias: [...categorias.values()].sort(porTotal(idioma)),
    tags: [...tags.values()].sort(porTotal(idioma)),
  };
}

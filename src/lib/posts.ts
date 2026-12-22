import { getCollection, type CollectionEntry } from 'astro:content';
import { caminho, idiomas, infoIdioma, type Alternativas, type Idioma } from '../i18n/idiomas';

export type Post = CollectionEntry<'posts'>;

/** Datas e tags de um post, para o Open Graph e o JSON-LD (Seo.astro). */
export interface Artigo {
  publicado: Date;
  atualizado?: Date;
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

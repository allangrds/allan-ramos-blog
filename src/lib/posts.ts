import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

/** Datas e tags de um post, para o Open Graph e o JSON-LD (Seo.astro). */
export interface Artigo {
  publicado: Date;
  atualizado?: Date;
  tags?: string[];
}

/** Posts do mais novo ao mais antigo. Rascunhos só aparecem no `npm run dev`. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.rascunho);
  return posts.sort((a, b) => b.data.data.getTime() - a.data.data.getTime());
}

export const urlDoPost = (post: Post) => `/blog/${post.id}`;

// As datas do frontmatter chegam à meia-noite UTC; formatar em UTC evita voltar um dia.
const curta = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const longa = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "06 set 2022". */
export const dataCurta = (data: Date) => curta.format(data).replace(/\./g, '').replace(/ de /g, ' ');

/** "6 de setembro de 2022". */
export const dataLonga = (data: Date) => longa.format(data);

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

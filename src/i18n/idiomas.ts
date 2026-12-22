/**
 * Os idiomas do site. O pt-BR fica na raiz (/, /blog) e o inglês em /en (/en, /en/blog).
 * A lista precisa bater com o `i18n.locales` do astro.config.mjs.
 */
export const idiomas = ['pt-br', 'en'] as const;
export type Idioma = (typeof idiomas)[number];

export const idiomaPadrao: Idioma = 'pt-br';

export interface InfoIdioma {
  /** Código BCP 47, para `lang` e `hreflang`. */
  lang: string;
  /** Para o `og:locale`. */
  og: string;
  /** Para o `Intl` (datas). */
  intl: string;
  /** Para o Disqus. */
  disqus: string;
  /** Sigla do seletor de idioma. */
  sigla: string;
  /** Nome do idioma, escrito nele mesmo. */
  nome: string;
}

export const infoIdioma: Record<Idioma, InfoIdioma> = {
  'pt-br': { lang: 'pt-BR', og: 'pt_BR', intl: 'pt-BR', disqus: 'pt_BR', sigla: 'PT', nome: 'Português' },
  en: { lang: 'en', og: 'en_US', intl: 'en-US', disqus: 'en', sigla: 'EN', nome: 'English' },
};

/** O idioma da página, a partir do `Astro.currentLocale`. */
export function idiomaAtual(astro: { currentLocale?: string | undefined }): Idioma {
  return astro.currentLocale === 'en' ? 'en' : 'pt-br';
}

export const outroIdioma = (idioma: Idioma): Idioma => (idioma === 'en' ? 'pt-br' : 'en');

/**
 * A rota no idioma pedido: `caminho('en', '/blog')` → `/en/blog`, `caminho('en', '/#sobre')` → `/en#sobre`.
 * No pt-BR, a rota volta como veio.
 */
export function caminho(idioma: Idioma, rota: string): string {
  if (idioma === idiomaPadrao) return rota;
  const [trilha = '/', ancora] = rota.split('#');
  const prefixada = trilha === '/' || trilha === '' ? `/${idioma}` : `/${idioma}${trilha}`;
  return ancora === undefined ? prefixada : `${prefixada}#${ancora}`;
}

/** Tira o prefixo do idioma: `/en/blog` → `/blog`, `/en` → `/`. */
export function semIdioma(trilha: string): string {
  for (const idioma of idiomas) {
    if (idioma === idiomaPadrao) continue;
    if (trilha === `/${idioma}` || trilha === `/${idioma}/`) return '/';
    if (trilha.startsWith(`/${idioma}/`)) return trilha.slice(idioma.length + 1);
  }
  return trilha;
}

/** Endereços da mesma página em cada idioma. Nas páginas fixas, é só trocar o prefixo. */
export type Alternativas = Partial<Record<Idioma, string>>;

export function alternativasDe(trilha: string): Alternativas {
  const base = semIdioma(trilha);
  return Object.fromEntries(idiomas.map((idioma) => [idioma, caminho(idioma, base)]));
}

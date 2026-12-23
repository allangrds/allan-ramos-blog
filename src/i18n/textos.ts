/**
 * Os textos fixos da interface, nos dois idiomas. O pt-BR define o formato (`Textos`) e o
 * inglês precisa ter as mesmas chaves, então o `astro check` acusa a tradução que faltar.
 * O conteúdo (posts, projetos, bio, experiências) fica em src/content/, não aqui.
 */
import type { Idioma } from './idiomas';

const EXTENSO_PT = [
  'zero',
  'um',
  'dois',
  'três',
  'quatro',
  'cinco',
  'seis',
  'sete',
  'oito',
  'nove',
  'dez',
  'onze',
  'doze',
];
const EXTENSO_EN = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
];

const plural = (numero: number, singular: string, plurais: string) => (numero === 1 ? singular : plurais);

/** A abertura de Trabalhos em três partes: a frase, o trecho grifado e o resto. */
export interface IntroTrabalhos {
  abertura: string;
  destaque: string;
  resto: string;
}

export interface Contagem {
  cliente: number;
  projeto: number;
  caderno: number;
}

const pt = {
  /** Número por extenso até doze; acima disso, em algarismos. */
  porExtenso: (numero: number) => EXTENSO_PT[numero] ?? String(numero),
  geral: {
    pularParaConteudo: 'Pular para o conteúdo',
    menuPrincipal: 'Principal',
    abreEmNovaAba: '(abre em nova aba)',
  },
  menu: { trabalhos: 'Trabalhos', blog: 'Blog', sobre: 'Sobre', contato: 'Contato', linkedin: 'LinkedIn' },
  pinturas: {
    ceu: 'Gravura de colinas do interior com estrada de terra vermelha, eucaliptos e nuvens grandes',
    ceuCompartilhar: 'Gravura de colinas do interior com estrada de terra vermelha e nuvens grandes',
    campo: 'Pintura de um pasto seco com cerca de arame farpado, postes e uma capela branca no alto do morro',
  },
  inicio: {
    titulo: (cargo?: string) => `Allan Ramos · ${cargo ?? 'Engenheiro de software'} full stack`,
    descricao: (anos: number, empresa?: string) =>
      `Full stack Engineer há mais de ${anos} anos${
        empresa ? `, hoje no ${empresa}` : ''
      }. Páginas de venda, aplicativos, apps e projetos pessoais feitos de ponta a ponta.`,
  },
  hero: {
    selo: 'Portfolio · Temporada 2026',
    legenda: (anos: number) =>
      `Full stack engineer há mais de ${anos} anos. Do banco de dados ao último pixel, com o cuidado de quem cresceu vendo desenho animado.`,
    verTrabalhos: 'Ver os trabalhos',
    conversar: 'ou me chama pra conversar',
  },
  trabalhos: {
    aSeguir: 'A seguir',
    titulo: 'Trabalhos',
    episodios: (n: number) => plural(n, 'episódio', 'episódios'),
    clientes: (n: number) => `${n} ${plural(n, 'cliente', 'clientes')}`,
    projetos: (n: number) => `${n} ${plural(n, 'projeto', 'projetos')}`,
    cadernos: (n: number) => `${n} ${plural(n, 'caderno', 'cadernos')}`,
    temporada: (inicio: number) => `Temporada 1 · ${inicio} → hoje`,
    intro: (total: number, c: Contagem): IntroTrabalhos => {
      const ext = pt.porExtenso;
      const totalExtenso = `${ext(total)} ${plural(total, 'episódio', 'episódios')}`;
      return {
        abertura: totalExtenso.charAt(0).toUpperCase() + totalExtenso.slice(1),
        destaque: `${ext(c.cliente)} para ${plural(c.cliente, 'cliente', 'clientes')}`,
        resto: `, ${ext(c.projeto)} ${plural(c.projeto, 'projeto', 'projetos')} que eu tirei do papel sozinho e ${ext(
          c.caderno,
        )} ${plural(c.caderno, 'caderno', 'cadernos')} onde escrevo sobre o que aprendo.`,
      };
    },
    deslize: 'Deslize →',
    escolhaEpisodio: 'Escolha um episódio',
    categoria: { cliente: 'Cliente', projeto: 'Projeto pessoal', caderno: 'Caderno' },
    noAr: 'No ar',
    verNoAr: 'Ver no ar',
  },
  respiro: 'Interface boa é igual cenário bem pintado: ninguém repara, mas todo mundo sente.',
  ultimosPosts: {
    selo: 'Extra · Direto do caderno',
    titulo: ['Últimos', 'posts'] as [string, string],
    todas: 'Todas as postagens',
  },
  cartao: { novo: 'Novo', lerPost: 'Ler o post' },
  sobre: {
    bastidores: 'Bastidores',
    titulo: 'Sobre',
    linkedin: 'Perfil completo no LinkedIn',
    elenco: ['Elenco', 'completo'] as [string, string],
    ficha: ['Ficha', 'técnica'] as [string, string],
    hoje: 'hoje',
  },
  ticker: ['Fale comigo', 'Vamos conversar'],
  contato: {
    final: 'Final de temporada',
    titulo: ['Vamos', 'conversar?'] as [string, string],
    email: 'E-mail',
  },
  rodape: 'Fim da temporada · Até o próximo episódio',
  blog: {
    titulo: 'Postagens · Allan Ramos',
    descricao:
      'O caderno de tecnologia do Allan Ramos: front-end, back-end, banco de dados e ferramentas, escritos enquanto aprendo.',
    selo: 'Caderno · Aprendendo e compartilhando',
    h1: 'Postagens',
    subtitulo:
      'Front-end, back-end, banco de dados e ferramentas: o que eu estudo, escrito enquanto aprendo.',
    posts: (n: number) => plural(n, 'post', 'posts'),
    maisRecente: 'Mais recente',
    rotuloMaisRecente: 'Post mais recente',
    vazio: 'O primeiro post está sendo escrito.',
    rotuloVazio: 'Nenhum post',
    arquivo: 'Arquivo',
    ordem: 'Do mais novo ao mais antigo',
    filtro: {
      titulo: 'Filtrar posts',
      categorias: 'Categorias',
      tags: 'Tags',
      aplicar: 'Filtrar',
      limpar: 'Limpar filtros',
      resultado: (n: number, total: number) => `${n} de ${total} ${plural(total, 'post', 'posts')}`,
      resultados: 'Resultados',
      vazio: 'Nenhum post com esses filtros.',
    },
  },
  /** Os rótulos das categorias de post (as chaves ficam em src/content.config.ts). */
  categorias: { desenvolvimento: 'Desenvolvimento', arquitetura: 'Arquitetura', carreira: 'Carreira' },
  post: {
    todas: 'Todas as postagens',
    minutos: (n: number) => `${n} min de leitura`,
    atualizado: 'Atualizado em',
    cargo: 'Engenheiro de software',
    anterior: 'Post anterior',
    proximo: 'Próximo post',
    sumario: 'Neste post',
    categorias: 'Categorias',
    tags: 'Tags',
    assuntos: 'Assuntos do post',
    verTodos: (termo: string) => `Ver todos os posts sobre ${termo}`,
    referencias: 'Referências',
    questao: {
      acerto: 'Você acertou.',
      erro: (letra: string) => `Você errou. A resposta correta é ${letra}.`,
      verResposta: 'Ver resposta e explicação',
    },
    comentarios: 'Comentários',
    compartilhar: 'Compartilhar',
    copiarLink: 'Copiar link',
    copiar: 'Copiar',
    copiado: 'Copiado!',
    copiadoAviso: 'Copiado para a área de transferência',
    naoCopiou: 'Não deu para copiar',
    texto: 'Texto',
    disqusCarrega: 'Os comentários carregam quando você chega aqui.',
    disqusSemJs:
      'Os comentários usam o Disqus, que precisa de JavaScript. Ative o JavaScript para ler e comentar.',
    disqusErro: 'Não deu para carregar os comentários agora.',
    figura: 'Figura',
    diagrama: 'Diagrama',
    tabela: 'Tabela',
    video: 'Vídeo',
    assistir: (titulo: string) => `Assistir ao vídeo “${titulo}”`,
  },
  seo: {
    conhecimentos: [
      'TypeScript',
      'React',
      'React Native',
      'Go',
      'Node.js',
      'GraphQL',
      'Acessibilidade',
      'Performance web',
    ],
  },
};

export type Textos = typeof pt;

const en: Textos = {
  porExtenso: (numero: number) => EXTENSO_EN[numero] ?? String(numero),
  geral: {
    pularParaConteudo: 'Skip to content',
    menuPrincipal: 'Main',
    abreEmNovaAba: '(opens in a new tab)',
  },
  menu: { trabalhos: 'Work', blog: 'Blog', sobre: 'About', contato: 'Contact', linkedin: 'LinkedIn' },
  pinturas: {
    ceu: 'Engraving of countryside hills with a red dirt road, eucalyptus trees and big clouds',
    ceuCompartilhar: 'Engraving of countryside hills with a red dirt road and big clouds',
    campo: 'Painting of a dry pasture with a barbed wire fence, poles and a white chapel on top of the hill',
  },
  inicio: {
    titulo: (cargo?: string) => `Allan Ramos · ${cargo ?? 'Full stack software engineer'}`,
    descricao: (anos: number, empresa?: string) =>
      `Full stack engineer for more than ${anos} years${
        empresa ? `, now at ${empresa}` : ''
      }. Sales pages, web apps, mobile apps and side projects built end to end.`,
  },
  hero: {
    selo: 'Portfolio · Season 2026',
    legenda: (anos: number) =>
      `Full stack engineer for more than ${anos} years. From the database to the last pixel, with the care of someone who grew up watching cartoons.`,
    verTrabalhos: 'See the work',
    conversar: "or let's talk",
  },
  trabalhos: {
    aSeguir: 'Up next',
    titulo: 'Work',
    episodios: (n: number) => plural(n, 'episode', 'episodes'),
    clientes: (n: number) => `${n} ${plural(n, 'client', 'clients')}`,
    projetos: (n: number) => `${n} ${plural(n, 'project', 'projects')}`,
    cadernos: (n: number) => `${n} ${plural(n, 'notebook', 'notebooks')}`,
    temporada: (inicio: number) => `Season 1 · ${inicio} → now`,
    intro: (total: number, c: Contagem): IntroTrabalhos => {
      const ext = en.porExtenso;
      const totalExtenso = `${ext(total)} ${plural(total, 'episode', 'episodes')}`;
      return {
        abertura: totalExtenso.charAt(0).toUpperCase() + totalExtenso.slice(1),
        destaque: `${ext(c.cliente)} for ${plural(c.cliente, 'a client', 'clients')}`,
        resto: `, ${ext(c.projeto)} ${plural(c.projeto, 'project', 'projects')} I got off the ground on my own and ${ext(
          c.caderno,
        )} ${plural(c.caderno, 'notebook', 'notebooks')} where I write about what I learn.`,
      };
    },
    deslize: 'Swipe →',
    escolhaEpisodio: 'Pick an episode',
    categoria: { cliente: 'Client', projeto: 'Side project', caderno: 'Notebook' },
    noAr: 'Live',
    verNoAr: 'See it live',
  },
  respiro: 'A good interface is like a well-painted set: nobody notices it, but everybody feels it.',
  ultimosPosts: {
    selo: 'Extra · Straight from the notebook',
    titulo: ['Latest', 'posts'],
    todas: 'All posts',
  },
  cartao: { novo: 'New', lerPost: 'Read the post' },
  sobre: {
    bastidores: 'Behind the scenes',
    titulo: 'About',
    linkedin: 'Full profile on LinkedIn',
    elenco: ['Full', 'cast'],
    ficha: ['Tech', 'credits'],
    hoje: 'now',
  },
  ticker: ['Talk to me', "Let's talk"],
  contato: {
    final: 'Season finale',
    titulo: ["Let's", 'talk?'],
    email: 'Email',
  },
  rodape: 'End of season · See you next episode',
  blog: {
    titulo: 'Posts · Allan Ramos',
    descricao:
      "Allan Ramos's tech notebook: front end, back end, databases and tools, written while I learn.",
    selo: 'Notebook · Learning in public',
    h1: 'Posts',
    subtitulo: 'Front end, back end, databases and tools: what I study, written while I learn.',
    posts: (n: number) => plural(n, 'post', 'posts'),
    maisRecente: 'Latest',
    rotuloMaisRecente: 'Latest post',
    vazio: 'The first post is being written.',
    rotuloVazio: 'No posts',
    arquivo: 'Archive',
    ordem: 'Newest to oldest',
    filtro: {
      titulo: 'Filter posts',
      categorias: 'Categories',
      tags: 'Tags',
      aplicar: 'Filter',
      limpar: 'Clear filters',
      resultado: (n: number, total: number) => `${n} of ${total} ${plural(total, 'post', 'posts')}`,
      resultados: 'Results',
      vazio: 'No posts match these filters.',
    },
  },
  categorias: { desenvolvimento: 'Development', arquitetura: 'Architecture', carreira: 'Career' },
  post: {
    todas: 'All posts',
    minutos: (n: number) => `${n} min read`,
    atualizado: 'Updated on',
    cargo: 'Software engineer',
    anterior: 'Previous post',
    proximo: 'Next post',
    sumario: 'In this post',
    categorias: 'Categories',
    tags: 'Tags',
    assuntos: 'Post topics',
    verTodos: (termo: string) => `See all posts about ${termo}`,
    referencias: 'References',
    questao: {
      acerto: 'Correct.',
      erro: (letra: string) => `Incorrect. The correct answer is ${letra}.`,
      verResposta: 'View answer and explanation',
    },
    comentarios: 'Comments',
    compartilhar: 'Share',
    copiarLink: 'Copy link',
    copiar: 'Copy',
    copiado: 'Copied!',
    copiadoAviso: 'Copied to the clipboard',
    naoCopiou: "Couldn't copy",
    texto: 'Text',
    disqusCarrega: 'Comments load when you get here.',
    disqusSemJs: 'Comments use Disqus, which needs JavaScript. Turn on JavaScript to read and comment.',
    disqusErro: "Couldn't load the comments right now.",
    figura: 'Figure',
    diagrama: 'Diagram',
    tabela: 'Table',
    video: 'Video',
    assistir: (titulo: string) => `Watch the video “${titulo}”`,
  },
  seo: {
    conhecimentos: [
      'TypeScript',
      'React',
      'React Native',
      'Go',
      'Node.js',
      'GraphQL',
      'Accessibility',
      'Web performance',
    ],
  },
};

const textos: Record<Idioma, Textos> = { 'pt-br': pt, en };

/** Os textos da interface no idioma pedido. */
export const t = (idioma: Idioma): Textos => textos[idioma];

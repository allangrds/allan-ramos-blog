/**
 * As seis cartelas de título dos episódios, em classes do Tailwind.
 * O número vem do campo `cartela` do projeto (ou alterna pela ordem, em conteudo.ts).
 */
export interface Cartela {
  /** Cor de fundo da cartela. */
  fundo: string;
  /** A textura por cima do fundo (listras, raios, bolinhas). */
  textura: string;
  /** A forma geométrica (círculo, faixa, quadrado). */
  forma: string;
  /** Posição, tamanho, cor e sombra do letreiro. */
  letreiro: string;
}

const letreiro = {
  posicao: 'bottom-[7%]',
  tamanho: 'text-[clamp(2.25rem,11vw,3rem)] md:text-[clamp(2.875rem,5.8vw,5.5rem)]',
  cor: 'text-papel',
  sombra: '[text-shadow:4px_4px_0_var(--color-tinta)] md:[text-shadow:6px_6px_0_var(--color-tinta)]',
};

const junta = (partes: Partial<typeof letreiro>) => Object.values({ ...letreiro, ...partes }).join(' ');

export const cartelas: Record<number, Cartela> = {
  1: {
    fundo: 'bg-verde-agua',
    textura:
      'inset-0 bg-[repeating-conic-gradient(from_-3deg_at_20%_85%,rgb(244_239_230/0.2)_0_6deg,transparent_6deg_12deg)]',
    forma: 'bottom-[-30%] left-[-8%] aspect-square w-[46%] rounded-full border-3 border-tinta bg-mostarda',
    letreiro: junta({}),
  },
  2: {
    fundo: 'bg-tinta',
    textura:
      'inset-x-0 bottom-0 h-[12%] border-t-3 border-papel bg-[repeating-conic-gradient(var(--color-papel)_0_25%,var(--color-tinta)_0_50%)] bg-size-[24px_24px]',
    forma: 'top-[-24%] left-[6%] aspect-square w-1/2 rounded-full bg-laranja',
    letreiro: junta({
      posicao: 'bottom-[16%]',
      sombra: '[text-shadow:4px_4px_0_var(--color-laranja)] md:[text-shadow:6px_6px_0_var(--color-laranja)]',
    }),
  },
  3: {
    fundo: 'bg-laranja',
    textura:
      'inset-0 bg-[repeating-linear-gradient(-45deg,var(--color-tinta)_0_16px,transparent_16px_46px)] [clip-path:polygon(0_0,42%_0,22%_100%,0_100%)]',
    forma: 'right-[-6%] bottom-[-8%] h-[46%] w-[40%] -rotate-8 border-3 border-tinta bg-papel',
    letreiro: junta({}),
  },
  4: {
    fundo: 'bg-azul',
    textura:
      'inset-0 bg-[repeating-conic-gradient(from_90deg_at_38%_0%,rgb(17_17_17/0.16)_0_4deg,transparent_4deg_11deg)]',
    forma: 'inset-x-0 bottom-0 h-[30%] border-t-3 border-tinta bg-salmao',
    letreiro: junta({}),
  },
  5: {
    fundo: 'bg-papel',
    textura:
      'inset-0 bg-[repeating-radial-gradient(circle_at_26%_30%,var(--color-tinta)_0_2px,transparent_2px_26px)]',
    forma: 'bottom-[-36%] left-[-10%] aspect-square w-[58%] rounded-full border-3 border-tinta bg-laranja',
    letreiro: junta({ cor: 'text-laranja' }),
  },
  6: {
    fundo: 'bg-mostarda',
    textura:
      'bottom-[-10%] left-[4%] h-[58%] w-[34%] -rotate-6 border-3 border-tinta bg-[repeating-conic-gradient(var(--color-tinta)_0_25%,var(--color-papel)_0_50%)] bg-size-[32px_32px]',
    forma: 'top-[-14%] right-[-4%] h-[34%] w-[34%] rotate-12 bg-tinta',
    letreiro: junta({
      tamanho: 'text-[clamp(1.875rem,8.5vw,2.5rem)] md:text-[clamp(2.5rem,4.6vw,4.375rem)]',
    }),
  },
};

/**
 * As capas dos cartões de post (home e /blog). Alternam pela posição do post na lista:
 * laranja com listras, verde-água com raios e azul com bolinhas.
 */
export interface CapaDePost {
  fundo: string;
  textura: string;
}

export const capasDePost: CapaDePost[] = [
  {
    fundo: 'bg-laranja',
    textura:
      'bg-[repeating-linear-gradient(-45deg,var(--color-tinta)_0_12px,transparent_12px_36px)] [clip-path:polygon(64%_0,100%_0,100%_100%,84%_100%)]',
  },
  {
    fundo: 'bg-verde-agua',
    textura:
      'bg-[repeating-conic-gradient(from_-3deg_at_85%_12%,rgb(244_239_230/0.22)_0_6deg,transparent_6deg_12deg)]',
  },
  {
    fundo: 'bg-azul',
    textura:
      'bg-[repeating-radial-gradient(circle_at_82%_18%,rgb(17_17_17/0.45)_0_2px,transparent_2px_22px)]',
  },
];

export const capaDoPost = (indice: number): CapaDePost => capasDePost[indice % capasDePost.length]!;

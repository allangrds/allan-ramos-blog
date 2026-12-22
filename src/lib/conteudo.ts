import { getCollection, type CollectionEntry } from 'astro:content';
import { perfil } from '../data/perfil';

type Categoria = CollectionEntry<'projetos'>['data']['categoria'];

export interface Projeto {
  entrada: CollectionEntry<'projetos'>;
  /** "01", "02"... pela ordem. */
  numero: string;
  /** Estilo de cartela de 1 a 6. */
  cartela: number;
  letreiro: string[];
  /** A cor da mancha do hover: escura nas cartelas que já são laranja ou claras. */
  mancha: 'laranja' | 'tinta';
}

export const rotuloCategoria: Record<Categoria, string> = {
  cliente: 'Cliente',
  projeto: 'Projeto pessoal',
  caderno: 'Caderno',
};

const CARTELAS_COM_MANCHA_ESCURA = new Set([3, 5]);

export async function getProjetos(): Promise<Projeto[]> {
  const entradas = await getCollection('projetos');
  return entradas
    .sort((a, b) => a.data.ordem - b.data.ordem)
    .map((entrada, indice) => {
      const cartela = entrada.data.cartela ?? (indice % 6) + 1;
      return {
        entrada,
        numero: String(indice + 1).padStart(2, '0'),
        cartela,
        letreiro: entrada.data.letreiro ?? entrada.data.titulo.split(' '),
        mancha: CARTELAS_COM_MANCHA_ESCURA.has(cartela) ? 'tinta' : 'laranja',
      };
    });
}

export interface Experiencia {
  id: string;
  empresa: string;
  cargo: string;
  detalhe?: string;
  /** "2017 → 2021", "2022" ou "2024 → hoje". */
  periodo: string;
  atual: boolean;
}

export async function getExperiencias(): Promise<Experiencia[]> {
  const entradas = await getCollection('experiencias');
  return entradas
    .sort((a, b) => b.data.inicio.localeCompare(a.data.inicio))
    .map(({ id, data }) => {
      const anoInicio = data.inicio.slice(0, 4);
      const anoFim = data.fim?.slice(0, 4);
      const periodo = !anoFim
        ? `${anoInicio} → hoje`
        : anoFim === anoInicio
          ? anoInicio
          : `${anoInicio} → ${anoFim}`;
      return {
        id,
        empresa: data.empresa,
        cargo: data.cargo,
        detalhe: data.detalhe,
        periodo,
        atual: !data.fim,
      };
    });
}

/** A experiência sem data de fim mais recente. */
export async function getExperienciaAtual(): Promise<Experiencia | undefined> {
  return (await getExperiencias()).find((experiencia) => experiencia.atual);
}

/** Quadros em ordem cronológica; anos que não são número (como "Hoje") vão para o fim. */
export async function getStoryboard() {
  const ano = (valor: string) => (/^\d{4}$/.test(valor) ? Number(valor) : Infinity);
  return (await getCollection('storyboard')).sort((a, b) => ano(a.data.ano) - ano(b.data.ano));
}

/** Anos de carreira arredondados para baixo em múltiplos de 5, para o "há mais de N anos". */
export function anosDeCarreira(hoje = new Date()): number {
  return Math.floor((hoje.getFullYear() - perfil.inicioCarreira) / 5) * 5;
}

const EXTENSO = [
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

/** Número por extenso até doze; acima disso, em algarismos. */
export function porExtenso(numero: number): string {
  return EXTENSO[numero] ?? String(numero);
}

export function plural(numero: number, singular: string, plural: string): string {
  return numero === 1 ? singular : plural;
}

export function contarPorCategoria(projetos: Projeto[]): Record<Categoria, number> {
  const contagem: Record<Categoria, number> = { cliente: 0, projeto: 0, caderno: 0 };
  for (const { entrada } of projetos) contagem[entrada.data.categoria] += 1;
  return contagem;
}

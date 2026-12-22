import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { perfil } from '../data/perfil';
import type { Idioma } from '../i18n/idiomas';
import { t, type Contagem } from '../i18n/textos';

type Categoria = CollectionEntry<'projetos'>['data']['categoria'];

export interface Projeto {
  /** O nome do arquivo, igual nos dois idiomas. */
  id: string;
  /** Os dados do projeto, já com os campos traduzidos. */
  dados: CollectionEntry<'projetos'>['data'];
  /** O arquivo cujo texto vira a descrição: a tradução, se existir, ou o original. */
  descricao: CollectionEntry<'projetos'> | CollectionEntry<'projetosEn'>;
  /** "01", "02"... pela ordem. */
  numero: string;
  /** Estilo de cartela de 1 a 6. */
  cartela: number;
  letreiro: string[];
  /** A cor da mancha do hover: escura nas cartelas que já são laranja ou claras. */
  mancha: 'laranja' | 'tinta';
}

const CARTELAS_COM_MANCHA_ESCURA = new Set([3, 5]);

/** Junta o projeto em pt-BR com a tradução de src/content/projetos/en/, quando existe. */
async function traduzirProjeto(entrada: CollectionEntry<'projetos'>, idioma: Idioma) {
  const traducao = idioma === 'en' ? await getEntry('projetosEn', entrada.id) : undefined;
  if (!traducao) return { dados: entrada.data, descricao: entrada };
  const { titulo, letreiro, formato, landings, telaAlt, telasAtrasAlt } = traducao.data;
  const original = entrada.data;
  const dados: CollectionEntry<'projetos'>['data'] = {
    ...original,
    titulo: titulo ?? original.titulo,
    letreiro: letreiro ?? original.letreiro,
    formato: formato ?? original.formato,
    landings: landings ?? original.landings,
    tela: { ...original.tela, alt: telaAlt ?? original.tela.alt },
    telasAtras: original.telasAtras?.map((tela, indice) => ({
      ...tela,
      alt: telasAtrasAlt?.[indice] ?? tela.alt,
    })),
  };
  return { dados, descricao: traducao.body?.trim() ? traducao : entrada };
}

export async function getProjetos(idioma: Idioma): Promise<Projeto[]> {
  const entradas = (await getCollection('projetos')).sort((a, b) => a.data.ordem - b.data.ordem);
  return Promise.all(
    entradas.map(async (entrada, indice) => {
      const { dados, descricao } = await traduzirProjeto(entrada, idioma);
      const cartela = dados.cartela ?? (indice % 6) + 1;
      return {
        id: entrada.id,
        dados,
        descricao,
        numero: String(indice + 1).padStart(2, '0'),
        cartela,
        letreiro: dados.letreiro ?? dados.titulo.split(' '),
        mancha: CARTELAS_COM_MANCHA_ESCURA.has(cartela) ? 'tinta' : 'laranja',
      } satisfies Projeto;
    }),
  );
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

export async function getExperiencias(idioma: Idioma): Promise<Experiencia[]> {
  const entradas = await getCollection('experiencias');
  const hoje = t(idioma).sobre.hoje;
  return entradas
    .sort((a, b) => b.data.inicio.localeCompare(a.data.inicio))
    .map(({ id, data }) => {
      const traducao = idioma === 'en' ? data.en : undefined;
      const anoInicio = data.inicio.slice(0, 4);
      const anoFim = data.fim?.slice(0, 4);
      const periodo = !anoFim
        ? `${anoInicio} → ${hoje}`
        : anoFim === anoInicio
          ? anoInicio
          : `${anoInicio} → ${anoFim}`;
      return {
        id,
        empresa: data.empresa,
        cargo: traducao?.cargo ?? data.cargo,
        detalhe: traducao?.detalhe ?? data.detalhe,
        periodo,
        atual: !data.fim,
      };
    });
}

/** A experiência sem data de fim mais recente. */
export async function getExperienciaAtual(idioma: Idioma): Promise<Experiencia | undefined> {
  return (await getExperiencias(idioma)).find((experiencia) => experiencia.atual);
}

/** Quadros em ordem cronológica; anos que não são número (como "Hoje") vão para o fim. */
export async function getStoryboard(idioma: Idioma) {
  const ano = (valor: string) => (/^\d{4}$/.test(valor) ? Number(valor) : Infinity);
  return (await getCollection('storyboard'))
    .sort((a, b) => ano(a.data.ano) - ano(b.data.ano))
    .map(({ id, data }) => {
      const { en, ...original } = data;
      return { id, data: idioma === 'en' ? { ...original, ...en } : original };
    });
}

/** Anos de carreira arredondados para baixo em múltiplos de 5, para o "há mais de N anos". */
export function anosDeCarreira(hoje = new Date()): number {
  return Math.floor((hoje.getFullYear() - perfil.inicioCarreira) / 5) * 5;
}

export function plural(numero: number, singular: string, plural: string): string {
  return numero === 1 ? singular : plural;
}

export function contarPorCategoria(projetos: Projeto[]): Record<Categoria, number> & Contagem {
  const contagem: Record<Categoria, number> = { cliente: 0, projeto: 0, caderno: 0 };
  for (const { dados } of projetos) contagem[dados.categoria] += 1;
  return contagem;
}

/**
 * Os componentes que o MDX dos posts usa. Os três primeiros substituem elementos do Markdown;
 * os outros ficam disponíveis em qualquer post, sem import: <Video>, <Figura>, <Citacao> e <Questao>.
 * O resto da tipografia do texto (títulos, parágrafos, listas, links) está no contêiner
 * da prosa, em src/pages/blog/[slug].astro.
 */
import CodeBlock from './CodeBlock.astro';
import Citacao from './Citacao.astro';
import Tabela from './Tabela.astro';
import Video from './Video.astro';
import Figura from './Figura.astro';
import Questao from './Questao.astro';

export const componentesMdx = {
  pre: CodeBlock,
  blockquote: Citacao,
  table: Tabela,
  Citacao,
  Video,
  Figura,
  Questao,
};

import type { ShikiTransformer, ThemeRegistration } from 'shiki';

/**
 * O tema dos blocos de código dos posts: fundo tinta e texto papel, com as cores do site.
 * Todas passam de 4.5:1 sobre #111111.
 */
export const temaCodigo: ThemeRegistration = {
  name: 'caderno',
  type: 'dark',
  colors: {
    'editor.background': '#111111',
    'editor.foreground': '#f4efe6',
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: '#a9a399', fontStyle: 'italic' },
    },
    {
      scope: [
        'keyword',
        'storage',
        'storage.type',
        'storage.modifier',
        'keyword.operator.new',
        'keyword.other',
      ],
      settings: { foreground: '#ff8a47' },
    },
    { scope: ['string', 'string.quoted', 'string.template'], settings: { foreground: '#e8b94a' } },
    {
      scope: ['entity.name.function', 'support.function', 'meta.function-call.generic', 'variable.function'],
      settings: { foreground: '#93bceb' },
    },
    {
      scope: ['entity.name.type', 'support.type', 'entity.name.tag', 'support.class', 'entity.name.class'],
      settings: { foreground: '#7fd1c7' },
    },
    {
      scope: ['constant.numeric', 'constant.language', 'constant.character'],
      settings: { foreground: '#ffb37a' },
    },
  ],
};

/**
 * Lê o `title="arquivo.sql"` escrito depois da linguagem no bloco (```sql title="arquivo.sql")
 * e guarda no `<pre>`, para o CodeBlock mostrar o nome do arquivo na barra.
 */
export const transformerTitulo: ShikiTransformer = {
  name: 'titulo-do-bloco',
  pre(node) {
    const meta = this.options.meta?.__raw ?? '';
    const titulo = /title=(["'])(.*?)\1/.exec(meta)?.[2];
    if (titulo) node.properties['data-titulo'] = titulo;
  },
};

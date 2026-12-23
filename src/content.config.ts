import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Projetos: um arquivo .md por projeto em src/content/projetos/.
 * O texto do arquivo vira a descrição do episódio.
 */
const projetos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projetos' }),
  schema: ({ image }) => {
    const tela = z.object({
      endereco: z.string(),
      imagem: image(),
      alt: z.string(),
    });

    return z.object({
      /** Posição na lista. O número do episódio vem daqui. */
      ordem: z.number().int().positive(),
      titulo: z.string(),
      /** Linhas do letreiro na cartela. Se omitido, usa o título. */
      letreiro: z.array(z.string()).min(1).optional(),
      categoria: z.enum(['cliente', 'projeto', 'caderno']),
      formato: z.string(),
      url: z.url(),
      /** Um dos 6 estilos de cartela. Se omitido, alterna pela ordem. */
      cartela: z.number().int().min(1).max(6).optional(),
      landings: z.array(z.string()).optional(),
      tela,
      /** Telas extras que aparecem atrás da principal no desktop (até 2). */
      telasAtras: z.array(tela).max(2).optional(),
    });
  },
});

/**
 * Projetos em inglês: um .md por projeto em src/content/projetos/en/, com o mesmo nome do
 * arquivo em pt-BR. Guarda só o que muda de idioma; o resto (ordem, url, prints) vem do original.
 * O texto do arquivo vira a descrição do episódio.
 */
const projetosEn = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projetos/en' }),
  schema: z.object({
    titulo: z.string().optional(),
    letreiro: z.array(z.string()).min(1).optional(),
    formato: z.string().optional(),
    landings: z.array(z.string()).optional(),
    /** O alt da tela principal. */
    telaAlt: z.string().optional(),
    /** Os alts das telas extras, na mesma ordem do original. */
    telasAtrasAlt: z.array(z.string()).max(2).optional(),
  }),
});

const mes = z.string().regex(/^\d{4}-\d{2}$/, 'Use o formato AAAA-MM');

/** Experiências: todas no arquivo src/content/experiencias.yaml. */
const experiencias = defineCollection({
  loader: file('./src/content/experiencias.yaml'),
  schema: z.object({
    empresa: z.string(),
    cargo: z.string(),
    inicio: mes,
    /** Deixe vazio na experiência atual. */
    fim: mes.optional(),
    detalhe: z.string().optional(),
    /** Os campos em inglês. O que faltar usa o pt-BR. */
    en: z.object({ cargo: z.string().optional(), detalhe: z.string().optional() }).optional(),
  }),
});

/** Os quadros do storyboard. Ordenados pelo ano; o último é destacado como o atual. */
const storyboard = defineCollection({
  loader: file('./src/content/storyboard.yaml'),
  schema: z.object({
    ano: z.string(),
    titulo: z.string(),
    plano: z.string(),
    papel: z.string(),
    texto: z.string(),
    /** Os campos em inglês. O que faltar usa o pt-BR. */
    en: z
      .object({
        ano: z.string().optional(),
        titulo: z.string().optional(),
        plano: z.string().optional(),
        papel: z.string().optional(),
        texto: z.string().optional(),
      })
      .optional(),
  }),
});

/**
 * Posts do blog: um .mdx por post em src/content/posts/, solto (`slug.mdx`) ou numa pasta
 * com as imagens ao lado (`slug/index.mdx` + `slug/imagens/`). O endereço vem do nome.
 * A versão em inglês fica ao lado, com `.en` antes do `.mdx` (`slug/index.en.mdx`).
 * O id junta idioma e nome: `pt-br/slug` e `en/slug` (ver src/lib/posts.ts).
 */
/** As categorias dos posts. Para criar uma, inclua aqui e dê o rótulo em src/i18n/textos.ts. */
const categoriasDePost = ['desenvolvimento', 'arquitetura', 'carreira'] as const;

const posts = defineCollection({
  loader: glob({
    pattern: '**/*.mdx',
    base: './src/content/posts',
    generateId: ({ entry }) => {
      const [, nome, idioma = 'pt-br'] = /^(.+?)(?:\/index)?(?:\.(en))?\.mdx$/.exec(entry) ?? [];
      return `${idioma}/${nome ?? entry}`;
    },
  }),
  schema: ({ image }) =>
    z.object({
      titulo: z.string(),
      /** Só na tradução: o endereço no idioma dela (`/en/blog/<endereco>`). Sem ele, usa o nome da pasta. */
      endereco: z
        .string()
        .regex(/^[a-z0-9-]+$/, 'Use só letras minúsculas, números e hífen')
        .optional(),
      subtitulo: z.string(),
      /** Resumo para buscadores e redes sociais, em uma frase. */
      descricao: z.string().max(180),
      data: z.coerce.date(),
      /** Data da última revisão grande do texto. */
      atualizado: z.coerce.date().optional(),
      /** Uma ou mais áreas amplas. A chave é igual nos dois idiomas; o rótulo fica em src/i18n/textos.ts. */
      categorias: z.array(z.enum(categoriasDePost)).min(1),
      /** Um ou mais assuntos, escritos no idioma do post. */
      tags: z.array(z.string()).min(1),
      /** Rascunhos aparecem no `npm run dev`, mas ficam fora do build. */
      rascunho: z.boolean().default(false),
      /** Imagem de compartilhamento. Sem ela, usa a pintura do céu. */
      capa: image().optional(),
      capaAlt: z.string().optional(),
      referencias: z
        .array(z.object({ titulo: z.string(), url: z.url(), fonte: z.string().optional() }))
        .default([]),
      /** Identificador antigo do Disqus, para posts trazidos do blog antigo manterem os comentários. */
      disqusId: z.string().optional(),
    }),
});

export const collections = { projetos, projetosEn, experiencias, storyboard, posts };
